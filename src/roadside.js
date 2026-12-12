// Roadside features share the track's local coordinate system.
function roadside(start,p){
 const lines=batch(p,vertMat)
 for(let s=start;s<start+60;s+=30){
  const x=-leftWidth(s)-4.2, X=-leftWidth(s+30)-4.2
  if(s<1480||s>2630){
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
  if(z<start||z>=start+60)continue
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
for(const {start,p} of chunks)roadside(start,p)
