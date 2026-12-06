import {load,save} from './state.js';
import {base} from './ui.js';
import {startRaid} from './raid.js';
const st=load(),$=id=>document.getElementById(id);

function home(){st.ammo=Math.max(st.ammo,12);save(st);base(st,deploy)}
function deploy(R,x,y){
 const cv=$('game'),hud=$('hud');cv.hidden=hud.hidden=false;
 startRaid(R,x,y,st,hud,cv,(ok,scrap)=>{
  const ui=$('ui');ui.hidden=false;
  ui.innerHTML=`<h2>${ok?'Extracted':'Killed in action'}</h2><p>${ok?`Loot secured: ${scrap} scrap`:'Everything you carried is lost.'}</p><button id=ok>Back to base</button>`;
  $('ok').onclick=home;
 });
}
home();
