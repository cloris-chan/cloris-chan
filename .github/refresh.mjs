import fs from 'node:fs/promises';
import { loadCalendar } from './calendar.mjs';
import { reef } from './reef.mjs';

const days=await loadCalendar(process.env.OWNER||'cloris-chan',process.env.GH_TOKEN);
const folder=new URL('../assets/',import.meta.url);
const output=reef(days);
await fs.mkdir(folder,{recursive:true});
await fs.writeFile(new URL('tide.svg.tmp',folder),output);
await fs.rename(new URL('tide.svg.tmp',folder),new URL('tide.svg',folder));
console.log(`Calendar updated through ${days.at(-1).date}.`);

