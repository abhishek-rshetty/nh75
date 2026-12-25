// Roadside features share the track's local coordinate system.
function roadside(start,p){
 const lines=batch(p,vertMat)
 for(let s=start;s<start+60;s+=30){
  const x=-leftWidth(s)-4.2, X=-leftWidth(s+30)-4.2
  if(!isCrossing(s)&&(s<1480||s>2630)){
   function cross(y,w,col){lines.q(pos(s,x-w,y),pos(s,x+w,y),pos(s,x+w,y+.16),pos(s,x-w,y+.16),col)}
   lines.q(pos(s,x-.14),pos(s,x+.14),pos(s,x+.095,8.4),pos(s,x-.095,8.4),0x55504b)
   cross(7.93,1.37,0x423832);cross(6.91,.73,0x3b3834)
   for(let offset of [-1.14,0,1.14]){
    const point=(i,h)=>pos(s+5*i,mix(x,X,i/6)+offset,8.19-.76*sin(pi*i/6)+h)
    for(let j=0;j<6;j++)lines.q(point(j,0),point(j,.034),point(j+1,.034),point(j+1,0),0x282625)
   }
  }
  if(s>=0&&s%150===0){
   const marker=leftWidth(s)+.99
   let tex=texture(128,180,g=>{
    g.fillStyle='#fffbea';g.fillRect(0,0,128,180);g.fillStyle='#f2b529';g.fillRect(0,0,128,64)
    g.textAlign='center';g.fillStyle='#18252a';g.font='bold 31px Arial';g.fillText('NH 75',64,45);g.font='bold 53px Arial';g.fillText(15+s/10,64,128)
    g.fillRect(0,160,128,20)})
   let o=mesh(p,new T.PlaneGeometry(.77,1.14),flat(0xffffff,{map:tex}));o.position.copy(pos(s,-marker,.61));o.rotation.y=-heading(s)
  }
 }
 lines.end()
 for(let z of [108,418,651,1018,1345,1572,1884,2690,2890]){
  if(z<start||z>=start+60||isCrossing(z))continue
  let g=new T.Group;p.add(g);g.position.copy(pos(z,-leftWidth(z)-6.7,.24));g.rotation.y=-heading(z)+.24
  const roof=mat(z%2?0x9f402c:0x276363),cream=mat(0xe8c994),wood=mat(0x6c4331)
  box(g,cream,0,1.47,0,6.5,3,3.7)
  box(g,wood,0,1.37,1.88,5.8,2.7,.15)
  box(g,black,0,1.74,1.975,5.3,1.65,.08)
  box(g,roof,0,3.28,.56,7.56,.24,6.2).rotation.x=.085
  box(g,cream,0,1,2.13,5.88,.17,.82)
  for(let x of [-3,3])box(g,wood,x,1.57,3.16,.14,3.12,.14)
  let sign=texture(512,88,c=>{c.fillStyle='#902f23';c.fillRect(0,0,512,88);c.fillStyle='#ffedbb';c.font='bold 47px Arial';c.textAlign='center';c.fillText(z%2?'MALNAD COFFEE':'UDUPI  •  TIFFIN',256,62)})
  mesh(g,new T.PlaneGeometry(6.8,1.16),flat(0xffffff,{map:sign})).position.set(0,3.53,3.7)
  for(let j=-2;j<=2;j++)box(g,led,j*1.09,2.61,2.62,.45,.077,.07)
  g.traverse(o=>{if(o.isMesh)o.castShadow=true})
 }
}
if(ghat)for(const {start,p} of chunks)roadside(start,p)

// Build low-cost roadside detail per chunk so the existing distance culling applies.
const markerCone=new T.CylinderGeometry(.037,.278,.86,10)
const collar=new T.CylinderGeometry(.12,.165,.15,10)
const orangeCone=mat(0xf65710)
if(ghat)for(const {start,p} of chunks){
 const verge=batch(p,vertMat),thicket=trees.slice(0,4).map(m=>batch(p,m))
 for(let d=start;d<start+60;d+=2){
   // Mixed shrubs and scattered yellow blooms in the median.
   if(median(d)>.55){
     const u=(rnd(d+23)-.5)*.29
     if(d%6===0||rnd(d+207)>.56){
       const h=.61+.66*rnd(d+112),b=thicket[Math.floor(4*rnd(d-4))]
       for(const k of [-1,1]){
         b.q(pos(d-.43*k,u-.58,.166),pos(d+.43*k,u+.58,.166),pos(d+.43*k,u+.58,h),pos(d-.43*k,u-.58,h),0x9caa74)
       }
       if(d%6===0)for(let i=0;i<6;i++){
         const a=u+rnd(d+i)*.71-.35,y=h*(.55+.39*rnd(i+d+17))
         verge.q(pos(d-.27,a-.036,y),pos(d-.27,a,y-.031),pos(d-.27,a+.03,y),pos(d-.27,a,y+.03),i%2?0xffc81b:0xffe164)
       }
     }
     if(d%10===0)verge.q(pos(d,-.681,.06),pos(d+.19,-.681,.06),pos(d+.19,-.681,.166),pos(d,-.681,.166),0xffbd25)
   }
   const work=d>=800&&d<1500
   for(const side of [-1,1]){
     const w=side<0?leftWidth(d):half(d)
     if(d%8===0){
       for(const x of [side*.15,side*(w-.55)]){
         const a=pos(d,x-.079,.026),b=pos(d,x+.079,.026)
         verge.q(a,b,pos(d+.145,x+.079,.062),pos(d+.145,x-.079,.062),x<0?0xffce72:0xfff2c1)
       }
     }
     if(work&&d%12===0){
       const cone=new T.Group()
       p.add(cone);align(cone,d,side*(w+1.06))
       box(cone,black,0,.044,0,.64,.09,.64)
       mesh(cone,markerCone,orangeCone).position.y=.502
       mesh(cone,collar,led).position.y=.66
       cone.traverse(o=>{if(o.isMesh)o.castShadow=true})
     }
     if(clearVerge(d,side)||isCrossing(d))continue
     if(dryCountry(d)&&rnd(d+side*21)<.86)continue
     if(median(d)>.22&&d%6!==0)continue
     if(d>1848&&d<2000||d>1850&&d<2620&&side<0)continue
     // Irregular overlapping understory and taller silhouettes beyond the first row.
     const seed=rnd(d*side+13),h=4+seed*8
     if(d%4===0){
       const x=side*(w+15+seed*9)
       thicket[Math.floor(rnd(d+5)*4)].q(pos(d,x-7,-1),pos(d,x+7,-1),pos(d+2,x+7,h),pos(d+2,x-7,h),0x938f71)
     }
     if(work||d>=1980&&d<=2520)continue
     const x=side*(w+1.7+seed*2.9)
     const height=1.1+2.4*rnd(d+8)
     thicket[Math.floor(seed*4)].q(pos(d,x-1.45,-.5),pos(d+.7,x+1.45,-.5),pos(d+.7,x+1.45,height),pos(d,x-1.45,height),seed>.5?0xb9a963:0x888658)
     for(let i=0;i<12;i++){
       const z=d+i/6,u=side*(w+.48+1.65*rnd(z*side)),k=rnd(z+2)
       const top=pos(z+.072,u+k*.21,.12+k*.29)
       verge.q(pos(z,u-.016,-.04),pos(z,u+.016,-.04),top,top, k>.58?0x9b8d4d:0x5a612f)
     }
   }
   if(work&&d%32===0){
     // Bearing pads, unfinished rebar and a pier reference plate.
     for(const x of [7.5,9.2,10.9,12.6]){
       const pad=box(p,black,0,0,0,1.17,.29,1.82)
       align(pad,d,x);pad.position.y+=6.98
       for(const side of [-1,1]){
         const rod=box(p,steel,0,0,0,.051,1.32,.051)
         align(rod,d,x+side*.36);rod.position.y+=7.47
       }
     }
     const plate=box(p,amber,0,0,0,1.4,.4,.09)
     align(plate,d-1.06,10);plate.position.y+=3.58
   }
 }
 verge.end();thicket.forEach(b=>b.end())
}
