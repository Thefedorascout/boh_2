import {GROUPS,REGIONS,EU,W,B,proj} from './data.js';
import {genRegion,genMap,drawRegion,drawMap} from './world.js';
import {save} from './state.js';
const $=id=>document.getElementById(id),idx=id=>REGIONS.findIndex(r=>r.id===id);
const traits=r=>[r.m>5&&'mountainous',r.f.includes('r')&&'rivers',r.f.includes('l')&&'lakes',r.f.includes('c')&&'coast',r.v>6&&'densely populated',r.v<3&&'sparsely populated',r.f.includes('M')&&'abandoned mines',r.f.includes('T')&&'tornado alley'].filter(Boolean).join(', ')||'plains';

function drawEU(cv,st,hv){
 const c=cv.getContext('2d'),cell=EU.cell,open=new Set(st.links.filter(l=>!l[2]).map(l=>l[1])),wip=new Set(st.links.filter(l=>l[2]).map(l=>l[1]));
 c.fillStyle='#0b1622';c.fillRect(0,0,W*B,W*B);
 for(let j=0;j<W;j++)for(let i=0;i<W;i++){const a=cell[j*W+i];if(a<0)continue;const r=REGIONS[a];
  c.fillStyle=r.id===st.home?(a===hv?'#ffb050':'#e8902a'):open.has(r.id)?(a===hv?'#4fcf86':'#2e9c5a'):wip.has(r.id)?(a===hv?'#d9a441':'#a9782a'):`hsl(${r.g*47%360},30%,${a===hv?46:30}%)`;
  c.fillRect(i*B,j*B,B,B);
  for(const [b,x,y,w,h] of [[i<W-1?cell[j*W+i+1]:-1,i*B+B-1,j*B,1,B],[j<W-1?cell[(j+1)*W+i]:-1,i*B,j*B+B-1,B,1]])
   if(b>=0&&b!==a){c.fillStyle=REGIONS[b].g!==r.g?'#e8eef2':'#0006';c.fillRect(x,y,w,h)}}
 c.strokeStyle='#ffd27a';c.lineWidth=2;
 for(const [a,b] of st.links){c.beginPath();c.moveTo(...proj(REGIONS[idx(a)]));c.lineTo(...proj(REGIONS[idx(b)]));c.stroke()}
}

export function base(st,deploy){
 const ui=$('ui'),home=REGIONS[idx(st.home)],open=new Set(st.links.filter(l=>!l[2]).map(l=>l[1])),wip=new Set(st.links.filter(l=>l[2]).map(l=>l[1])),nodes=[st.home,...open].map(idx);
 const dig=i=>{let from=-1,bd=1e9;for(const n of nodes)if(EU.adj[n].has(i)){const a=REGIONS[n],b=REGIONS[i],d=Math.hypot((a.lon-b.lon)*.62,a.lat-b.lat);if(d<bd){bd=d;from=n}}return from<0||wip.has(REGIONS[i].id)?null:{from,cost:15+Math.round(bd*12),time:1+Math.round(bd/1.5)}};
 const info=i=>{const r=REGIONS[i],g=GROUPS[r.g];
  if(r.id===st.home)return `${r.n} (${g}) — your base`;
  if(open.has(r.id))return `${r.n} (${g}) — ${traits(r)} — tunnel open, click to plan a raid`;
  if(wip.has(r.id))return `${r.n} (${g}) — tunnel under construction: ${st.links.find(l=>l[1]===r.id)[2]} raid(s) left`;
  const d=dig(i);return `${r.n} (${g}) — ${traits(r)} — ${d?'click to dig a tunnel: '+d.cost+' scrap, '+d.time+' raids':'no tunnel can reach it yet'}`};
 ui.hidden=false;
 ui.innerHTML=`<h2>Underground base — ${home.n}</h2><p>Scrap ${st.scrap} · Ammo ${st.ammo} · Medkits ${st.med} · Raids ${st.raids}</p><canvas id=eu width=${W*B} height=${W*B}></canvas><p id=inf>Hover a region. Orange = your base, green = open tunnel. White borders = nations / groups.</p><button id=ca>Craft 12 ammo (8 scrap)</button> <button id=cm>Craft medkit (15 scrap)</button> <button id=qt>Quit to title</button>`;
 const cv=$('eu'),inf=$('inf');let hv=-1;
 const pick=e=>{const b=cv.getBoundingClientRect(),i=(e.clientX-b.left)/b.width*W|0,j=(e.clientY-b.top)/b.height*W|0;return i<0||j<0||i>=W||j>=W?-1:EU.cell[j*W+i]};
 drawEU(cv,st,hv);
 cv.onmousemove=e=>{const i=pick(e);if(i!==hv){hv=i;drawEU(cv,st,hv);inf.textContent=i<0?'':info(i)}};
 cv.onclick=e=>{const i=pick(e);if(i<0)return;const r=REGIONS[i];if(r.id===st.home)return;
  if(wip.has(r.id)){inf.textContent=info(i);return}
  if(open.has(r.id))return region(st,r,deploy);
  const d=dig(i);if(!d){inf.textContent=r.n+': no tunnel can reach it yet. Dig through a neighbouring region first.';return}
  if(st.scrap<d.cost){inf.textContent=`Need ${d.cost} scrap to dig to ${r.n}.`;return}
  st.scrap-=d.cost;st.links.push([REGIONS[d.from].id,r.id,d.time]);save(st);base(st,deploy)};
 $('qt').onclick=()=>location.reload();
 const craft=(id,cost,fn)=>$(id).onclick=()=>{if(st.scrap<cost){inf.textContent=`Need ${cost} scrap.`;return}st.scrap-=cost;fn();save(st);base(st,deploy)};
 craft('ca',8,()=>st.ammo+=12);craft('cm',15,()=>st.med++);
}

function region(st,R,deploy){
 const ui=$('ui'),M=genRegion(R,st.seed);
 ui.innerHTML=`<h2>${R.n} <small>${GROUPS[R.g]} · ${traits(R)}</small></h2><div id=rg><canvas id=rm width=560 height=560></canvas><canvas id=pv width=500 height=500></canvas></div><p id=inf>Left: region map (white = settlements, orange = mines, purple = tornado zone, lines = roads and rivers). Click anywhere to generate a raid map; the right panel is that exact map.</p><button id=go disabled>Deploy</button> <button id=rr disabled>Re-roll map</button> <button id=bk>Back</button>`;
 const rm=$('rm'),pv=$('pv');let pt=null,map=null;drawRegion(rm,M);
 const gen=()=>{map=genMap(M,pt.x,pt.y,Math.random()*1e9|0);drawRegion(rm,M,pt);drawMap(pv,map);
  $('inf').textContent=`Raid site: relief ${map.amp|0} m · water ${map.wet|0}% · ${map.bld.length} buildings${map.mine?' · abandoned mine':''}${map.storm?' · STORM':''} — green ring = your tunnel exit`;
  $('go').disabled=$('rr').disabled=false};
 rm.onclick=e=>{const b=rm.getBoundingClientRect();pt={x:(e.clientX-b.left)/b.width,y:(e.clientY-b.top)/b.height};gen()};
 $('rr').onclick=gen;$('go').onclick=()=>{ui.hidden=true;deploy(map,pv)};$('bk').onclick=()=>base(st,deploy);
}
