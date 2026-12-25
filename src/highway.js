// Hand-painted highway detours. Local +Z faces approaching traffic.
const sightings=[]
const pole=mat(0x4d5b5c),taxi=mat(0xf3ac19),mint=mat(0x067665)
function roadGag(d,offset,title,caption){
 const g=new T.Group()
 scene.add(g);align(g,d,offset)
 sightings.push({d,g,title,caption,offset})
 return g
}
function showHighway(d){
 for(const item of sightings)item.g.visible=item.d>d-60&&item.d<d+210
}
function printPanel(p,x,y,z,w,h,draw){
 const map=texture(1024,Math.round(1024*h/w),(g,W,H)=>{
   g.textAlign='center';g.textBaseline='middle';draw(g,W,H)
 })
 map.anisotropy=4
 const q=mesh(p,new T.PlaneGeometry(w,h),flat(0xffffff,{map}))
 q.position.set(x,y,z)
 return q
}
function typeLine(g,txt,x,y,px,ink,width=980,face='900'){
 g.font=face+' '+px+'px Arial';g.fillStyle=ink;g.fillText(txt,x,y,width)
}
function overhead(p,w,h,draw){
 const y=4.95+h/2
 for(const k of [-1,1]){
   const X=k*(half(p.userData.d)+.32)
   box(p,pole,X,y*.5,0,.245,y,.34)
   box(p,ivory,X,.64,0,.48,1.3,.52)
   rod(p,pole,new V(X,y-1.91,0),new V(X-k*1.9,y-.04,0),.15)
 }
 box(p,pole,0,y,0,half(p.userData.d)*2+1,.29,.34)
 box(p,black,0,y,.17,w+.1,h+.1,.19)
 printPanel(p,0,y,.279,w,h,draw)
 for(const k of [-1,1])box(p,led,k*w*.39,y+h/2+.066,.35,.94,.062,.22)
}
{
 const g=roadGag(67,0,'17 missed calls','I fear no speed camera. I fear Amma.')
 g.userData.d=67
 overhead(g,13,3.65,(c,w,h)=>{
   c.fillStyle='#092f32';c.fillRect(0,0,w,h)
   c.strokeStyle='#fee6a7';c.lineWidth=5;c.strokeRect(9,9,w-18,h-18)
   c.fillStyle='#f55334';c.beginPath();c.arc(153,144,101,0,pi*2);c.fill()
   c.save();c.translate(153,145);c.rotate(-.57)
   c.strokeStyle='#fffcdf';c.lineCap='round';c.lineWidth=28
   c.beginPath();c.arc(0,-15,56,.25,pi-.25);c.stroke()
   c.lineWidth=35
   for(const x of [-54,54]){c.beginPath();c.moveTo(x,-9);c.lineTo(x*.74,-9);c.stroke()}
   c.restore()
   typeLine(c,'AMMA',619,91,132,'#fff5d8',654)
   typeLine(c,'17 MISSED CALLS',620,210,78,'#ffbe43',687)
 })
}
