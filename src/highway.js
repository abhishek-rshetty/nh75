// Hand-painted highway detours. Local +Z faces approaching traffic.
const sightings=[]
const pole=mat(0x4d5b5c),taxi=mat(0xf3ac19),mint=mat(0x067665)
function roadGag(d,offset,title,caption){
 const g=new T.Group()
 scene.add(g);align(g,d,offset);g.userData.d=d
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

// A whole house move on a single metered auto.
function rickshaw(g){
 for(const [x,z] of [[-.67,.83],[.67,.83],[0,-1.04]]){
   discX(g,tire,x,.29,z,.29,.18,18)
   discX(g,alloy,x,.29,z,.157,.197,16)
 }
 bevel(g,mint,0,.73,0,1.55,.76,2.74,.105)
 bevel(g,taxi,0,1.932,0,1.66,.354,2.84,.169)
 for(const k of [-1,1]){
   box(g,seal,k*.719,1.43,-1.23,.07,.92,.078)
   box(g,taxi,k*.72,1.45,1.23,.097,.86,.101)
   box(g,red,k*.616,.67,1.383,.159,.21,.044)
 }
 box(g,glass,0,1.391,-1.23,1.43,.728,.047)
 box(g,seal,0,1.408,1.244,1.45,.76,.048)
 box(g,graphite,0,.407,1.364,1.61,.095,.141)
 lettering(g,'KA 05 A 007',.606,1.402,.643,.136,'#ffc727','#19180c')
}
{
 const g=roadGag(256,-leftWidth(256)-.98,'One small bag','Dad said pack light. Mum packed the house.')
 g.rotation.y+=.34
 rickshaw(g)
 for(let i=0;i<5;i++){
   const y=2.312+i*.417
   const bag=new T.Group();g.add(bag);bag.position.y=y;bag.rotation.y=.31*sin(i*4);bag.rotation.z=.032*i
   bevel(bag,[enamel,ivory,mint,taxi,safety][i],0,0,0,1.91-i*.09,.406,1.342,.112)
   for(const k of [-1,1])box(bag,seal,k*.504,0,0,.073,.419,1.373)
   box(bag,graphite,0,.014,.69,.397,.074,.075)
 }
 for(const k of [-1,1])rod(g,ivory,new V(k*.7,1.873,.92),new V(-k*.6,4.221,.82),.034)
 lettering(g,'JUST ONE BAG',1.423,1.287,1.432,.397,'#191b22','#ffd641')
 consolidate(g);contactPatch(g,1.76,3.7)
}

{
 const g=roadGag(496,0,'Peak Bengaluru','Walking time just overtook us.')
 overhead(g,13.8,3.45,(c,w,h)=>{
   c.fillStyle='#075442';c.fillRect(0,0,w,h)
   c.strokeStyle='#fffae9';c.lineWidth=6;c.strokeRect(9,9,w-18,h-18)
   typeLine(c,'SILK BOARD',351,80,98,'#fffbe8',615)
   typeLine(c,'2 KM',835,80,90,'#fffbe8',295)
   c.fillStyle='#151c1f';c.fillRect(17,147,w-34,92)
   typeLine(c,'ETA    2 HRS  45 MIN',512,196,76,'#ffaf28',930,'bold')
 })
}
