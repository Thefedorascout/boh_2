import {REGIONS} from './data.js';
const K='boh2',pick=()=>REGIONS[Math.random()*REGIONS.length|0];
export function load(){
 try{const s=JSON.parse(localStorage[K]);if(s&&s.home)return s}catch{}
 const home=pick();let t;do t=pick();while(t===home);
 return {home:home.id,tunnels:[t.id],scrap:30,ammo:36,med:1,raids:0};
}
export const save=s=>localStorage[K]=JSON.stringify(s);
