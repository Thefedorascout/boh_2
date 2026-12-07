import {load,save,fresh} from './state.js';
import {base} from './ui.js';
import {startRaid} from './raid.js';
const $=id=>document.getElementById(id),old=load();let st;
const home=()=>{st.ammo=Math.max(st.ammo,12);save(st);base(st,deploy)};
function deploy(map,pv){
 startRaid(st,map,pv,(ok,scrap,cause)=>{
  st.links.forEach(l=>{if(l[2]>0)l[2]--});save(st);const ui=$('ui');ui.hidden=false;
  ui.innerHTML=`<h2>${ok?'Extracted':'Killed by a '+cause}</h2><p>${ok?`Loot secured: ${scrap} scrap`:'Everything you carried is lost.'}</p><button id=ok>Back to base</button>`;
  $('ok').onclick=home});
}
$('ui').innerHTML=`<h1>Mechanoid Underground</h1><p>Mechanoids hunt what is left of humanity. Dig, raid, extract.</p><button id=nw>New run</button> ${old?'<button id=ct>Continue</button>':''}`;
$('nw').onclick=()=>{st=fresh();home()};
if(old)$('ct').onclick=()=>{st=old;home()};
