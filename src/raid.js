import * as THREE from 'three';
import {SZ,hAt,rng} from './world.js';
import {worm,train,tornado} from './threats.js';
const HS=SZ/2,NAME=['Roller','Crawler'],ARW='↑↗→↘↓↙←↖',$=id=>document.getElementById(id),
 PAL=[['#2f6fc4','#bcd8f2',0xfff1c0],['#2a2d5c','#ff9d63',0xffb070],['#59636c','#a9b4bb',0xdde6ee],['#14181e','#3a434d',0]]; // sky top, horizon, sun
let ren,AC;

export function startRaid(st,m,pv,onEnd){
 const cv=$('game'),ov=$('ov'),hud=$('hud'),dm=$('dmg'),mm=$('mm');cv.hidden=ov.hidden=false;
 ren=ren||new THREE.WebGLRenderer({canvas:cv,antialias:true});ren.setSize(innerWidth,innerHeight);
 const rnd=rng(Math.random()*4e9|0),pal=PAL[m.sky],hz=new THREE.Color(pal[1]),cl=(a,b)=>Math.max(-b,Math.min(b,a));
 const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(72,innerWidth/innerHeight,.1,2000);
 sc.fog=new THREE.Fog(hz,30,m.storm?170:480);
 const hemi=new THREE.HemisphereLight(0xcfe0ff,0x2a2a20,m.storm?.5:1),sun=new THREE.DirectionalLight(pal[2]||0x8899aa,m.storm?.05:.9);
 sun.position.set(200,300,120);sc.add(hemi,sun,cam);
 const mat=(c,o)=>new THREE.MeshLambertMaterial({color:c,...o});
 const put=(geo,c,x,z,dy,o)=>{const q=new THREE.Mesh(geo,mat(c,o));q.position.set(x,hAt(m,x,z)+dy,z);sc.add(q);return q};

 // sky: gradient dome + sun + clouds, follows the camera
 const sky=new THREE.Group(),skc=document.createElement('canvas');skc.width=2;skc.height=256;
 {const g=skc.getContext('2d'),gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,pal[0]);gr.addColorStop(.5,pal[1]);gr.addColorStop(1,pal[1]);g.fillStyle=gr;g.fillRect(0,0,2,256)}
 const stx=new THREE.CanvasTexture(skc);stx.colorSpace=THREE.SRGBColorSpace;
 sky.add(new THREE.Mesh(new THREE.SphereGeometry(1200,16,12),new THREE.MeshBasicMaterial({map:stx,side:THREE.BackSide,fog:false,depthWrite:false})));
 if(pal[2]){const s=new THREE.Mesh(new THREE.SphereGeometry(40,12,8),new THREE.MeshBasicMaterial({color:pal[2],fog:false}));s.position.set(700,m.sky===1?90:520,350);sky.add(s)}
 const cc=document.createElement('canvas');cc.width=cc.height=64;
 {const g=cc.getContext('2d'),rg=g.createRadialGradient(32,32,2,32,32,32);rg.addColorStop(0,'rgba(255,255,255,.9)');rg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=rg;g.fillRect(0,0,64,64)}
 const ctx=new THREE.CanvasTexture(cc);
 for(let i=0;i<24;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:ctx,fog:false,transparent:true,depthWrite:false,opacity:m.storm?.9:.55,color:m.storm?0x2c333c:0xffffff})),a=rnd()*6.28,d=300+rnd()*750;
  s.position.set(Math.cos(a)*d,240+rnd()*160,Math.sin(a)*d);s.scale.set(420+rnd()*320,150+rnd()*90,1);sky.add(s)}
 sc.add(sky);

 // terrain + water, straight from the map data
 const n1=251,g=new THREE.PlaneGeometry(SZ,SZ,250,250).rotateX(-Math.PI/2),P=g.attributes.position,L=P.count,col=new Float32Array(L*3),C=new THREE.Color();
 for(let i=0;i<L;i++){const y=m.h[i],sl=Math.abs(m.h[Math.min(i+1,L-1)]-y)+Math.abs(m.h[Math.min(i+n1,L-1)]-y);
  P.setY(i,y);C.set(y<-.5?0x3b3a2b:y<1.8?0x8c8466:sl>5?0x6c6a66:y>130?0xeaf0f4:y>70?0x77756f:0x39542f).offsetHSL(0,0,(rnd()-.5)*.05);col[i*3]=C.r;col[i*3+1]=C.g;col[i*3+2]=C.b}
 g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeVertexNormals();
 sc.add(new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true})));
 sc.add(new THREE.Mesh(new THREE.PlaneGeometry(SZ*3,SZ*3).rotateX(-Math.PI/2),mat(0x1d4a73,{transparent:true,opacity:.8})));

 // roads
 {const pos=[],idx=[];
  for(const pl of m.roads)for(let i=0;i<pl.length-1;i++){const a=pl[i],b=pl[i+1],Ln=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.max(1,Ln/8|0),nx=-(b[1]-a[1])/Ln*3,nz=(b[0]-a[0])/Ln*3,o=pos.length/3;
   for(let j=0;j<=k;j++){const x=a[0]+(b[0]-a[0])*j/k,z=a[1]+(b[1]-a[1])*j/k;pos.push(x-nx,hAt(m,x-nx,z-nz)+.3,z-nz,x+nx,hAt(m,x+nx,z+nz)+.3,z+nz);if(j<k)idx.push(o+2*j,o+2*j+1,o+2*j+2,o+2*j+1,o+2*j+3,o+2*j+2)}}
  if(pos.length){const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));rg.setIndex(idx);rg.computeVertexNormals();
   sc.add(new THREE.Mesh(rg,new THREE.MeshLambertMaterial({color:0x5a554b,side:THREE.DoubleSide})))}}

 // tunnel exit (with a beam you can see from far away), buildings, trees, loot
 const ex=m.ent.x,ez=m.ent.z;
 put(new THREE.BoxGeometry(6,3,6),0x0a0a0a,ex,ez,1);
 const rg2=put(new THREE.TorusGeometry(5,.25,6,28),0x44ffaa,ex,ez,.3,{emissive:0x44ffaa});rg2.rotation.x=Math.PI/2;
 const bm=new THREE.Mesh(new THREE.CylinderGeometry(.6,.6,160,8,1,true),new THREE.MeshBasicMaterial({color:0x44ffaa,transparent:true,opacity:.35,fog:false,side:THREE.DoubleSide}));
 bm.position.set(ex,hAt(m,ex,ez)+80,ez);sc.add(bm);
 const bld=m.bld;for(const b of bld)b.m=put(new THREE.BoxGeometry(b.w,b.h,b.d),b.mine?0x1a1a1a:[0x7a6f62,0x8a7d6c,0x6b6358,0x93877a][rnd()*4|0],b.x,b.z,b.h/2-.5);
 if(m.trees.length){const T=m.trees.length/3,im=new THREE.InstancedMesh(new THREE.ConeGeometry(2,8,6).translate(0,4,0),mat(0x23401f),T),d=new THREE.Object3D();
  for(let i=0;i<T;i++){const x=m.trees[i*3],z=m.trees[i*3+1],s=m.trees[i*3+2];d.position.set(x,hAt(m,x,z),z);d.scale.set(s,s,s);d.updateMatrix();im.setMatrixAt(i,d.matrix)}
  im.frustumCulled=false;sc.add(im)}
 const loot=m.loot.map(([x,z])=>({x,z,m:put(new THREE.BoxGeometry(.9,.6,.9),0xffcc33,x,z,.5,{emissive:0x664400})}));

 // audio: mechanoids are heard, never tracked on screen. Positional HRTF sound with distance falloff; the listener follows the camera.
 const ac=AC=AC||new(window.AudioContext||window.webkitAudioContext)();ac.resume();
 const master=ac.createGain(),cmp=ac.createDynamicsCompressor(),lis=ac.listener,srcs=[],nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);
 master.gain.value=1.4;master.connect(cmp);cmp.connect(ac.destination);
 {const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 const at=(n,x,y,z)=>n.positionX?(n.positionX.value=x,n.positionY.value=y,n.positionZ.value=z):n.setPosition(x,y,z);
 const blip=(f,d,type,v)=>{const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d)};
 const shot=()=>{const t=ac.currentTime,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;f.type='lowpass';f.frequency.setValueAtTime(6000,t);f.frequency.exponentialRampToValueAtTime(250,t+.18);
  g.gain.setValueAtTime(1.2,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);s.connect(f);f.connect(g);g.connect(master);s.start(t);s.stop(t+.22)};
 // roller = low rumble that speeds up when it charges; crawler = clicking legs + thin servo whine
 const SND=[{ft:'lowpass',ff:380,fq:1.2,ng:7,lt:'sine',lr:[3.5,9],tt:'sawtooth',tf:68,tg:.5,hi:1,lo:.3},{ft:'bandpass',ff:2600,fq:3,ng:3.5,lt:'square',lr:[6,14],tt:'triangle',tf:150,tg:.14,hi:.9,lo:.3},
  {ft:'lowpass',ff:260,fq:1.2,ng:9,lt:'sine',lr:[1.2,3],tt:'sawtooth',tf:60,tg:.35,hi:1.3,lo:.12}, // worm: deep grinding underground
  {ft:'lowpass',ff:520,fq:1,ng:6,lt:'square',lr:[2,12],tt:'sawtooth',tf:90,tg:.3,hi:1.6,lo:.35}, // train: chugging engine
  {ft:'bandpass',ff:420,fq:.8,ng:6,lt:'sine',lr:[.6,1.1],tt:'sawtooth',tf:55,tg:.25,hi:1.5,lo:1.5}]; // tornado: roar
 const snd=e=>{const q=SND[e.k],s=ac.createBufferSource(),f=ac.createBiquadFilter(),am=ac.createGain(),lf=ac.createOscillator(),lg=ac.createGain(),to=ac.createOscillator(),tg=ac.createGain(),vol=ac.createGain(),pan=ac.createPanner();
  s.buffer=nb;s.loop=true;f.type=q.ft;f.frequency.value=q.ff;f.Q.value=q.fq;am.gain.value=q.ng*.5;lf.type=q.lt;lg.gain.value=q.ng*.5;
  to.type=q.tt;to.frequency.value=q.tf*(.9+rnd()*.2);tg.gain.value=q.tg;vol.gain.value=0;
  pan.panningModel='HRTF';pan.distanceModel='inverse';pan.refDistance=8;pan.rolloffFactor=1.1;
  s.connect(f);f.connect(am);lf.connect(lg);lg.connect(am.gain);to.connect(tg);am.connect(vol);tg.connect(vol);vol.connect(pan);
  s.start();lf.start();to.start();srcs.push(s,lf,to);Object.assign(e,{vol,pan,lf,q,vl:0,lr:q.lr[0],on:false})};
 const unsnd=e=>{if(e.on)e.pan.disconnect();e.on=false;blip(140,.3,'triangle',.5)};
 const horn=e=>{if(!e.on)return;const t=ac.currentTime,g=ac.createGain();g.gain.setValueAtTime(.5,t);g.gain.exponentialRampToValueAtTime(.001,t+1.4);g.connect(e.pan);for(const f of[220,277]){const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=f;o.connect(g);o.start(t);o.stop(t+1.4)}};
 const hear=(e,d,dt)=>{const chase=e.aggro>0,on=d<=220;
  if(on&&!e.on){e.pan.connect(master);e.on=true}else if(!on&&e.on){e.pan.disconnect();e.on=false}
  if(!e.on)return;
  e.vl+=((chase?e.q.hi:e.q.lo)-e.vl)*Math.min(1,dt*6);e.vol.gain.value=e.vl;
  e.lr+=((chase?e.q.lr[1]:e.q.lr[0])-e.lr)*Math.min(1,dt*3);e.lf.frequency.value=e.lr;
  at(e.pan,e.x,(e.ay??e.g.position.y)+1,e.z)};
 const listen=()=>{const a=-Math.sin(p.yaw)*Math.cos(p.pitch),b=Math.sin(p.pitch),c=-Math.cos(p.yaw)*Math.cos(p.pitch);
  if(lis.positionX){lis.positionX.value=p.x;lis.positionY.value=p.y;lis.positionZ.value=p.z;lis.forwardX.value=a;lis.forwardY.value=b;lis.forwardZ.value=c;lis.upX.value=0;lis.upY.value=1;lis.upZ.value=0}
  else{lis.setPosition(p.x,p.y,p.z);lis.setOrientation(a,b,c,0,1,0)}};

 // mechanoids: 0 roller, 1 crawler (red eyes glow through the fog)
 const en=[],mk=(k,x,z)=>{
  const g=new THREE.Group(),c=mat(k?0x8a4a2a:0x8a8f96),o={g,c,k,nm:NAME[k],hp:k?70:40,mx:k?70:40,x,z,t:0,a:rnd()*6.28,aggro:0,cd:0,fl:0},eye=new THREE.MeshBasicMaterial({color:0xff2020,fog:false});
  c.flatShading=true;g.userData.e=o;
  if(k){const b=new THREE.Mesh(new THREE.BoxGeometry(2.4,1,3),c);b.position.y=1.5;g.add(b);
   for(let i=0;i<6;i++){const l=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,2.4),c);l.position.set(i%2?1.4:-1.4,.95,(i>>1)-1.1);l.rotation.z=i%2?.6:-.6;g.add(l)}
   const e=new THREE.Mesh(new THREE.SphereGeometry(.22,6,4),eye);e.position.set(0,1.6,1.55);g.add(e)}
  else{g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(1.3,0),c));const e=new THREE.Mesh(new THREE.SphereGeometry(.25,6,4),eye);e.position.set(0,.3,1.3);g.add(e)}
  sc.add(g);en.push(o);snd(o)};
 m.foes.forEach(([k,x,z])=>{if(k<2)mk(k,x,z)});

 // player
 const carry=Math.min(st.ammo,36),md=Math.min(st.med,2),mg=Math.min(12,carry);st.ammo-=carry;st.med-=md;
 const p={x:ex+8,z:ez,y:0,vy:0,yaw:0,pitch:0,hp:100,mag:mg,res:carry-mg,med:md,rl:0,fire:0};p.y=hAt(m,p.x,p.z)+1.7;
 const gun=new THREE.Mesh(new THREE.BoxGeometry(.08,.1,.4),new THREE.MeshBasicMaterial({color:0x222222}));gun.position.set(.22,-.2,-.45);cam.add(gun);
 const light=new THREE.PointLight(0xffcc88,0,20);light.position.set(.2,-.1,-.8);cam.add(light);
 const keys={},offs=[],ray=new THREE.Raycaster(),on=(e,f)=>{addEventListener(e,f);offs.push(()=>removeEventListener(e,f))};
 const TG=new THREE.BoxGeometry(.06,.06,3),TM=new THREE.MeshBasicMaterial({color:0xffee99,fog:false}),trc=[],fx=[],log=[];
 let scrap=0,run=true,fl=0,lt=3,dmg=0,cause='',last=performance.now();
 const arr=(x,z)=>{const dx=x-p.x,dz=z-p.z,fw=-dx*Math.sin(p.yaw)-dz*Math.cos(p.yaw),rt=dx*Math.cos(p.yaw)-dz*Math.sin(p.yaw);return ARW[(Math.round(Math.atan2(rt,fw)/.7854)+8)%8]};
 const spark=(pt,c)=>{const q=new THREE.Mesh(new THREE.SphereGeometry(.35,6,4),new THREE.MeshBasicMaterial({color:c,transparent:true,fog:false}));q.position.copy(pt);sc.add(q);fx.push({m:q,t:.18})};
 const reload=()=>{if(p.rl<=0&&p.mag<12&&p.res)p.rl=1.3};
 const shoot=()=>{
  if(p.rl>0||p.fire>0)return;if(!p.mag)return reload();
  p.mag--;p.fire=.3;light.intensity=4;shot();
  ray.setFromCamera({x:0,y:0},cam);ray.far=140;
  const o=ray.ray.origin.clone(),dr=ray.ray.direction.clone();let d=140,e=null;
  const h=ray.intersectObjects([...en.filter(x=>!x.hid).map(x=>x.g),...bld.map(b=>b.m)],true)[0];
  if(h){d=h.distance;let q=h.object;while(q&&!q.userData.e)q=q.parent;e=q?q.userData.e:null}
  for(let t=3;t<d;t+=3){const q=o.clone().addScaledVector(dr,t);if(q.y<hAt(m,q.x,q.z)){d=t;e=null;break}}
  const b=o.clone().addScaledVector(dr,d),a=cam.localToWorld(new THREE.Vector3(.25,-.2,-.8)),tr=new THREE.Mesh(TG,TM);
  sc.add(tr);tr.position.copy(a);tr.lookAt(b);trc.push({m:tr,dir:b.clone().sub(a).normalize(),left:a.distanceTo(b)});
  spark(b,e?0xff4422:0xdddddd);
  if(e){e.hp-=20;e.aggro=8;e.c.emissive.setHex(0xff2200);e.fl=.12;
   if(e.hp<=0){unsnd(e);sc.remove(e.g);en.splice(en.indexOf(e),1);scrap+=8+(rnd()*8|0);log.unshift({s:'+ destroyed '+e.nm,t:2.5})}}
  for(const q of en)if(Math.hypot(q.x-p.x,q.z-p.z)<90)q.aggro=Math.max(q.aggro,8);
 };
 const end=ok=>{
  if(!run)return;run=false;offs.forEach(f=>f());document.exitPointerLock();
  if(ok){st.scrap+=scrap;st.ammo+=p.mag+p.res;st.med+=p.med}st.raids++;
  for(const s of srcs)try{s.stop()}catch{}master.disconnect();sc.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});cv.hidden=ov.hidden=true;onEnd(ok,scrap,cause)};
 // special threats (threats.js): worms tunnel under the ground, trains charge and lay track, tornadoes pull you in
 const hurt=(n,nm,x,z)=>{p.hp-=n;dmg=.4;cause=nm;blip(90,.25,'sawtooth',.7);log.unshift({s:arr(x,z)+' '+nm+' −'+n,t:4});if(p.hp<=0)end(false)};
 const X={sc,m,rnd,p,bld,hurt,horn},tors=[];
 const far=()=>{for(let n=0;n<60;n++){const x=(rnd()-.5)*SZ*.9,z=(rnd()-.5)*SZ*.9;if(hAt(m,x,z)>1&&Math.hypot(x-ex,z-ez)>120)return[x,z]}return[HS-20,HS-20]};
 m.foes.forEach(([k,x,z,s])=>{if(k<2)return;const e=k===2?worm(x,z,s,X):train(x,z,X);sc.add(e.g);en.push(e);snd(e)});
 if(m.storm)for(let i=0;i<1+(rnd()<.5);i++){const[x,z]=far(),e=tornado(x,z,X);sc.add(e.g);tors.push(e);snd(e)}
 on('keydown',e=>{keys[e.code]=1;if(e.code==='KeyR')reload();if(e.code==='KeyH'&&p.med&&p.hp<100){p.med--;p.hp=Math.min(100,p.hp+45)}});
 on('keyup',e=>keys[e.code]=0);
 on('mousemove',e=>{if(document.pointerLockElement===cv){p.yaw-=e.movementX*.0022;p.pitch=Math.max(-1.4,Math.min(1.4,p.pitch-e.movementY*.0022))}});
 on('mousedown',()=>document.pointerLockElement===cv?shoot():cv.requestPointerLock());
 on('resize',()=>{ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()});

 // minimap = the same preview canvas + you + nearby mechanoids
 const mc=mm.getContext('2d'),MS=mm.width,MX=x=>(x+HS)/SZ*MS;
 const drawMM=()=>{mc.drawImage(pv,0,0,MS,MS);
  mc.fillStyle='#fff';mc.beginPath();mc.arc(MX(p.x),MX(p.z),3,0,6.3);mc.fill();
  mc.strokeStyle='#fff';mc.beginPath();mc.moveTo(MX(p.x),MX(p.z));mc.lineTo(MX(p.x-Math.sin(p.yaw)*14),MX(p.z-Math.cos(p.yaw)*14));mc.stroke()};

 const tick=dt=>{
  const f=(keys.KeyW?1:0)-(keys.KeyS?1:0),s=(keys.KeyD?1:0)-(keys.KeyA?1:0),l=Math.hypot(f,s)||1,sp=(keys.ShiftLeft?10:5.5)*(hAt(m,p.x,p.z)<-.5?.4:1);
  p.x+=(-Math.sin(p.yaw)*f+Math.cos(p.yaw)*s)/l*sp*dt;p.z+=(-Math.cos(p.yaw)*f-Math.sin(p.yaw)*s)/l*sp*dt;
  for(const b of bld){const dx=p.x-b.x,dz=p.z-b.z,ox=b.w/2+.5-Math.abs(dx),oz=b.d/2+.5-Math.abs(dz);if(ox>0&&oz>0){if(ox<oz)p.x+=Math.sign(dx)*ox;else p.z+=Math.sign(dz)*oz}}
  p.x=cl(p.x,HS-2);p.z=cl(p.z,HS-2);
  const gy=Math.max(hAt(m,p.x,p.z),-1.2)+1.7;p.vy-=25*dt;if(keys.Space&&p.y<=gy+.05)p.vy=8;p.y+=p.vy*dt;if(p.y<gy){p.y=gy;p.vy=0}
  cam.position.set(p.x,p.y,p.z);cam.rotation.set(p.pitch,p.yaw,0,'YXZ');sky.position.copy(cam.position);listen();
  p.fire-=dt;gun.position.z=-.45+Math.max(0,p.fire)*.25;gun.material.color.setHex(p.fire>.22?0xffaa00:0x222222);light.intensity=Math.max(0,light.intensity-dt*60);
  if(p.rl>0&&(p.rl-=dt)<=0){const n=Math.min(12-p.mag,p.res);p.mag+=n;p.res-=n}
  for(let i=loot.length;i--;)if(Math.hypot(loot[i].x-p.x,loot[i].z-p.z)<2.5){const r=rnd();let t;
   if(r<.5){const n=5+(rnd()*10|0);scrap+=n;t=n+' scrap'}else if(r<.85){const n=6+(rnd()*6|0);p.res+=n;t=n+' ammo'}else{p.med++;t='medkit'}
   log.unshift({s:'+ '+t,t:2.5});blip(900,.08,'sine',.3);sc.remove(loot[i].m);loot.splice(i,1)}
  for(let i=trc.length;i--;){const q=trc[i],v=300*dt;q.m.position.addScaledVector(q.dir,v);if((q.left-=v)<=0){sc.remove(q.m);trc.splice(i,1)}}
  for(let i=fx.length;i--;){const q=fx[i];q.t-=dt;q.m.material.opacity=Math.max(0,q.t*5);q.m.scale.setScalar(1+(.18-q.t)*8);if(q.t<=0){q.m.material.dispose();sc.remove(q.m);fx.splice(i,1)}}
  
  for(const e of en){if(e.upd){e.upd(dt);hear(e,Math.hypot(p.x-e.x,p.z-e.z)||1,dt);if(e.fl>0&&(e.fl-=dt)<=0)e.c.emissive.setHex(0);continue}
   const dx=p.x-e.x,dz=p.z-e.z,d=Math.hypot(dx,dz)||1;
   
   if(d<50)e.aggro=Math.max(e.aggro,3);e.aggro-=dt;
   if(e.aggro>0){const v=(e.k?6.5:11)*dt;e.x+=dx/d*v;e.z+=dz/d*v;e.g.rotation.y=Math.atan2(dx,dz);if(!e.k)e.g.children[0].rotation.x+=dt*9}
   else{if((e.t-=dt)<0){e.t=2+rnd()*3;e.a=rnd()*6.28}e.x+=Math.cos(e.a)*1.5*dt;e.z+=Math.sin(e.a)*1.5*dt}
   e.x=cl(e.x,HS);e.z=cl(e.z,HS);
   e.g.position.set(e.x,Math.max(0,hAt(m,e.x,e.z))+(e.k?0:1.3),e.z);
   if(e.fl>0&&(e.fl-=dt)<=0)e.c.emissive.setHex(0);
   hear(e,d,dt);
   
   if((e.cd-=dt)<=0&&d<(e.k?3.2:2.8)){const n=e.k?22:15;p.hp-=n;e.cd=1;dmg=.4;cause=e.nm;blip(90,.25,'sawtooth',.7);log.unshift({s:arr(e.x,e.z)+' '+e.nm+' −'+n,t:4});if(p.hp<=0)return end(false)}
   for(let i=bld.length;i--;){const b=bld[i];if(Math.abs(e.x-b.x)<b.w/2+1.2&&Math.abs(e.z-b.z)<b.d/2+1.2){sc.remove(b.m);bld.splice(i,1)}} // mechanoids demolish buildings
  }
  for(const t of tors){t.upd(dt);hear(t,Math.hypot(p.x-t.x,p.z-t.z)||1,dt)}
  if(m.storm){if((lt-=dt)<0){lt=4+rnd()*9;fl=.12}fl-=dt;hemi.intensity=fl>0?3:.5}
  const nearEnt=Math.hypot(p.x-ex,p.z-ez)<6;if(nearEnt&&keys.KeyE)return end(true);
  dmg-=dt;dm.style.opacity=Math.max(0,Math.min(.9,dmg*2.2));hud.style.color=dmg>0?'#f66':'#9fe';
  for(let i=log.length;i--;)if((log[i].t-=dt)<=0)log.splice(i,1);
  hud.textContent=log.slice(0,4).map(q=>q.s).join('\n')+(log.length?'\n\n':'')+
   'HP '+p.hp+'   Ammo '+p.mag+'/'+p.res+(p.rl>0?' (reloading)':'')+'   [H] Medkits '+p.med+'   Scrap '+scrap+'\n'+
   ''+
   (nearEnt?'\n[E] EXTRACT':'')+(document.pointerLockElement?'':'\nclick to capture mouse');
  drawMM();
 };
 const loop=t=>{if(!run)return;requestAnimationFrame(loop);const dt=Math.min((t-last)/1000,.05);last=t;tick(dt);if(run)ren.render(sc,cam)};
 cv.requestPointerLock();requestAnimationFrame(loop);
}
