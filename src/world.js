// Procedural generation: region model (genRegion) -> raid map (genMap).
// The preview (drawMap) and the 3D raid both use the same map data, so the preview IS the map.
export const SZ=1000,N=250,RK=160; // raid area 1000 m (N cells); a region is 160 km wide
export const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
export const rng=a=>()=>{let t=a+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
function vn(x,y,s){const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
 const h=(a,b)=>{let n=Math.imul(a,374761393)+Math.imul(b,668265263)+s|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
 return h(xi,yi)*(1-u)*(1-v)+h(xi+1,yi)*u*(1-v)+h(xi,yi+1)*(1-u)*v+h(xi+1,yi+1)*u*v}
const fbm=(x,y,s)=>vn(x,y,s)*.6+vn(x*2.1,y*2.1,s+7)*.3+vn(x*4.3,y*4.3,s+13)*.1,cl=(a,b,c)=>Math.max(b,Math.min(c,a));
const dseg=(px,py,a,b,c,d)=>{const dx=c-a,dy=d-b,t=cl(((px-a)*dx+(py-b)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(px-a-t*dx,py-b-t*dy)};
export const hAt=(m,x,z)=>{const f=(x+SZ/2)/SZ*N,g=(z+SZ/2)/SZ*N,i=cl(f|0,0,N-1),j=cl(g|0,0,N-1),u=cl(f-i,0,1),v=cl(g-j,0,1),h=m.h,k=j*(N+1)+i;
 return h[k]*(1-u)*(1-v)+h[k+1]*u*(1-v)+h[k+N+1]*(1-u)*v+h[k+N+2]*u*v};

// Region model in region space (0-1): relief, rivers, lakes, coast, towns, roads, mines, tornado zone. Depends on the run's world seed.
export function genRegion(R,seed){
 const sd=(hash(R.id)^seed)|0,r=rng(sd),has=c=>R.f.includes(c),K=RK*1000,M={R,riv:[],lake:[],roads:[],towns:[],mines:[],storm:null,sea:null};
 M.el=(u,v)=>fbm(u*4,v*4,sd)*(.2+.8*R.m/9);
 if(has('r'))for(let k=0,n=1+(r()<.4);k<n;k++){
  const a=r()*6.28,x0=.5+Math.cos(a)*.6,y0=.5+Math.sin(a)*.6,x1=.5-Math.cos(a)*.6+(r()-.5)*.3,y1=.5-Math.sin(a)*.6+(r()-.5)*.3,ph=r()*6,p=[];
  for(let i=0;i<=16;i++){const t=i/16,w=(Math.sin(t*9+ph)*.04+Math.sin(t*23+ph*2)*.012)*2.5;p.push([x0+(x1-x0)*t-(y1-y0)*w,y0+(y1-y0)*t+(x1-x0)*w])}
  M.riv.push(p)}
 if(has('l'))for(let k=0,n=1+(r()<.5);k<n;k++)M.lake.push({x:.2+r()*.6,y:.2+r()*.6,r:.012+r()*.03});
 if(has('c')){const s=r()*4|0,ph=r()*6;M.sea=(u,v)=>{const a=s<2?(s?1-u:u):(s>2?1-v:v),b=s<2?v:u;return a-(.1+.07*Math.sin(b*6+ph)+.025*Math.sin(b*19+ph))}}
 M.lw=(u,v)=>(M.sea&&M.sea(u,v)<0)||M.lake.some(l=>Math.hypot(u-l.x,v-l.y)<l.r);
 for(let i=0,n=2+R.v;i<n;i++){let x,y,k=0;do{x=.08+r()*.84;y=.08+r()*.84}while(M.lw(x,y)&&k++<30);M.towns.push({x,y,s:i<R.v/4?2:1})}
 M.towns.forEach((t,i)=>{if(!i)return;let b=0,bd=9;for(let j=0;j<i;j++){const d=Math.hypot(t.x-M.towns[j].x,t.y-M.towns[j].y);if(d<bd){bd=d;b=j}}M.roads.push([M.towns[b].x,M.towns[b].y,t.x,t.y])});
 if(has('M'))for(let k=0;k<3;k++)M.mines.push({x:.15+r()*.7,y:.15+r()*.7});
 if(has('T'))M.storm={x:.2+r()*.6,y:.2+r()*.6,r:.18};
 M.wd=(u,v)=>{let d=9e9; // signed distance (m) to nearest water, negative = inside
  for(const p of M.riv)for(let i=0;i<16;i++)d=Math.min(d,dseg(u,v,p[i][0],p[i][1],p[i+1][0],p[i+1][1])*K-14);
  for(const l of M.lake)d=Math.min(d,(Math.hypot(u-l.x,v-l.y)-l.r)*K);
  if(M.sea)d=Math.min(d,M.sea(u,v)*K);return d};
 return M}

// Raid map for a click at (cx,cy) in region space. salt makes every click a new map.
export function genMap(M,cx,cy,salt){
 const R=M.R,S=RK*1000,HS=SZ/2,n1=N+1,ls=(hash(R.id+salt)^(cx*1e6|0)^(cy*1e6|0))|0,r=rng(ls);
 const rel=M.el(cx,cy),amp=6+140*rel*rel,base=3+amp*.25,wc=M.wd(cx,cy),h=new Float32Array(n1*n1),hm={h},H=(x,z)=>hAt(hm,x,z);let wet=0;
 for(let j=0;j<n1;j++)for(let i=0;i<n1;i++){
  const x=-HS+i*SZ/N,z=-HS+j*SZ/N;let y=base+amp*(fbm(x/260,z/260,ls)*1.2+fbm(x/55,z/55,ls+5)*.15-.3);
  if(wc<1400)y=Math.min(y,-1+.3*(M.wd(cx+x/S,cy+z/S)+(fbm(x/45,z/45,ls+3)-.5)*30));
  y=Math.max(-6,y);if(y<0)wet++;h[j*n1+i]=y}
 // tunnel exit on flat dry land near the centre
 let ex=0,ez=0;
 for(let k=0;k<300;k++){ex=Math.cos(k*.8)*k*2.5;ez=Math.sin(k*.8)*k*2.5;if(Math.abs(ex)<HS-30&&Math.abs(ez)<HS-30&&H(ex,ez)>2&&H(ex+9,ez)>2&&H(ex,ez+9)>2&&H(ex-9,ez)>2)break}
 ex=cl(ex,-HS+30,HS-30);ez=cl(ez,-HS+30,HS-30);
 // roads = the region's roads, clipped to the raid area
 const W2=HS-2,roads=[];
 for(const [a,b,c,d] of M.roads){const x0=(a-cx)*S,z0=(b-cy)*S,dx=(c-a)*S,dz=(d-b)*S;let t0=0,t1=1,ok=1;
  for(const [p,q] of [[-dx,x0+W2],[dx,W2-x0],[-dz,z0+W2],[dz,W2-z0]]){if(!p){if(q<0)ok=0}else{const t=q/p;if(p<0)t0=Math.max(t0,t);else t1=Math.min(t1,t)}}
  if(ok&&t0<t1&&(t1-t0)*Math.hypot(dx,dz)>20)roads.push([[x0+dx*t0,z0+dz*t0],[x0+dx*t1,z0+dz*t1]])}
 // buildings: towns/villages that fall inside the area + scattered farms
 const bld=[],ok=(x,z,w,d)=>Math.abs(x)<HS-12&&Math.abs(z)<HS-12&&Math.hypot(x-ex,z-ez)>20&&H(x,z)>1.5&&
  bld.every(b=>Math.abs(b.x-x)>(b.w+w)/2+3||Math.abs(b.z-z)>(b.d+d)/2+3)&&roads.every(p=>dseg(x,z,p[0][0],p[0][1],p[1][0],p[1][1])>w/2+8);
 const add=(x,z)=>{const w=7+r()*7,d=7+r()*7;if(ok(x,z,w,d))bld.push({x,z,w,d,h:4+r()*5})};
 for(const t of M.towns){const tx=(t.x-cx)*S,tz=(t.y-cy)*S;
  if(Math.abs(tx)<HS+80&&Math.abs(tz)<HS+80){const k=t.s>1?30+R.v*3:9+R.v*2,sp=t.s>1?140:75;
   for(let q=0;q<k*3&&bld.length<260;q++){const a=r()*6.28,rr=Math.sqrt(r())*sp;add(tx+Math.cos(a)*rr,tz+Math.sin(a)*rr)}}}
 for(let q=0;q<R.v*2+3;q++)add((r()-.5)*SZ*.9,(r()-.5)*SZ*.9);
 let mine=null;
 for(const q of M.mines){const mx=(q.x-cx)*S,mz=(q.y-cy)*S;if(Math.abs(mx)<HS-40&&Math.abs(mz)<HS-40&&H(mx,mz)>2){mine={x:mx,z:mz};bld.push({x:mx,z:mz,w:10,d:10,h:5,mine:1});break}}
 const loot=[];for(const b of bld)if(r()<.6)loot.push([b.x+b.w/2+2,b.z]);
 for(let q=0;q<22;q++)loot.push([(r()-.5)*SZ*.92,(r()-.5)*SZ*.92]);
 if(mine)for(let q=0;q<8;q++)loot.push([mine.x+(r()-.5)*24,mine.z+(r()-.5)*24]);
 const trees=[];
 for(let q=0;q<3500;q++){const x=(r()-.5)*SZ,z=(r()-.5)*SZ,y=H(x,z);
  if(y>2&&y<110&&fbm(x/130,z/130,ls+1)>.46+.1*R.v/9&&roads.every(p=>dseg(x,z,p[0][0],p[0][1],p[1][0],p[1][1])>8)&&bld.every(b=>Math.abs(b.x-x)>b.w/2+4||Math.abs(b.z-z)>b.d/2+4))trees.push(x,z,.8+r()*.9)}
 const storm=!!M.storm&&Math.hypot(cx-M.storm.x,cy-M.storm.y)<M.storm.r,foes=[],nf=14+(R.m*.7|0)+(R.v>6?4:0)+(storm?4:0);
 for(let q=0;q<400&&foes.length<nf;q++){const x=(r()-.5)*SZ*.94,z=(r()-.5)*SZ*.94;if(H(x,z)>1&&Math.hypot(x-ex,z-ez)>110)foes.push([r()<(amp<45?.6:.35)?0:1,x,z])}
 const wp=()=>{for(let n=0;n<60;n++){const x=(r()-.5)*SZ*.9,z=(r()-.5)*SZ*.9;if(H(x,z)>1&&Math.hypot(x-ex,z-ez)>110)return[x,z]}return null};
 for(let q=0,n=1+(R.m>4)+(r()<.5);q<n;q++){const w=wp();if(w)foes.push([2,w[0],w[1],r()<.35])} // worms
 if(amp<70&&r()<.6){const w=wp();if(w)foes.push([3,w[0],w[1]])} // train on flat ground
 return {h,ent:{x:ex,z:ez},roads,bld,trees,loot:loot.filter(([x,z])=>Math.abs(x)<HS-4&&Math.abs(z)<HS-4&&H(x,z)>.8),foes,storm,mine,sky:storm?3:r()*3|0,name:R.n,amp,wet:wet/(n1*n1)*100}}

export function drawRegion(cv,M,pt){
 const c=cv.getContext('2d'),Wd=cv.width,B2=4,R=M.R;
 for(let i=0;i<Wd;i+=B2)for(let j=0;j<Wd;j+=B2){const u=i/Wd,v=j/Wd,k=M.el(u,v)/(.2+.8*R.m/9);
  c.fillStyle=M.lw(u,v)?'#1d4a73':`hsl(${100-k*75},28%,${24+k*34}%)`;c.fillRect(i,j,B2,B2)}
 c.lineJoin='round';c.strokeStyle='#4a8fd0';c.lineWidth=3;
 for(const p of M.riv){c.beginPath();p.forEach((q,i)=>c[i?'lineTo':'moveTo'](q[0]*Wd,q[1]*Wd));c.stroke()}
 c.strokeStyle='#e0d3a8';c.lineWidth=2;for(const [a,b,d,e] of M.roads){c.beginPath();c.moveTo(a*Wd,b*Wd);c.lineTo(d*Wd,e*Wd);c.stroke()}
 if(M.storm){c.fillStyle='rgba(170,70,220,.25)';c.beginPath();c.arc(M.storm.x*Wd,M.storm.y*Wd,M.storm.r*Wd,0,6.3);c.fill()}
 c.fillStyle='#fff';for(const t of M.towns){const s=t.s>1?9:6;c.fillRect(t.x*Wd-s/2,t.y*Wd-s/2,s,s)}
 c.fillStyle='#f90';for(const q of M.mines){c.beginPath();c.arc(q.x*Wd,q.y*Wd,5,0,6.3);c.fill()}
 if(pt){c.strokeStyle='#f50';c.lineWidth=2;c.strokeRect(pt.x*Wd-8,pt.y*Wd-8,16,16)}}

// top-down render of the generated map data: terrain, water, roads, buildings, tunnel exit
export function drawMap(cv,m){
 const n=N+1,o=document.createElement('canvas');o.width=o.height=n;
 const g=o.getContext('2d'),im=g.createImageData(n,n),d=im.data,h=m.h;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*n+i,y=h[k],sh=((h[k+(i<N?1:0)]-h[k-(i?1:0)])+(h[k+(j<N?n:0)]-h[k-(j?n:0)]))*.4,w=y<0,t=Math.min(y,140),col=w?[30,70,115]:[60+t*.35,90+t*.2,50+t*.25];
  for(let q=0;q<3;q++)d[k*4+q]=cl(col[q]+(w?0:sh*6),0,255);d[k*4+3]=255}
 g.putImageData(im,0,0);
 const c=cv.getContext('2d'),f=cv.width/SZ,X=x=>(x+SZ/2)*f;
 c.imageSmoothingEnabled=true;c.drawImage(o,0,0,cv.width,cv.height);
 c.strokeStyle='#d8c8a0';c.lineWidth=3;for(const p of m.roads){c.beginPath();p.forEach((q,i)=>c[i?'lineTo':'moveTo'](X(q[0]),X(q[1])));c.stroke()}
 c.fillStyle='#2b2623';for(const b of m.bld)c.fillRect(X(b.x-b.w/2),X(b.z-b.d/2),b.w*f,b.d*f);
 c.strokeStyle='#4f8';c.lineWidth=3;c.beginPath();c.arc(X(m.ent.x),X(m.ent.z),8,0,6.3);c.stroke()}
