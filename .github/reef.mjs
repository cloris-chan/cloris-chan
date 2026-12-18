import {fish,twinkle,swimCSS,draw,rect} from './pixels.mjs';
const pale='#add9ec';
const green=['#25486b','#148061','#12a775','#43d587','#afff82'];
export function level(value) {
 return value===0?0:value<4?1:value<12?2:value<30?3:4;
}
const month='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const text=(x,y,s,size=18,fill=pale,anchor='start',weight=500)=>
 `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${fill}" font-size="${size}" font-weight="${weight}">${s}</text>`;
function star(x,y,s){
 return draw(['....y....','....y....','...ywy...','yyyooyyyy','.yowwooy.','..yoooy..','..oy.yo..','.oy...yo.'],{y:'#ffbe43',o:'#ff8051',w:'#fff4a7'},x,y,s);
}
function coral(x,y,s,colors){
 const p=[
 '.......hh.......',
 '..hh...hl....h..',
 '..hl...ll...hl..',
 '..ll...ld...ll..',
 '..ld...ld...ld..',
 '...lld.ld..lld..',
 '....lllld.llld..',
 '......lllldd...h',
 'h.....llld....hl',
 'hl.....lld...hld',
 '.lld...lld..lld.',
 '..lllldlldllld..',
 '....llllllll....',
 '.......lld......',
 '......llld......',
 '......llldd.....'];
 return draw(p,{h:colors[0],l:colors[1],d:colors[2]},x,y,s);
}
function kelp(x,y,s,c1,c2){
 return draw(['....h......','....hh.....','....lh....h','...lh....hh','h..lh....lh','hh..lh..lh.','.hh..lh.lh.','.lh..lh.lh.','..lh.lhlh..','..lh.lhlh..','...lhllh...','....llh....','....llh....','....llh....'],{h:c1,l:c2},x,y,s);
}
function sand(){
 let o='<g shape-rendering="crispEdges">';
 const row=(y,h,c,seed)=>{
  let d='M0 344';
  for(let x=0;x<1200;x+=12){
   const t= Math.floor(y+Math.sin(x*.025+seed)*h+Math.cos(x*.061+seed)*2+Math.cos(x*.131)*1.8-13*Math.pow(Math.abs(600-x)/600,3));
   d+=`V${t}h12`;
  }
  return `<path d="${d}V344Z" fill="${c}"/>`;
 };
 o+=row(317,6,'#14496c',1)+row(324,5,'#18738a',1.4);
 for(let i=0;i<35;i++){
  const h=1+(i*5%13)/9;
  o+=kelp((i*71)%1200,318-h*12,h,'#2c7586','#13516c');
 }
 o+=coral(64,275,3.25,['#ffbc83','#ef7266','#c24b65'])+kelp(15,257,4.8,'#60dfaf','#18a7a0')+
    kelp(103,294,2.4,'#35bfa7','#0a8290')+coral(1107,269,3.4,['#ffbc83','#fc7068','#9d4173'])+
    coral(1073,292,2.15,['#ffd798','#ffab45','#c3624c'])+kelp(1154,256,4.1,'#64deb4','#0ea2a0')+
    kelp(1023,289,2.8,'#26bbae','#178d93');
 o+=row(327,4,'#53c4b1',0.1)+row(332,4,'#209e9e',0.1)+row(340,4,'#14708b',1.3);
 for(let i=0;i<58;i++)o+=rect((i*83)%1190,331+(i*47)%10,3+i%5,2,i%2?'#75d1ae':'#157f91');
 return o+star(147,304,3)+star(961,309,2.6)+'</g>';
}
function bubbles(){
 const specs=[[121,290,5,2],[132,264,2.8,1.1],[193,302,3.7,3.3],[293,297,4,1],[460,277,2.5,2],
  [522,302,5,2.6],[667,272,3.9,.9],[690,289,5,1.8],[823,287,3.3,1.3],[977,281,4,.6],[1080,274,5,1.9],[1056,288,3.1,2.8]];
 return specs.map(([x,y,r,t])=>`<g class="bubble" style="animation-delay:-${t}s"><circle cx="${x}" cy="${y}" r="${r}" fill="#74deff" fill-opacity=".16" stroke="#65cee1" stroke-width="1.6"/><circle cx="${x-1}" cy="${y-1}" r="1" fill="#fff"/></g>`).join('');
}
export function reef(days) {
 const sum=days.reduce((a,d)=>a+d.count,0).toLocaleString('en-US');
 const n=days.length;
 const d0=new Date(days[0].date).getUTCDay();
 const columns=Math.ceil((d0+n)/7);
 const pitch=1060/columns;
 const w=+(Math.min(pitch-4,16)).toFixed(2);
 const x0=96;
 const xFor=i=>+(x0+Math.floor((d0+i)/7)*pitch).toFixed(2);
 const title=`${sum} contributions in the last year`;
 let labels='',cells='',prev=-100;
 for(const [i,day] of days.entries()){
  const d=new Date(day.date),cx=xFor(i),cy=111+(i+d0)%7*20;
  const first=d.getUTCDate()===1;
  if(((i===0 && d.getUTCDate()<=16)||first) && cx-prev>=39 && cx<=1119) {
   const name=text(cx,97,month[d.getUTCMonth()],18);
   labels+=i===0 && d.getUTCDate()>9 ? '<g class="partial">'+name+'</g>' : name;
   prev=cx;
  }
  const color=green[level(day.count)];
  cells+=`<rect x="${cx}" y="${cy}" width="${w}" height="16" rx="3.5" fill="${color}"><title>${day.date} · ${day.count}</title></rect>\n`;
 }
 for(const [j,name] of ['Mon','Wed','Fri'].entries())
  labels+=text(76,145+j*40,name,18,pale,'end');
 const legend=green.map((c,i)=>rect(978+i*21,39,16,16,c,' rx="3.5"')).join('');
 const spark=[[47,46,3.3,1.1],[206,271,2.4,2.8],[409,298,1.9,.6],[769,293,2.5,3.2],[933,280,2.2,.3]].map(([x,y,s,d])=>twinkle(x,y,s,'#fff196',d)).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="344" viewBox="0 0 1200 344" role="img" aria-labelledby="title desc">
<title id="title">${title}</title>
<desc id="desc">${days[0].date} – ${days.at(-1).date}. One week per column, Sunday to Saturday. Each brighter square represents more contributions. 0, 1–3, 4–11, 12–29, 30+.</desc>
<defs>
 <linearGradient id="water" x2="0" y2="1"><stop stop-color="#0c3654"/><stop offset=".29" stop-color="#092540"/><stop offset=".71" stop-color="#08243f"/><stop offset="1" stop-color="#0b5371"/></linearGradient>
 <clipPath id="mask"><rect width="1200" height="344" rx="17"/></clipPath>
</defs>
<style>text{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,Helvetica,sans-serif}
@media(max-width:560px){
 .heading{font-size:37px}
 .labels text{font-size:26px}
 .partial{display:none}
 .key text{font-size:25px}
}
${swimCSS}
@keyframes bubble{0%{opacity:0;transform:translateY(15px)}30%,66%{opacity:.9}100%{opacity:0;transform:translateY(-12px)}}
@keyframes traverse{0%,100%{transform:translateX(260px)}50%{transform:translateX(-420px)}}
@keyframes look{0%,49.9%{transform:scaleX(1)}50%,99.9%{transform:scaleX(-1)}100%{transform:scaleX(1)}}
@media(prefers-reduced-motion:no-preference){
 .bubble{animation:bubble 4s linear infinite}
 .cruise{animation:traverse 34s ease-in-out -5.2s infinite}
 .face{transform-origin:660px 290px;animation:look 34s steps(1) -5.2s infinite}
}</style>
<g clip-path="url(#mask)">
<rect width="1200" height="344" fill="url(#water)"/>
<path d="M0 0H1200V9h-68v4h-65V9H945V5H819v4H710v4H594V8H463v4H305V7H159v4H81v4H0Z" fill="#167b94"/>
<path d="M0 0H1200V4H1050v3H933V3H755v4H608V3H448v4H302V3H129v5H0Z" fill="#40b8c0"/>
<text class="heading" x="72" y="56" font-size="26" fill="#f5fbff" font-weight="600"><tspan font-weight="750" fill="#ffdd7e">${sum}</tspan> contributions in the last year</text>
<g class="key">${text(962,54,'Less',19,pale,'end')}${legend}${text(1098,54,'More',19)}</g>
<g class="labels">${labels}</g>
<g id="days">
${cells}</g>
${sand()}${bubbles()}${spark}
<g class="cruise"><g class="face">${fish(617,268,2.3)}</g></g>
</g></svg>\n`;
}
