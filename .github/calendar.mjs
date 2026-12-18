// Read only the public calendar. Each entry is a UTC date and its aggregate count.
const DAY = 86400000;
export const iso = t => new Date(t).toISOString().slice(0,10);

export function validate(days, now = new Date()) {
 const seen=new Map();
 const today=Date.parse(iso(now));
 for(const {date,count} of days) {
  if(!/^\d{4}-\d\d-\d\d$/.test(date) || !Number.isFinite(Date.parse(date)) || iso(date)!==date ||
    !Number.isSafeInteger(count) || count<0 || count>100000000 || seen.has(date)) {
   throw Error("Invalid calendar entry");
  }
  seen.set(date,count);
 }
 const data=[...seen].sort(([a],[b])=>a.localeCompare(b)).map(([date,count])=>({date,count}));
 if(data.length<364 || data.length>372) throw Error("The calendar does not cover a year");
 for(let i=1;i<data.length;i++) {
  if(Date.parse(data[i].date)-Date.parse(data[i-1].date)!==DAY)throw Error("Gap in the calendar");
 }
 if(Math.abs(Date.parse(data.at(-1).date)-today)>DAY)throw Error("Stale calendar");
 return data;
}

const attr=(s,name)=>s.match(new RegExp(`\\b${name}\\s*=\\s*["']([^"']+)["']`,'i'))?.[1];
function countText(t){
 const s=t.replace(/<[^>]*>/g,' ').replace(/&(?:nbsp|#160);/gi,' ').trim().replace(/\s+/g,' ');
 const m=s.match(/^(No|[\d,]+)\s+contributions?\b/i);
 return !m ? NaN : m[1].toLowerCase()==='no' ? 0 : Number(m[1].replaceAll(',',''));
}
export function parsePublic(html){
 const labels=new Map();
 for(const [,tag,body] of html.matchAll(/<tool-tip\b([^>]*)>([\s\S]*?)<\/tool-tip>/gi)){
  for(const key of [attr(tag,"id"),attr(tag,"for")])if(key)labels.set(key,countText(body));
 }
 const days=[];
 for(const [tag] of html.matchAll(/<(?:td|rect)\b[^>]*\bdata-date=["'][^>]*>/gi)){
  const date=attr(tag,'data-date');
  const amount=attr(tag,"data-count");
  const count=amount!==undefined? Number(amount.replaceAll(',','')):
    labels.get(attr(tag,'aria-labelledby'))??labels.get(attr(tag,'id'))??countText(attr(tag,'aria-label')||'');
  days.push({date,count});
 }
 return days;
}

async function request(url,params={}){
 const response=await fetch(url,{...params,signal:AbortSignal.timeout(20000),redirect:'error'});
 if(!response.ok)throw Error("Calendar returned HTTP "+response.status);
 return response;
}
async function fromAPI(login,token,now) {
 // Use two disjoint windows so that a Sunday-aligned year never exceeds the API limit.
 const end=Date.parse(iso(now)), start=end-(364+new Date(end).getUTCDay())*DAY;
 const split=start+182*DAY;
 const query=`query($user:String!, $a:DateTime!, $b:DateTime!, $c:DateTime!, $d:DateTime!) {
  user(login:$user) {
   first: contributionsCollection(from:$a,to:$b) { ...Days }
   last: contributionsCollection(from:$c,to:$d) { ...Days }
  }
 }
 fragment Days on ContributionsCollection {
  contributionCalendar { weeks { contributionDays { date contributionCount } } }
 }`;
 const variables={user:login,a:new Date(start).toISOString(),b:new Date(split-1000).toISOString(),
  c:new Date(split).toISOString(),d:new Date(end+DAY-1000).toISOString()};
 const response=await request('https://api.github.com/graphql',{
  method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json','User-Agent':'cloris-soda-shop'},
  body:JSON.stringify({query,variables})
 });
 const json=await response.json();
 if(json.errors || !json.data?.user)throw Error('Calendar query failed');
 const clock=json.data.user;
 return [clock.first,clock.last].flatMap((period,i)=>period.contributionCalendar.weeks
  .flatMap(w=>w.contributionDays)
  .filter(d=>d.date>=(i?iso(split):iso(start)) && d.date<=(i?iso(end):iso(split-DAY)))
  .map(d=>({date:d.date,count:d.contributionCount})));
}

export async function loadCalendar(login,token,now=new Date()) {
 if(!/^[a-z\d][a-z\d-]{0,38}$/i.test(login))throw Error("Invalid login");
 let last;
 for(let attempt=0;attempt<3;attempt++){
  try {
   const data=await request(`https://github.com/users/${login}/contributions`,
    {headers:{'User-Agent':'Cloris-Soda-Shop','Accept-Language':'en-US,en;q=0.9',Accept:'text/html'}});
   return validate(parsePublic(await data.text()),now);
  } catch(error) { last=error; }
  if(attempt<2)await new Promise(r=>setTimeout(r,1000*(attempt+1)));
 }
 if(!token)throw last;
 console.warn('Public calendar unavailable. Trying the GitHub calendar API.');
 return validate(await fromAPI(login,token,now),now);
}
