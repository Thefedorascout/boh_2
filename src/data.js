// name lon lat mountains(0-9) population(0-9) flags: r river, l lake, c coast, M abandoned mines, T tornado alley
// Big countries are nations of their own; small ones are grouped.
const RAW=`Italy|Lombardy 9.7 45.6 5 9 rlT,Veneto 11.9 45.6 4 8 rc,Tuscany 11.1 43.4 4 6 rc,Campania 14.9 40.9 5 7 c,Calabria 16.4 39 7 3 cM,Sicily 14.1 37.6 4 5 cM,Sardinia 9 40 4 2 cM
France|Brittany -3 48.2 1 6 rc,Ile-de-France 2.4 48.7 0 9 r,Grand-Est 6 48.7 3 6 r,Aquitaine -.4 44.6 2 5 rc,Occitanie 2.3 43.6 5 5 rcM,Rhone-Alps 5.2 45.4 8 7 rl,Provence 5.8 43.8 5 7 rc
Spain|Galicia -7.8 42.7 4 4 rc,Catalonia 1.6 41.8 5 7 rc,Castile -4.3 41.2 3 3 r,Valencia -.8 39.4 3 6 rc,Andalusia -4.7 37.6 5 5 rcT
Portugal|Portugal-North -8.1 41.2 4 6 rc,Portugal-South -8.2 38.3 2 4 rc
Germany|Bavaria 11.4 48.8 6 7 rl,Baden-Wurttemberg 9 48.6 5 7 r,Rhine-Ruhr 7.2 51.3 1 9 rM,Saxony 13.2 51 4 7 rM,Brandenburg 13.4 52.4 0 8 rl,Lower-Saxony 9.5 52.9 0 6 rc
United_Kingdom_+_Ireland|Scotland -4.3 57 8 3 lrcM,Northern-England -1.9 54.2 4 6 rc,Wales -3.7 52.3 6 3 cM,Southern-England -.9 51.4 1 9 rc,Ireland -8 53.2 2 4 rlc
Benelux|Netherlands 5.4 52.2 0 9 rc,Belgium-Luxembourg 4.8 50.6 2 8 rM
Denmark|Jutland 9.5 56 0 6 c
Norway|Fjordland 6.5 61.5 9 2 c,Eastern-Norway 10.2 60.4 6 5 rl,Arctic-Norway 17 68.8 8 1 c
Sweden|Gotaland 14 57.5 2 6 lc,Svealand 16 59.9 1 6 l,Norrland 18.5 65.5 5 1 rM
Finland|Southern-Finland 25 61 0 5 l,Lapland 26 67.5 3 1 rl
Baltics|Estonia 25.5 58.7 0 3 lc,Latvia 25 56.9 0 4 rc,Lithuania 23.9 55.3 0 5 r
Poland|Pomerania 17 54.1 1 4 lc,Mazovia 21 52.2 0 6 r,Silesia 17.2 50.8 3 8 rM,Lesser-Poland 20.5 49.9 6 6 r
Czechia_+_Slovakia|Bohemia 14.6 49.9 3 7 rM,Slovakia 19 48.8 7 4 r
Austria_+_Switzerland|Swiss-Plateau 8 47 6 8 l,Tyrol 11.5 47.1 9 3 r,Vienna-Basin 16.3 48.2 1 8 r
Hungary|West-Hungary 17.5 47.2 2 5 l,East-Hungary 20.8 47.4 0 4 rT
Bosnia_+_Croatia_+_Slovenia|Slovenia 14.7 46.1 7 5 r,Dalmatia 16.9 43.9 7 3 cM,Slavonia 18 45.3 0 4 rT,Bosnia 17.8 44.1 8 3 rM
Serbia_+_Montenegro_+_Albania_+_N.Macedonia|Serbia 20.8 44 3 5 r,Montenegro-Albania 19.8 42.3 8 3 lc,North-Macedonia 21.6 41.6 6 3 lM
Greece|Greek-Macedonia 22.8 40.6 5 4 c,Peloponnese 22.2 37.6 6 3 cM
Bulgaria|Bulgaria 25.2 42.7 6 4 rM
Romania_+_Moldova|Transylvania 24.5 46 7 4 rM,Wallachia 25.5 44.5 1 5 r,Moldavia 27.2 47 2 3 rT
Ukraine|West-Ukraine 24 49.5 6 4 r,Central-Ukraine 31 50 0 5 r,East-Ukraine 37 48.5 1 7 rM,South-Ukraine 33.5 47 0 4 cT
Belarus|Belarus 28 53.5 0 4 rl
Russia_(Europe)|North-West-Russia 32 60.5 1 4 lrc,Central-Russia 38 55.5 1 8 r,South-Russia 41 47.5 0 5 rT`;

// land outlines (lon lat pairs): Europe, Great Britain, Ireland, Sicily, Sardinia
const LAND=[
'-5.6 36 -6.3 36.8 -9 37 -9.5 38.7 -8.8 41.5 -9.3 43 -8 43.8 -4 43.5 -1.8 43.4 -1.2 45.5 -1.2 46.3 -2.5 47.3 -4.7 48 -4.5 48.7 -2 48.7 -1.6 49.7 .2 49.4 1.5 50.5 2.5 51.1 4 51.9 4.8 53 7 53.5 8.6 54 8.4 55.5 8.2 56.8 9.5 57.5 10.6 57.7 10.6 56.5 9.9 55.3 10.9 54.3 13 54.4 14.3 53.9 17 54.6 18.7 54.6 19.5 54.4 21 55.2 21 56.8 22 57.6 23 57.2 24.2 57.3 24.5 58.2 23.5 58.8 24.8 59.6 28 59.5 30 59.9 30 60.2 27.5 60.5 23.5 59.9 21.5 60.5 21.5 61.5 21.4 63 23 64 25.4 65.1 24.3 65.8 22 65.7 21 64.5 19 63.2 17.5 62.5 17.2 61 18.8 60 18.5 59.2 17 58.7 16.5 57.3 16.2 56.2 14.5 55.4 12.8 55.4 12.5 56.5 11.8 57.7 11.2 59 10.5 59.2 9 58.6 7 58 5.6 58.8 5 60.5 5.5 62 7.5 63 10.5 64.5 12.5 66 14.5 67.8 16.5 69 19 70 23.5 71 28 71.1 31 70.3 46 70 46 47.5 38 47 35 46.2 33.5 46 30.7 46.5 29.7 45.2 28.7 44 28 42.7 27.8 42 29 41.2 26.5 40.4 26 40.8 24 40.7 23 40.2 22.8 39 24 38 23.1 36.4 21.7 36.8 21.2 37.9 21.1 39 19.8 39.9 19.4 41.5 19.2 42.2 17.5 43 15.5 44.3 14.3 45.2 13.6 45.5 12.3 45.3 12.5 44.2 13.6 43.6 14.5 42.3 16.1 41.9 16.8 41.1 18.5 40.1 17 39.8 16.6 39 16 37.9 15.7 38.1 16.1 38.7 15.7 40 14.8 40.6 14 40.9 13 41.3 12 41.9 10.5 42.8 10.2 43.9 8.8 44.4 7.5 43.8 6.5 43.1 4.8 43.4 3.2 43.1 3.2 42.4 3.1 41.9 .9 41 .1 40 -.3 39.4 .2 38.7 -.7 37.7 -2 36.8 -4.5 36.7',
'-5.7 50.1 -3 50.6 1.4 51.2 1.7 52.7 .3 53.5 -.2 54.5 -1.5 55.5 -2 56 -2 57.5 -3.5 57.7 -4.2 58.6 -5.2 58.5 -6.2 57.5 -5.7 56.3 -5 55.5 -4.9 54.8 -3 54.8 -3.1 53.4 -4.5 53.2 -5.2 51.9 -3 51.4 -4.5 51 -5.7 50.1',
'-9.8 51.6 -6.3 52.2 -6 54 -5.7 54.7 -7.3 55.3 -8.7 54.3 -10.2 53.6',
'12.4 37.9 15.6 38.2 15.1 36.7 13 37.2',
'8.2 40.9 9.7 41.1 9.6 39.1 8.4 39'
].map(s=>{const a=s.split(' ').map(Number),p=[];for(let i=0;i<a.length;i+=2)p.push([a[i],a[i+1]]);return p});

export const GROUPS=[],REGIONS=[];
RAW.split('\n').forEach((l,gi)=>{const [g,rs]=l.split('|');GROUPS.push(g.replace(/_/g,' '));
 rs.split(',').forEach(s=>{const a=s.split(' ');REGIONS.push({id:a[0],n:a[0].replace(/-/g,' '),g:gi,lon:+a[1],lat:+a[2],m:+a[3],v:+a[4],f:a[5]||''})})});

export const W=216,B=3,LON0=-11,LON1=46,LAT0=34.5,LAT1=71.5;
export const proj=r=>[(r.lon-LON0)/(LON1-LON0)*W*B,(LAT1-r.lat)/(LAT1-LAT0)*W*B];
const inPoly=(x,y,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const pl=(lon,lat)=>LAND.findIndex(p=>inPoly(lon,lat,p));
REGIONS.forEach(r=>r.p=Math.max(0,pl(r.lon,r.lat)));

// Europe divided into regions: every land cell belongs to the nearest region seed on the same landmass
export const EU=(()=>{
 const cell=new Int16Array(W*W).fill(-1),adj=REGIONS.map(()=>new Set()),k=.62;
 for(let j=0;j<W;j++)for(let i=0;i<W;i++){
  const lon=LON0+(i+.5)/W*(LON1-LON0),lat=LAT1-(j+.5)/W*(LAT1-LAT0),p=pl(lon,lat);if(p<0)continue;
  let b=-1,bd=1e9;REGIONS.forEach((r,n)=>{if(r.p!==p)return;const d=((lon-r.lon)*k)**2+(lat-r.lat)**2;if(d<bd){bd=d;b=n}});cell[j*W+i]=b}
 for(let j=0;j<W-1;j++)for(let i=0;i<W-1;i++){const a=cell[j*W+i];if(a<0)continue;
  for(const b of[cell[j*W+i+1],cell[(j+1)*W+i]])if(b>=0&&b!==a){adj[a].add(b);adj[b].add(a)}}
 // islands connect across the sea to the nearest region of another landmass
 REGIONS.forEach((a,i)=>{if(!a.p)return;let b=-1,bd=1e9;
  REGIONS.forEach((c,j)=>{if(c.p!==a.p){const d=((a.lon-c.lon)*k)**2+(a.lat-c.lat)**2;if(d<bd){bd=d;b=j}}});
  if(b>=0){adj[i].add(b);adj[b].add(i)}});
 return {cell,adj}})();
