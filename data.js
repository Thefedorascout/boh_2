// x,y: position on the Europe map (0-1) | m mountains, v villages (0-1) | r river, l lake, c coast | s special: 'mines' | 'storms'
export const GROUPS=[
{n:'Italy',r:[
 {id:'lom',n:'Lombardy',x:.48,y:.52,m:.5,v:.9,r:1,l:1,c:0,s:'storms'},
 {id:'tos',n:'Tuscany',x:.5,y:.6,m:.3,v:.6,r:1,l:0,c:1,s:'mines'},
 {id:'cal',n:'Calabria',x:.56,y:.74,m:.8,v:.3,r:0,l:0,c:1,s:'mines'}]},
{n:'Balkans (Bosnia + Croatia)',r:[
 {id:'dal',n:'Dalmatia',x:.62,y:.64,m:.7,v:.3,r:0,l:0,c:1,s:'mines'},
 {id:'sla',n:'Slavonia',x:.66,y:.52,m:.1,v:.5,r:1,l:0,c:0,s:'storms'}]},
{n:'France',r:[
 {id:'bre',n:'Brittany',x:.28,y:.42,m:.1,v:.6,r:1,l:0,c:1,s:null},
 {id:'alp',n:'French Alps',x:.4,y:.56,m:1,v:.2,r:1,l:1,c:0,s:'mines'}]},
{n:'Iberia',r:[
 {id:'and',n:'Andalusia',x:.2,y:.8,m:.4,v:.5,r:1,l:0,c:1,s:'storms'},
 {id:'cas',n:'Castile',x:.2,y:.64,m:.2,v:.3,r:1,l:0,c:0,s:null}]},
{n:'Germany',r:[
 {id:'bav',n:'Bavaria',x:.5,y:.42,m:.5,v:.7,r:1,l:1,c:0,s:null},
 {id:'rhr',n:'Ruhr',x:.4,y:.32,m:0,v:1,r:1,l:0,c:0,s:'mines'}]},
{n:'Nordics',r:[
 {id:'lap',n:'Lapland',x:.62,y:.08,m:.4,v:.1,r:1,l:1,c:0,s:null},
 {id:'nor',n:'Norwegian Fjords',x:.45,y:.14,m:1,v:.2,r:0,l:0,c:1,s:null}]},
{n:'Poland + Czechia',r:[
 {id:'sil',n:'Silesia',x:.62,y:.38,m:.3,v:.7,r:1,l:0,c:0,s:'mines'},
 {id:'maz',n:'Masovia',x:.72,y:.3,m:0,v:.5,r:1,l:1,c:0,s:'storms'}]},
{n:'British Isles',r:[
 {id:'sco',n:'Scottish Highlands',x:.28,y:.2,m:.9,v:.1,r:0,l:1,c:1,s:null}]}
];
export const REGIONS=GROUPS.flatMap(g=>g.r.map(r=>({...r,g:g.n})));
export const byId=id=>REGIONS.find(r=>r.id===id);
