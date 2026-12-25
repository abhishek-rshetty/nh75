function buildCar(){
 const p=new T.Group(),body=new T.Group(),wheels=[],brake=flat(0xff3621)
 p.add(body);scene.add(p);contactPatch(p,1.89,4.695)
 const tint=glass.clone()
 tint.color.setHex(0x0d1924);tint.roughness=.105;tint.metalness=.48
 const axles=coachwork(body,'ev',paint,tint,brake,'KA 01 EV 75')
 for(const side of [-1,1])for(const z of axles){
   wheels.push(wheel(p,side,.818,z,.37,'ev'))
   box(p,mat(0xbf3319),side*.91,.37,z+.15,.041,.183,.068)
 }
let lightMap=texture(256,64,g=>{g.scale(1,.25);let f=g.createRadialGradient(128,128,1,128,128,128);f.addColorStop(0,'#ff3c1cbf');f.addColorStop(.32,'#ff271b74');f.addColorStop(1,'#fa000000');g.fillStyle=f;g.fillRect(0,0,256,256)})
let halo=flat(0xffffff,{map:lightMap,transparent:true,blending:T.AdditiveBlending,depthWrite:false})
mesh(body,new T.PlaneGeometry(2.58,.285),halo).position.set(0,.98,2.397)


let puddle=texture(64,128,(g,w,h)=>{for(let j=0;j<h;j++){let a=g.createLinearGradient(0,0,64,0);a.addColorStop(0,'#ff1d0000');a.addColorStop(.5,'#ff1900db');a.addColorStop(1,'#ff100000');g.globalAlpha=(1-j/h)**1.5*(.27+Math.random()*.73);g.fillStyle=a;g.fillRect(0,j,w,1)}})
let tails=flat(0xffffff,{map:puddle,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
for(let side of [-1,1]){
let o=mesh(p,new T.PlaneGeometry(.59,1.84),tails);o.layers.set(1);o.position.set(side*.71,.088,3.1);o.rotation.x=-pi/2}
for(const sign of [-1,1]){
 const glow=mesh(body,new T.PlaneGeometry(.87,.44),halo)
 glow.position.set(.735*sign,.915,2.399)
}
consolidate(body)
return {p,body,wheels,brake,halo,tails,tint}}
const player=buildCar()
const aero=new T.Group()
player.body.add(aero)
for(const side of [-1,1]){
 box(aero,black,side*.62,1.34,2.045,.046,.5,.13).rotation.x=-.2
 box(aero,paint,side*1.011,1.61,2.03,.044,.19,.46)
}
box(aero,black,0,1.6,2.04,2,.065,.43).rotation.x=.14
box(aero,silver,0,1.65,2.25,1.98,.023,.022)
let wingOn=false
try{wingOn=localStorage.nh75Wing==='1'}catch{}
aero.visible=false
const finishes=[
 ['EMBER',0xce3817],['PEARL',0xe4ecef],['LAGOON',0x087b8b],
 ['GRAPHITE',0x353c49],['SAFFRON',0xf0a222]
]
let finishIndex=0
try{finishIndex=Number(localStorage.nh75Paint)||0}catch{}
function respray(){
 if(!finishes[finishIndex])finishIndex=0
 const [name,color]=finishes[finishIndex]
 paint.color.setHex(color);paint.roughness=.23;paint.metalness=.53
 $('paint').textContent='◈　'+name
 $('paint').style.borderColor='#'+paint.color.getHexString()
}
respray()
$('paint').onclick=()=>{
 finishIndex=(finishIndex+1)%finishes.length;respray();dirty=true
 try{localStorage.nh75Paint=finishIndex}catch{}
}
const types=[
 {len:7.6,w:2.35,speed:14,col:0xbe5123},
 {...carSpec.sedan,speed:20,col:0xeae7dc,style:'sedan',plate:'KA 05 DK 6812'},
 {len:10.8,w:2.5,speed:19,col:0xcd2424},
 {...carSpec.y,speed:25,col:0x2b538e,style:'y',plate:'KA 03 EL 7840'},
 {len:5.1,w:2.1,speed:9,col:0xff941e},
 {len:14.4,w:2.5,speed:10,col:0x167a87},
 {...carSpec.cross,speed:23,col:0xd08032,style:'cross',plate:'KA 19 MN 4308'}
]
function compactVehicle(i,col=types[i].col,plate=types[i].plate){
 const p=new T.Group(),{w,len,r,style}=types[i],body=new T.Group()
 const m=std(col,{metalness:.39,roughness:.237,envMapIntensity:1.08})
 const axles=coachwork(body,style,m,glass,red,plate)
 consolidate(body);p.add(body);contactPatch(p,w,len)
 for(const side of [-1,1])for(const z of axles)wheel(p,side,w/2-r*.33,z,r,style)
 return {car:p,body:m}
}
const templates=[]
function trafficModel(i){
 if(!templates[i])templates[i]=types[i].style?compactVehicle(i).car:commercial(i)
 const p=templates[i].clone()
 scene.add(p);p.visible=false;return p
}
function rollWheels(p,d){
 for(const part of p.children)if(part.name==='wheel')part.rotation.x=-d/part.userData.radius
}
function buildTanker(p,d,w,cab){
 const tank=std(0xc8d6d8,{metalness:.52,roughness:.39})
 const stripe=mat(0xec631e)
 box(p,cab,0,1.89,-d+1.38,w,2.59,2.76)
 box(p,glass,0,2.38,-d+1.02,w+.025,1.03,2.1)
 box(p,black,0,1.22,-d-.025,1.82,.65,.1)
 box(p,silver,0,.72,-d-.055,w,.29,.13)
 const barrel=mesh(p,new T.CylinderGeometry(1.18,1.18,10.4,32),tank)
 barrel.rotation.x=pi/2;barrel.position.set(0,2.04,1.48)
 for(const z of [-3.72,6.68]){
   const cap=mesh(p,new T.SphereGeometry(1.18,24,14),tank)
   cap.scale.z=.36;cap.position.set(0,2.04,z)
 }
 for(const z of [-3.48,-1,1.48,4,6.44]){
   const ring=mesh(p,new T.TorusGeometry(1.18,.045,6,32),stripe)
   ring.position.set(0,2.04,z)
 }
 for(const side of [-1,1]){
   box(p,stripe,side*1.18,2,1.48,.04,.25,10.4)
   box(p,silver,side*.25,2.08,d,.043,2.47,.06)
   box(p,red,side*.85,.92,d,.57,.15,.09)
 }
 for(let j=0;j<8;j++)box(p,steel,0,1+j*.31,d+.02,.5,.04,.05)
 box(p,stripe,0,.6,d,w,.21,.09)
 box(p,black,0,3.24,1.48,.62,.11,9.8)
}
function commercial(i){
let p=new T.Group,{len,w,col}=types[i],d=len/2,m=std(col,{metalness:.3,roughness:.31}),big=i%2===0
let sh=mesh(p,new T.PlaneGeometry(1.63*w,1.32*len),shadow);sh.rotation.x=-pi/2;sh.position.y=.049
box(p,black,0,.41,0,w*.94,.5,len*.985)
if(i===5)buildTanker(p,d,w,m)
else if(big){
box(p,m,0,1.48,0,w,1.92,len)
box(p,i===2?silver:m,0,2.65,i===2?0:.77,w,1.04,len-(i===2?0:1.54))
box(p,glass,0,2.02,-d-.018,w*.92,.85,.05)
box(p,black,0,2.05,-d-.057,.038,.84,.039)
for(let j=0;j<3;j++)box(p,silver,0,1.07+.121*j,-d-.094,w*.68,.037,.025)
let dest=texture(512,96,g=>{g.fillStyle='#152427';g.fillRect(0,0,512,96);g.fillStyle='#ffda77';g.font='bold 54px Arial';g.textAlign='center';g.fillText(i===2?'MANGALURU':'KARNATAKA',256,69)})
let badge=mesh(p,new T.PlaneGeometry(w*.88,.36),flat(0xffffff,{map:dest}));badge.position.set(0,i===2?2.76:1.426,-d-.081);badge.rotation.y=pi
for(let j of [-1,1]){box(p,amber,j*w*.46,.79,d+.1,.12,.17,.041)
box(p,black,j*w*.52,1.97,-d+.35,.125,.11,.85)}
if(i===2){
box(p,glass,0,2.07,d+.01,w*.87,.92,.05)
for(let j=0;j<8;j++)box(p,glass,0,2,-d+.65+1.16*j,w+.033,.97,1.035)
box(p,silver,0,1.34,0,w+.05,.18,len+.07)
}else{
for(let j=0;j<7;j++)box(p,black,0,.91+.3*j,d+.017,w*.96,.049,.04)
box(p,silver,0,1.44,d+.05,w,.42,.04)
let sign=mesh(p,new T.PlaneGeometry(w*.94,.35),flat(0xffffff,{map:texture(512,80,g=>{g.fillStyle='#fff8e2';g.fillRect(0,0,512,80);g.fillStyle='#204650';g.font='bold 47px Arial';g.fillText('HORN   OK   PLEASE',16,60)})}));sign.position.set(0,1.44,d+.08)}
box(p,black,0,1.02,-d-.04,w*.56,.5,.08)
}else{
let u=w*.5
loft(p,m,[[-d,u*.86,.34,.95,u*.8],[-d*.75,u,.29,1.06,u*.92],[d*.76,u,.29,1.09,u*.92],[d,u*.95,.38,1.02,u*.82]])
loft(p,glass,[[-d*.64,u*.86,.94,1.095,u*.79],[-d*.24,u*.78,1,1.53,u*.68],[d*.57,u*.8,1,1.56,u*.71],[d*.87,u*.89,.96,1.1,u*.77]])
box(p,m,0,1.557,d*.17,w*.742,.078,len*.436)
box(p,black,0,.9,d,.75,.13,.11)
box(p,red,0,.895,d+.062,w*.88,.041,.022)
for(let side of [-1,1]){box(p,black,side*w*.464,1.15,-d*.46,.25,.117,.17);box(p,m,side*w*.44,1.26,.19,.052,.5,.09)}
box(p,black,0,.76,-d,.77,.21,.1)}
for(let s of [-1,1]){
box(p,led,s*w*.359,.842,-d-.06,w*.201,.149,.09)
box(p,red,s*w*.359,.736,d+.067,w*.214,.15,.07)
for(let z of i===5?[-6,-3.1,3.6,4.9,6.2]:[-d*.65,d*.65]){
let wh=mesh(p,new T.CylinderGeometry(.371,.371,.292,14),tire);wh.rotation.z=pi/2;wh.position.set(s*w*.471,.375,z)
let hub=mesh(p,new T.CylinderGeometry(.202,.202,.05,12),silver);hub.rotation.z=pi/2;hub.position.set(s*(w*.471+.14),.375,z)}
if(big){box(p,black,s*w*.52,1.91,-d+.24,.16,.44,.18)
box(p,amber,s*w*.41,2.991,d+.064,.23,.079,.072)
box(p,led,s*w*.394,2.335,-d-.055,.155,.063,.084)}
}
box(p,amber,0,.524,d+.067,.49,.144,.06)
p.traverse(o=>{if(o.isMesh&&o.material!==shadow)o.castShadow=true})
return p}
const pool=types.map(()=>[])
function align(p,s,x,flip=false){p.position.copy(pos(s,x,.03));p.rotation.set(Math.atan(grade(s)),-heading(s),bank(s),'YXZ');if(flip)p.rotateY(pi)}
