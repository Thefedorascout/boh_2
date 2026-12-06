import {REGIONS,byId} from './data.js';
import {drawRegion,sample} from './world.js';
import {save} from './state.js';
const $=id=>document.getElementById(id);

export function base(st,deploy){
 const home=byId(st.home),open=new Set(st.tunnels),ui=$('ui');
 const cost=r=>Math.round(15+120*Math.min(...[home,...st.tunnels.map(byId)].map(o=>Math.hypot(o.x-r.x,(o.y-r.y)*.8))));
 ui.hidden=false;
 ui.innerHTML=`<h2>Underground base — ${home.n}</h2><p>Scrap ${st.scrap} · Ammo ${st.ammo} · Medkits ${st.med} · Raids ${st.raids}</p>
 <div id=eu>${REGIONS.map(r=>`<button data-i=${r.id} class="${r.id===st.home?'home':open.has(r.id)?'open':''}" style="left:${r.x*100}%;top:${r.y*100}%" title="${r.g}">${r.n}${r.id===st.home||open.has(r.id)?'':' ⛏ '+cost(r)}</button>`).join('')}</div>
 <p>Orange = your base. Green = open tunnel (click to plan a raid). ⛏ = dig a tunnel for that much scrap.</p><button id=rs>Reset save</button>`;
 ui.querySelectorAll('#eu button').forEach(b=>b.onclick=()=>{const r=byId(b.dataset.i);
  if(open.has(r.id))region(st,r,deploy);
  else if(r.id!==st.home){const c=cost(r);if(st.scrap>=c){st.scrap-=c;st.tunnels.push(r.id);save(st);base(st,deploy)}else b.textContent='Need '+c+' scrap'}});
 $('rs').onclick=()=>{localStorage.clear();location.reload()};
}

function region(st,R,deploy){
 const ui=$('ui');
 ui.innerHTML=`<h2>${R.n} <small>${R.g}</small></h2><canvas id=rm width=480 height=480></canvas><p id=inf>Click anywhere on the map to pick a raid site (the box is the raid area).</p><button id=go disabled>Deploy</button> <button id=bk>Back</button>`;
 const cv=$('rm'),tr=[R.m>.6&&'mountains',R.r&&'river',R.l&&'lakes',R.c&&'coast',R.v>.6&&'densely populated',R.s==='mines'&&'abandoned mines',R.s==='storms'&&'tornado alley'].filter(Boolean).join(', ');
 let pt=null;drawRegion(cv,R);
 cv.onclick=e=>{const b=cv.getBoundingClientRect();pt={x:(e.clientX-b.left)/b.width,y:(e.clientY-b.top)/b.height};
  drawRegion(cv,R,pt);$('inf').textContent=`Site ${pt.x.toFixed(2)}, ${pt.y.toFixed(2)} (${sample(R,pt.x,pt.y).w?'water':'land'}) — ${tr||'plains'}`;$('go').disabled=false};
 $('go').onclick=()=>{ui.hidden=true;deploy(R,pt.x,pt.y)};
 $('bk').onclick=()=>base(st,deploy);
}
