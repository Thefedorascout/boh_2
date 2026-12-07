import {REGIONS,EU} from './data.js';
const K='boh2c';
export const load=()=>{try{const s=JSON.parse(localStorage[K]);return s&&s.links?s:null}catch{return null}};
export const save=s=>localStorage[K]=JSON.stringify(s);
// new run: random base region, random neighbouring region for the first tunnel, new world seed
export function fresh(){
 const i=Math.random()*REGIONS.length|0,n=[...EU.adj[i]],t=n.length?n[Math.random()*n.length|0]:(i+1)%REGIONS.length;
 return {seed:Math.random()*4294967296>>>0,home:REGIONS[i].id,links:[[REGIONS[i].id,REGIONS[t].id,0]],scrap:30,ammo:36,med:1,raids:0};
}
