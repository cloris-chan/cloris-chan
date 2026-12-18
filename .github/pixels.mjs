// Shared, font-independent pixel lettering and tiny shopkeeper sprites.
const letters = {
 A:"0e11111f111111",B:"1e11111e11111e",C:"0f10101010100f",D:"1e11111111111e",
 E:"1f10101e10101f",F:"1f10101e101010",G:"0f10101711110f",H:"1111111f111111",
 I:"0e04040404040e",J:"0702020212120c",K:"11121418141211",L:"1010101010101f",
 M:"111b1515111111",N:"11191915131311",O:"0e11111111110e",P:"1e11111e101010",
 Q:"0e11111115120d",R:"1e11111e141211",S:"0f10100e01011e",T:"1f040404040404",
 U:"1111111111110e",V:"11111111110a04",W:"1111111515150a",X:"11110a040a1111",
 Y:"11110a04040404",Z:"1f01020408101f",
 0:"0e11131519110e",1:"040c040404040e",2:"0e11010204081f",3:"1e01010e01011e",
 4:"02060a121f0202",5:"1f10101e01011e",6:"0e10101e11110e",7:"1f010204080808",
 8:"0e11110e11110e",9:"0e11110f01010e",",":"00000000000c08",".":"00000000000c0c",
 "-":"0000001f000000","/":"01010204081010",":":"00040000040000"
};
export function rect(x,y,w,h,fill,extra=""){
 return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra}/>`;
}
export function draw(map, palette, x=0, y=0, scale=1) {
 const segments = new Map();
 for(let row=0;row<map.length;row++) {
  const line=map[row];
  for(let col=0;col<line.length;){
   const p=line[col], color=palette[p];
   let stop=col+1;
   while(stop<line.length && line[stop]===p)stop++;
   if(color)segments.set(color,(segments.get(color)||"")+`M${col} ${row}h${stop-col}v1H${col}z`);
   col=stop;
  }
 }
 return `<g transform="translate(${x} ${y}) scale(${scale})">`+
  [...segments].map(([fill,d])=>`<path fill="${fill}" d="${d}"/>`).join('')+'</g>';
}
export function label(str,x,y,color,size=1,gap=1,align='start'){
 const rows=Array(7).fill('');
 for(const ch of str.toUpperCase()){
  const bits=letters[ch]||"00000000000000";
  for(let i=0;i<7;i++)rows[i]+=parseInt(bits.slice(i*2,i*2+2),16).toString(2).padStart(5,'0')+'0'.repeat(gap);
 }
 const w=(rows[0].length-gap)*size;
 return draw(rows,{'1':color},x-(align==='middle'?w/2:align==='end'?w:0),y,size);
}
export function twinkle(x,y,size=1,color='#fff9c8',phase=0) {
 return `<g class="glint" style="animation-delay:-${phase}s">${draw(['...x...','...x...','..xxx..','xxxxxxx','..xxx..','...x...','...x...'],{x:color},x-size*3.5,y-size*3.5,size)}</g>`;
}
export const swimCSS=`
@keyframes glint{0%,26%,82%,100%{opacity:.18}48%,56%{opacity:1}}
@keyframes wag{0%,100%{transform:scaleX(1)}50%{transform:scaleX(.65)}}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
@media(prefers-reduced-motion:no-preference){
 .glint{animation:glint 3.8s ease-in-out infinite}
 .wag{transform-origin:29px 10px;animation:wag .78s steps(3) infinite}
 .float{animation:float 3.8s ease-in-out infinite}
}`;
export function fish(x,y,size=1,mood='idle'){
 // A pixel version of the original round Sacabambaspis, facing left.
 const pal={k:'#092653',b:'#528bc4',d:'#3566a1',t:'#84c4ed',l:'#b2e6ff',w:'#fffefa',s:'#c4e4ff',p:'#ff8a82',n:'#f67a86'};
 const body=draw([
 '..........kkkkkkkk.............',
 '.......kkkllllllttkkk..........',
 '.....kkllttttttttttttkk........',
 '....klltwwtttttttttttttkk......',
 '...klttwwttttttttttttbbbbbkk...',
 '..klttttttttttttttbbbbbbbbbbk..',
 '..kttttttttttttbbbbbbbbbbbbbbk.',
 '.kltttttttttbbbbbbbbbbbbbbbbbbk',
 '.kttttttbbbbbbbbbbbbbbbbbbbbbbk',
 '.kbbbbbbbbbbbbbbbbbbbbbbbbbbbbk',
 '.kbbbbbbbbbbbbbbbbbbbbbbbbbbbdk',
 '.kbbbbbbbbbbbbbbbbbbbbbbbbbddk.',
 '.kswwwwwwwwwwwwwwwwwwwwwwwwdk..',
 '..kswwwwwwwwwwwwwwwwwwwwwwsk...',
 '..ksswwwwwwwwwwwwwwwwwwwwsk....',
 '...ksswwwwwwwwwwwwwwwwwssk.....',
 '....kksswwwwwwwwwwwwwsskk......',
 '......kkssssssssssssskk........',
 '........kkkssssssskkk..........',
 '...........kkkkkkk.............'
 ],pal);
 const tail=draw(['....kkk..','...ktttk.','..ktttbk.','.ktttbbbk','kttbbbbbk','kbbbbbbbk','kbbbbbbdk','.kbbbbddk','..kbbddk.','...kdddk.','....kkk..'],pal,28,4);
 const eye=mood==='happy'?['.....','.....','.kkk.','k...k','.....']:mood==='nap'?['.....','.....','kkkkk','.....','.....']:['.kkk.','kwwwk','kwkwk','kwwwk','.kkk.'];
 const face=draw(eye,pal,3,6)+draw(eye,pal,14,6)+draw(mood==='nap'?['.kkk.']:['kkkkk','.kpk.','..k..'],pal,8,11);
 const cheeks=mood==='idle'?'':draw(['ppp...........ppp'],pal,2,11);
 return `<g transform="translate(${x} ${y}) scale(${size})"><g class="float">${body}<g class="wag">${tail}</g>${face}${cheeks}</g></g>`;
}
