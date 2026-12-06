// Deterministic terrain model shared by the 2D region map and the 3D raid map.
export const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
export const rng=a=>()=>{let t=a+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
function vn(x,y,s){const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
 const h=(a,b)=>{let n=Math.imul(a,374761393)+Math.imul(b,668265263)+s|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
 return h(xi,yi)*(1-u)*(1-v)+h(xi+1,yi)*u*(1-v)+h(xi,yi+1)*(1-u)*v+h(xi+1,yi+1)*u*v}
const fbm=(x,y,s)=>vn(x,y,s)*.6+vn(x*2.1,y*2.1,s+7)*.3+vn(x*4.3,y*4.3,s+13)*.1;
// x,y in region space (0-1) -> {e: elevation, w: water}
export function sample(R,x,y){
 const sd=R.h||(R.h=hash(R.id)),e=fbm(x*5,y*5,sd)*(.25+R.m*1.1);let w=0;
 if(R.r&&Math.abs(y-.5-.22*Math.sin(x*5+sd%7))<.012)w=1;
 if(R.l&&Math.hypot(x-.3-sd%40/100,y-.25-sd%30/100)<.06)w=1;
 if(R.c&&x<.15+.04*Math.sin(y*9))w=1;
 return {e,w};
}
export function villages(R){
 const r=rng(hash(R.id+'v')),n=Math.round(R.v*6)+1,a=[];
 while(a.length<n){const x=.15+r()*.7,y=.1+r()*.8;if(!sample(R,x,y).w)a.push({x,y})}
 return a;
}
// simplified map: terrain, water, main road, villages; pt = selected raid site
export function drawRegion(cv,R,pt){
 const c=cv.getContext('2d'),N=cv.width,B=6;
 for(let i=0;i<N;i+=B)for(let j=0;j<N;j+=B){const s=sample(R,i/N,j/N),k=s.e/(.25+R.m*1.1);
  c.fillStyle=s.w?'#1d4a73':`hsl(${95-k*70},25%,${22+k*30}%)`;c.fillRect(i,j,B,B)}
 const v=villages(R);c.strokeStyle='#caa';c.lineWidth=2;c.beginPath();
 v.forEach((p,i)=>i?c.lineTo(p.x*N,p.y*N):c.moveTo(p.x*N,p.y*N));c.stroke();
 c.fillStyle='#eee';v.forEach(p=>c.fillRect(p.x*N-4,p.y*N-4,8,8));
 if(pt){c.strokeStyle='#f50';c.lineWidth=2;c.strokeRect((pt.x-.125)*N,(pt.y-.125)*N,.25*N,.25*N)}
}
