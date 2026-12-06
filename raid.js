import * as THREE from 'three';
import {sample,villages,rng,hash} from './world.js';
const SZ=240,H=38,K=.25/SZ; // raid area = 240 m = 0.25 of the region map
let ren;

export function startRaid(R,cx,cy,st,hud,cv,onEnd){
 ren=ren||new THREE.WebGLRenderer({canvas:cv,antialias:true});ren.setSize(innerWidth,innerHeight);
 const rnd=rng(hash(R.id+cx.toFixed(3)+cy.toFixed(3))),storm=R.s==='storms';
 const S=(x,z)=>sample(R,cx+x*K,cy+z*K),hg=(x,z)=>{const s=S(x,z);return s.w?-3:s.e*H+.5};
 const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(75,innerWidth/innerHeight,.1,300);
 sc.background=new THREE.Color(storm?0x15181c:0x2a3138);sc.fog=new THREE.Fog(sc.background,10,storm?60:130);
 const hemi=new THREE.HemisphereLight(0x99aabb,0x222218,1),sun=new THREE.DirectionalLight(0xffeedd,.6);sun.position.set(50,80,30);sc.add(hemi,sun,cam);
 const mat=c=>new THREE.MeshLambertMaterial({color:c});
 const put=(geo,c,x,z,dy)=>{const m=new THREE.Mesh(geo,mat(c));m.position.set(x,hg(x,z)+dy,z);sc.add(m);return m};

 // terrain + water
 const g=new THREE.PlaneGeometry(SZ,SZ,80,80).rotateX(-Math.PI/2),P=g.attributes.position,col=[],C=new THREE.Color();
 for(let i=0;i<P.count;i++){const y=hg(P.getX(i),P.getZ(i));P.setY(i,y);C.set(y<0?0x3a3526:y>H*.6?0x6b6e70:0x2f4a2a).offsetHSL(0,0,(rnd()-.5)*.06);col.push(C.r,C.g,C.b)}
 g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();
 sc.add(new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true})));
 const wm=mat(0x1d4a73);wm.transparent=true;wm.opacity=.75;
 const wt=new THREE.Mesh(new THREE.PlaneGeometry(SZ,SZ).rotateX(-Math.PI/2),wm);wt.position.y=-1;sc.add(wt);

 // your tunnel entrance = extraction point
 let ex=0,ez=0;for(let r=0;S(ex,ez).w&&r<300;r+=3){ex=Math.cos(r)*r/2;ez=Math.sin(r)*r/2}
 put(new THREE.BoxGeometry(5,3,5),0x0a0a0a,ex,ez,1);
 const rg=put(new THREE.TorusGeometry(4,.2,6,24),0x44ffaa,ex,ez,.3);rg.rotation.x=Math.PI/2;rg.material.emissive.setHex(0x44ffaa);

 // loot, villages, mines, trees
 const loot=[],bld=[];
 const crate=(x,z)=>{if(S(x,z).w)return;const m=put(new THREE.BoxGeometry(.9,.6,.9),0xffcc33,x,z,.5);m.material.emissive.setHex(0x553300);loot.push({x,z,m})};
 const spots=villages(R).map(v=>({x:(v.x-cx)/K,z:(v.y-cy)/K})).filter(q=>Math.abs(q.x)<SZ/2+20&&Math.abs(q.z)<SZ/2+20);
 while(spots.length<2)spots.push({x:(rnd()-.5)*SZ*.7,z:(rnd()-.5)*SZ*.7});
 for(const q of spots)for(let i=0,n=3+(rnd()*3|0);i<n;i++){
  const x=q.x+(rnd()-.5)*40,z=q.z+(rnd()-.5)*40,w=6+rnd()*6,d=6+rnd()*6;
  if(S(x,z).w||Math.hypot(x-ex,z-ez)<14||Math.abs(x)>SZ/2-4||Math.abs(z)>SZ/2-4)continue;
  bld.push({x,z,w,d,m:put(new THREE.BoxGeometry(w,5,d),0x6a5f55,x,z,2.2)});crate(x+w/2+1.5,z);
 }
 if(R.s==='mines'){const mx=(rnd()-.5)*140,mz=(rnd()-.5)*140;put(new THREE.BoxGeometry(7,4,7),0x1a1a1a,mx,mz,1);for(let i=0;i<7;i++)crate(mx+(rnd()-.5)*18,mz+(rnd()-.5)*18)}
 for(let i=0;i<12;i++)crate((rnd()-.5)*SZ*.9,(rnd()-.5)*SZ*.9);
 const tg=new THREE.ConeGeometry(1.6,6,6);
 for(let i=0;i<70;i++){const x=(rnd()-.5)*SZ,z=(rnd()-.5)*SZ,y=hg(x,z);if(y>0&&y<H*.55)put(tg,0x1f3a1f,x,z,3)}

 // mechanoids: 0 = roller, 1 = crawler
 const en=[],mk=(k,x,z)=>{
  const g=new THREE.Group(),m=mat(k?0x884422:0x888888),o={g,m,k,hp:k?70:40,x,z,t:0,a:0,aggro:0,cd:0,fl:0};
  m.flatShading=true;g.userData.e=o;
  if(k){const b=new THREE.Mesh(new THREE.BoxGeometry(2.2,.9,2.8),m);b.position.y=1.4;g.add(b);
   for(let i=0;i<6;i++){const l=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,2.2),m);l.position.set(i%2?1.3:-1.3,.9,(i>>1)-1);l.rotation.z=i%2?.6:-.6;g.add(l)}}
  else g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(1.1,0),m));
  sc.add(g);en.push(o)};
 for(let i=0;i<7+(R.m*3|0)+(R.v>.6?2:0);i++)for(let n=0;n<40;n++){const x=(rnd()-.5)*SZ*.9,z=(rnd()-.5)*SZ*.9;if(Math.hypot(x-ex,z-ez)>60&&!S(x,z).w){mk(rnd()<.5?0:1,x,z);break}}

 // player
 const carry=Math.min(st.ammo,36),md=Math.min(st.med,2),mg=Math.min(12,carry);st.ammo-=carry;st.med-=md;
 const p={x:ex+6,z:ez,y:0,vy:0,yaw:0,pitch:0,hp:100,mag:mg,res:carry-mg,med:md,rl:0,fire:0};p.y=hg(p.x,p.z)+1.7;
 const gun=new THREE.Mesh(new THREE.BoxGeometry(.08,.1,.4),new THREE.MeshBasicMaterial({color:0x222222}));gun.position.set(.22,-.2,-.45);cam.add(gun);
 const keys={},offs=[],ray=new THREE.Raycaster(),on=(e,f)=>{addEventListener(e,f);offs.push(()=>removeEventListener(e,f))};
 let scrap=0,run=true,fl=0,lt=3,dmg=0,last=performance.now();

 const reload=()=>{if(p.rl<=0&&p.mag<12&&p.res)p.rl=1.3};
 const shoot=()=>{
  if(p.rl>0||p.fire>0)return;if(!p.mag)return reload();
  p.mag--;p.fire=.3;ray.setFromCamera({x:0,y:0},cam);ray.far=130;
  const h=ray.intersectObjects(en.map(e=>e.g),true)[0];
  if(h){let o=h.object;while(!o.userData.e)o=o.parent;const e=o.userData.e;e.hp-=20;e.aggro=8;e.m.emissive.setHex(0xff0000);e.fl=.1;
   if(e.hp<=0){sc.remove(e.g);en.splice(en.indexOf(e),1);scrap+=8+(rnd()*8|0)}}
  for(const e of en)if(Math.hypot(e.x-p.x,e.z-p.z)<90)e.aggro=Math.max(e.aggro,8);
 };
 const end=ok=>{
  if(!run)return;run=false;offs.forEach(f=>f());document.exitPointerLock();
  if(ok){st.scrap+=scrap;st.ammo+=p.mag+p.res;st.med+=p.med}st.raids++;
  sc.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});cv.hidden=hud.hidden=true;onEnd(ok,scrap);
 };
 on('keydown',e=>{keys[e.code]=1;if(e.code==='KeyR')reload();if(e.code==='KeyH'&&p.med&&p.hp<100){p.med--;p.hp=Math.min(100,p.hp+45)}});
 on('keyup',e=>keys[e.code]=0);
 on('mousemove',e=>{if(document.pointerLockElement===cv){p.yaw-=e.movementX*.0022;p.pitch=Math.max(-1.4,Math.min(1.4,p.pitch-e.movementY*.0022))}});
 on('mousedown',()=>document.pointerLockElement===cv?shoot():cv.requestPointerLock());
 on('resize',()=>{ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()});

 const tick=dt=>{
  const f=(keys.KeyW?1:0)-(keys.KeyS?1:0),s=(keys.KeyD?1:0)-(keys.KeyA?1:0),l=Math.hypot(f,s)||1,sp=(keys.ShiftLeft?9:5.5)*(hg(p.x,p.z)<0?.4:1);
  p.x+=(-Math.sin(p.yaw)*f+Math.cos(p.yaw)*s)/l*sp*dt;p.z+=(-Math.cos(p.yaw)*f-Math.sin(p.yaw)*s)/l*sp*dt;
  for(const b of bld){const dx=p.x-b.x,dz=p.z-b.z,ox=b.w/2+.5-Math.abs(dx),oz=b.d/2+.5-Math.abs(dz);if(ox>0&&oz>0){if(ox<oz)p.x+=Math.sign(dx)*ox;else p.z+=Math.sign(dz)*oz}}
  p.x=Math.max(-SZ/2+1,Math.min(SZ/2-1,p.x));p.z=Math.max(-SZ/2+1,Math.min(SZ/2-1,p.z));
  const gy=hg(p.x,p.z)+1.7;p.vy-=25*dt;if(keys.Space&&p.y<=gy+.05)p.vy=8;p.y+=p.vy*dt;if(p.y<gy){p.y=gy;p.vy=0}
  cam.position.set(p.x,p.y,p.z);cam.rotation.set(p.pitch,p.yaw,0,'YXZ');
  p.fire-=dt;if(p.rl>0&&(p.rl-=dt)<=0){const n=Math.min(12-p.mag,p.res);p.mag+=n;p.res-=n}
  gun.material.color.setHex(p.fire>.2?0xffaa00:0x222222);
  for(let i=loot.length;i--;)if(Math.hypot(loot[i].x-p.x,loot[i].z-p.z)<2){
   const r=rnd();if(r<.5)scrap+=5+(rnd()*10|0);else if(r<.85)p.res+=6+(rnd()*6|0);else p.med++;sc.remove(loot[i].m);loot.splice(i,1)}
  for(const e of en){
   const dx=p.x-e.x,dz=p.z-e.z,d=Math.hypot(dx,dz)||1;
   if(d<45)e.aggro=Math.max(e.aggro,3);e.aggro-=dt;
   if(e.aggro>0){const v=(e.k?6:10)*dt;e.x+=dx/d*v;e.z+=dz/d*v;e.g.rotation.y=Math.atan2(dx,dz);if(!e.k)e.g.children[0].rotation.x+=dt*9}
   else{if((e.t-=dt)<0){e.t=2+rnd()*3;e.a=rnd()*6.28}e.x+=Math.cos(e.a)*1.5*dt;e.z+=Math.sin(e.a)*1.5*dt}
   e.x=Math.max(-SZ/2,Math.min(SZ/2,e.x));e.z=Math.max(-SZ/2,Math.min(SZ/2,e.z));
   e.g.position.set(e.x,Math.max(0,hg(e.x,e.z))+(e.k?0:1.1),e.z);
   if(e.fl>0&&(e.fl-=dt)<=0)e.m.emissive.setHex(0);
   if((e.cd-=dt)<=0&&d<2.8){p.hp-=e.k?22:15;e.cd=1;dmg=.25;if(p.hp<=0)return end(false)}
   for(let i=bld.length;i--;){const b=bld[i];if(Math.abs(e.x-b.x)<b.w/2+1.2&&Math.abs(e.z-b.z)<b.d/2+1.2){sc.remove(b.m);bld.splice(i,1)}} // mechanoids demolish buildings
  }
  if(storm){if((lt-=dt)<0){lt=4+rnd()*9;fl=.12}fl-=dt;hemi.intensity=fl>0?3:.7}
  const near=Math.hypot(p.x-ex,p.z-ez)<6;if(near&&keys.KeyE)return end(true);
  dmg-=dt;hud.style.color=dmg>0?'#f66':'#9fe';
  hud.textContent=`HP ${p.hp}   Ammo ${p.mag}/${p.res}${p.rl>0?' reloading':''}   [H] Medkits ${p.med}   Scrap ${scrap}\nMechanoids ${en.length}${near?'   [E] EXTRACT':''}${document.pointerLockElement?'':'\nclick to capture mouse'}`;
 };
 const loop=t=>{if(!run)return;requestAnimationFrame(loop);const dt=Math.min((t-last)/1000,.05);last=t;tick(dt);if(run)ren.render(sc,cam)};
 cv.requestPointerLock();requestAnimationFrame(loop);
}
