// Hand-painted highway detours. Local +Z faces approaching traffic.
// The NH75 run keeps local roadside scenes and leaves the gantries for directions.
const fullGags=!ghat
const sightings=[]
const pole=mat(0x4d5b5c),taxi=mat(0xf3ac19),mint=mat(0x067665)
function roadGag(d,offset,title,caption){
 const g=new T.Group()
 scene.add(g);align(g,d,offset);g.userData.d=d
 sightings.push({d,g,title,caption,offset})
 return g
}
function showHighway(d){
 for(const item of sightings){
   item.g.visible=item.d>d-60&&item.d<d+210
   if(item.g.visible&&item.g.userData.swing)item.g.userData.swing.rotation.z=.19*sin(elapsed*2.7)
 }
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
if(fullGags){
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
 const bags=fullGags?5:3
 for(let i=0;i<bags;i++){
   const y=2.312+i*.417
   const bag=new T.Group();g.add(bag);bag.position.y=y;bag.rotation.y=.31*sin(i*4);bag.rotation.z=.032*i
   bevel(bag,[enamel,ivory,mint,taxi,safety][i],0,0,0,1.91-i*.09,.406,1.342,.112)
   for(const k of [-1,1])box(bag,seal,k*.504,0,0,.073,.419,1.373)
   box(bag,graphite,0,.014,.69,.397,.074,.075)
 }
 for(const k of [-1,1])rod(g,ivory,new V(k*.7,1.873,.92),new V(-k*.6,2.136+bags*.417,.82),.034)
 lettering(g,'JUST ONE BAG',1.423,1.287,1.432,.397,'#191b22','#ffd641')
 consolidate(g);contactPatch(g,1.76,3.7)
}

if(fullGags){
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

function kiosk(g,sign,sub,color){
 box(g,graphite,0,1.24,0,4.65,2.53,2.4)
 box(g,seal,0,1.66,1.224,4.4,1.412,.095)
 box(g,color,0,.488,1.285,4.556,.979,.36)
 box(g,alloy,0,1.026,1.443,4.81,.117,.59)
 box(g,color,0,2.738,.32,5.22,.153,3.5)
 for(let i=0;i<12;i++)box(g,i%2?ivory:color,(i-5.5)*.43,2.525,2.023,.43,.346,.09)
 for(const k of [-1,1])box(g,ivory,k*2.26,1.337,1.632,.104,2.68,.104)
 lettering(g,sign,3.143,1.757,5.139,.872,'#8e2513','#fff1ab')
 lettering(g,sub,.594,1.49,4.168,.598,'#072e31','#fff7d5')
}
{
 const g=roadGag(741,-leftWidth(741)-2.31,'Cutting chai',fullGags?'Small cup. Just three litres.':'One more for the road.')
 g.rotation.y+=.46
 kiosk(g,fullGags?'SMALL CHAI ONLY':'MALNAD CHAI',fullGags?'CUTTING CHAI':'HALF TEA  •  FULL GOSSIP',enamel)
 const roofSign=new T.Group()
 g.add(roofSign)
 if(!fullGags){
   roofSign.scale.setScalar(.49)
   roofSign.position.y=3.49*(1-.49)
 }
 const cup=mesh(roofSign,new T.CylinderGeometry(1.21,.823,1.752,32),ivory)
 cup.position.y=4.357
 mesh(roofSign,new T.CylinderGeometry(1.126,1.126,.04,32),mat(0x853312)).position.y=5.239
 const handle=mesh(roofSign,new T.TorusGeometry(.54,.113,8,24),ivory)
 handle.position.set(1.19,4.421,0)
 for(let i=0;i<3;i++)piping(roofSign,flat(0xfff9dd,{transparent:true,opacity:.56}),.052,
   Array.from({length:9},(_,j)=>[(i-1)*.45+.134*sin(j*.87),5.38+j*.16,0]))
 for(let i=0;i<7;i++)mesh(g,new T.CylinderGeometry(.095,.075,.232,8),alloy).position.set(i*.25-1.5,1.18,1.493)
 consolidate(g)
}

if(fullGags){
 const g=roadGag(975,half(975)+1.86,'Moon mission','No need to go to the moon. We have craters at home.')
 g.rotation.y-=.32
 for(const k of [-1,1])box(g,pole,k*1.842,1.813,0,.116,3.63,.123)
 printPanel(g,0,3.313,.119,5.763,2.32,(c,w,h)=>{
   c.fillStyle='#ffc633';c.fillRect(0,0,w,h)
   c.lineWidth=13;c.strokeStyle='#13151a';c.strokeRect(14,14,w-28,h-28)
   typeLine(c,'MOON ROVER',512,121,118,'#1a1b22',938)
   typeLine(c,'TEST TRACK',512,270,133,'#1a1b22',939)
   for(let i=0;i<10;i++)c.fillRect(45+i*97,354,61,21)
 })
 const foil=std(0xdc941a,{metalness:.48,roughness:.31})
 box(g,foil,0,.824,1,1.91,.784,1.56)
 for(const side of [-1,1])for(const z of [.3,1,1.7]){
   discX(g,tire,side*1.04,.324,z,.323,.225,12)
   discX(g,alloy,side*1.04,.324,z,.214,.247,12)
 }
 box(g,alloy,0,1.486,1,.105,.941,.105)
 box(g,ivory,0,1.971,1,.766,.319,.39)
 for(const k of [-1,1])box(g,black,.203*k,1.982,1.226,.203,.183,.126)
 for(let i=0;i<3;i++)box(g,[safety,ivory,mint][i],.669,1.852-i*.121,1,.531,.12,.069)
 consolidate(g)
 for(let i=0;i<4;i++){
   const d=951+i*6.3
   const patch=mesh(g,new T.CircleGeometry(1,18),mat(0x242328))
   patch.position.copy(g.worldToLocal(pos(d,half(d)-1.3-rnd(i)*2.45,.047)))
   patch.rotation.x=-pi/2;patch.scale.set(.62,.372,1)
 }
}

if(fullGags){
 const g=roadGag(1224,0,'Nazar protection','Firewall installed by the local tyre shop.')
 overhead(g,12.5,3.32,(c,w,h)=>{
   c.fillStyle='#1f2354';c.fillRect(0,0,w,h)
   c.strokeStyle='#fecc43';c.lineWidth=6;c.strokeRect(10,10,w-20,h-20)
   typeLine(c,'ANTI-NAZAR',607,91,108,'#ffde69',744)
   typeLine(c,'FIREWALL   ₹10',607,197,81,'#fff6e5',743)
 })
 const charm=new T.Group();g.add(charm);charm.position.set(-4.57,7.98,.642)
 const lime=mat(0xffdf19),chilli=mat(0x6cb928)
 box(charm,ivory,0,-1.37,0,.033,3,.033)
 for(let j=0;j<7;j++){
   const k=j%2?1:-1,y=-.127-j*.275
   const pepper=mesh(charm,new T.ConeGeometry(.18,1.099,12),chilli)
   pepper.rotation.z=k*1.33;pepper.position.set(k*.21,y,0)
 }
 mesh(charm,new T.SphereGeometry(.487,20,12),lime).position.y=-2.51
 consolidate(charm)
 g.userData.swing=charm
}

const repairAt=1650
{
 const g=roadGag(repairAt,-leftWidth(repairAt)-2.47,'Jugaad Motors','Authorised service centre for all bad decisions.')
 g.rotation.y+=.46
 kiosk(g,'JUGAAD MOTORS',fullGags?'DENT • PAINT • REGRET':'DENTING  •  PAINTING',mint)
 const tyre=mesh(g,new T.TorusGeometry(1.18,.342,10,36),rubberTyre)
 tyre.position.set(0,4.919,.623)
 mesh(g,new T.TorusGeometry(.821,.043,7,32),alloy).position.set(0,4.919,.868)
 box(g,mint,0,4.919,.66,1.19,1.19,.145)
 for(const j of [0,1])box(g,led,0,4.919,.89,j?.22:.942,j?.942:.22,.066)
 for(let i=0;i<4;i++){
   const ring=mesh(g,new T.TorusGeometry(.438,.153,7,20),rubberTyre)
   ring.rotation.x=pi/2;ring.position.set(1.56,.172+i*.307,2.145)
 }
 consolidate(g)
 const strip=new T.Group();scene.add(strip);align(strip,repairAt,-half(repairAt)*.56)
 const arrow=printPanel(strip,0,.06,0,3.38,5.5,(c,w,h)=>{
   c.fillStyle='#00765f';c.fillRect(0,0,w,h)
   c.fillStyle='#ffffff';c.fillRect(420,260,184,636);c.fillRect(194,478,636,184)
   typeLine(c,'REPAIR',512,1222,203,'#ffffff',965)
 })
 arrow.rotation.x=-pi/2
}

{
 const g=roadGag(1803,half(1803)+2.17,'Wedding convoy','The baraat has right of way. Apparently.')
 g.rotation.y-=.38
 const wedding=compactVehicle(1,0xfff3d9,'DULHA').car
 g.add(wedding)
 const pink=flat(0xff4c86),gold=flat(0xffac19)
 for(const side of [-1,1]){
   for(let i=0;i<18;i++){
     const f=i/17
     const marigold=mesh(g,new T.SphereGeometry(.071,7,6),i%3?gold:pink)
     marigold.position.set(side*(.11+.672*f),1.524-.578*f-.155*sin(pi*f),.39+1.652*f)
   }
   box(g,alloy,side*.842,2.134,-2.36,.067,4.304,.067)
 }
 lettering(g,'JUST MARRIED',.814,2.115,1.35,.238,'#ad1244','#fff9d8')
 lettering(g,'BARAAT  →',3.679,-2.31,4.73,.936,'#901537','#ffe883').rotation.y=0
 if(fullGags)lettering(g,'0 KM/H  •  FULL VOLUME',2.848,-2.311,4.703,.738,'#2e0a31','#ffe8c9').rotation.y=0
 for(let i=0;i<19;i++)mesh(g,new T.SphereGeometry(.092,8,5),[gold,pink,led][i%3]).position.set((i-9)*.259,4.265,-2.2)
 consolidate(g)
}

{
 const g=roadGag(2724,-leftWidth(2724)-1.83,'VVIP parking','The only VIP nobody honks at.')
 g.rotation.y+=.55
 const size=fullGags?1:.84
 g.position.y+=.84*size
 g.scale.setScalar(size)
 box(g,graphite,0,-.17,0,3.62,1.457,2.55)
 lettering(g,'VVIP PARKING',.306,1.307,3.529,.516,'#8e191a','#ffe292')
 const spot=mat(0x3b2b23),hide=mat(0xfff0ce),nose=mat(0xe59879)
 function oval(m,x,y,z,w,h,d){
   const a=mesh(g,new T.SphereGeometry(1,16,10),m)
   a.position.set(x,y,z);a.scale.set(w,h,d);return a
 }
 oval(hide,0,1.826,0,1.275,.693,.595)
 oval(spot,-.58,1.973,.385,.44,.454,.223)
 oval(spot,.532,2.199,.16,.382,.307,.369)
 for(const k of [-1,1])for(const z of [-.314,.314]){
   oval(hide,k*.78,1.182,z,.174,.66,.153)
   oval(spot,k*.78,.684,z,.167,.162,.178)
 }
 oval(hide,.937,2.116,.23,.451,.623,.434)
 oval(hide,1.107,2.412,.52,.468,.539,.414)
 oval(nose,1.111,2.205,.86,.391,.215,.205)
 for(const k of [-1,1]){
   oval(spot,1.111+.138*k,2.226,1.05,.048,.038,.022)
   oval(black,1.108+.232*k,2.525,.88,.062,.07,.038)
   oval(spot,1.106+.493*k,2.636,.487,.23,.108,.129).rotation.z=.38*k
   piping(g,ivory,.065,[[1.107+.26*k,2.743,.51],[1.106+.399*k,2.967,.506],[1.106+.383*k,3.133,.51]],8)
 }
 piping(g,spot,.036,[[-1.156,1.977,0],[-1.52,1.634,.17],[-1.43,1.021,.351]])
 oval(spot,-1.426,.982,.35,.099,.219,.132)
 for(let i=0;i<13;i++)oval(i%2?taxi:enamel,.688+i*.059,1.861+.43*(i/6-1)**2,.711,.096,.087,.085)
 consolidate(g)
}

if(fullGags){
 const g=roadGag(2922,0,'Last toll','Only my FASTag lives within its means.')
 overhead(g,12.5,3.23,(c,w,h)=>{
   c.fillStyle='#171923';c.fillRect(0,0,w,h)
   c.strokeStyle='#ffaa34';c.lineWidth=5;c.strokeRect(10,10,w-20,h-20)
   typeLine(c,'FASTag  BALANCE',512,76,81,'#fff0cf',922)
   typeLine(c,'₹ 0.75',512,190,120,'#ff5638',900)
 })
}
