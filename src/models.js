function buildCar(){
 const p=new T.Group(),body=new T.Group(),wheels=[],brake=flat(0xff3621)
 body.name='vehicle-body'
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
aero.name='aero'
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
 {...carSpec.cross,speed:23,col:0xd08032,style:'cross',plate:'KA 19 MN 4308'},
 {len:2,w:.82,base:1.236,speed:16,col:0x182124},
 {len:2.658,w:1.3,speed:11.6,col:0x067665},
 {len:2.145,w:.86,base:1.39,speed:21,col:0x40533e}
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
 if(!templates[i])templates[i]=isBike(i)?motorcycle(i):i===8?passengerAuto():types[i].style?compactVehicle(i).car:i===2||i===5?heavyVehicle(i):commercial(i)
 const p=templates[i].clone()
 scene.add(p);p.visible=false;return p
}
function rollWheels(p,d){
 for(const part of p.children)if(part.name==='wheel')part.rotation.x=-d/part.userData.radius
}
function commercial(i){
let p=new T.Group,{len,w,col}=types[i],d=len/2,m=std(col,{metalness:.3,roughness:.31}),big=i%2===0
let sh=mesh(p,new T.PlaneGeometry(1.63*w,1.32*len),shadow);sh.rotation.x=-pi/2;sh.position.y=.049
box(p,black,0,.41,0,w*.94,.5,len*.985)
box(p,m,0,1.48,0,w,1.92,len)
box(p,m,0,2.65,.77,w,1.04,len-(1.54))
box(p,glass,0,2.02,-d-.018,w*.92,.85,.05)
box(p,black,0,2.05,-d-.057,.038,.84,.039)
for(let j=0;j<3;j++)box(p,silver,0,1.07+.121*j,-d-.094,w*.68,.037,.025)
let dest=texture(512,96,g=>{g.fillStyle='#152427';g.fillRect(0,0,512,96);g.fillStyle='#ffda77';g.font='bold 54px Arial';g.textAlign='center';g.fillText('KARNATAKA',256,69)})
let badge=mesh(p,new T.PlaneGeometry(w*.88,.36),flat(0xffffff,{map:dest}));badge.position.set(0,1.426,-d-.081);badge.rotation.y=pi
for(let j of [-1,1]){box(p,amber,j*w*.46,.79,d+.1,.12,.17,.041)
box(p,black,j*w*.52,1.97,-d+.35,.125,.11,.85)}
for(let j=0;j<7;j++)box(p,black,0,.91+.3*j,d+.017,w*.96,.049,.04)
box(p,silver,0,1.44,d+.05,w,.42,.04)
let sign=mesh(p,new T.PlaneGeometry(w*.94,.35),flat(0xffffff,{map:texture(512,80,g=>{g.fillStyle='#fff8e2';g.fillRect(0,0,512,80);g.fillStyle='#204650';g.font='bold 47px Arial';g.fillText('HORN   OK   PLEASE',16,60)})}));sign.position.set(0,1.44,d+.08)
box(p,black,0,1.02,-d-.04,w*.56,.5,.08)
for(let s of [-1,1]){
box(p,led,s*w*.359,.842,-d-.06,w*.201,.149,.09)
box(p,red,s*w*.359,.736,d+.067,w*.214,.15,.07)
for(let z of [-d*.65,d*.65]){
let wh=mesh(p,new T.CylinderGeometry(.371,.371,.292,14),tire);wh.rotation.z=pi/2;wh.position.set(s*w*.471,.375,z)
let hub=mesh(p,new T.CylinderGeometry(.202,.202,.05,12),silver);hub.rotation.z=pi/2;hub.position.set(s*(w*.471+.14),.375,z)}
if(big){box(p,black,s*w*.52,1.91,-d+.24,.16,.44,.18)
box(p,amber,s*w*.41,2.991,d+.064,.23,.079,.072)
box(p,led,s*w*.394,2.335,-d-.055,.155,.063,.084)}
}
box(p,amber,0,.524,d+.067,.49,.144,.06)
p.traverse(o=>{if(o.isMesh&&o.material!==shadow)o.castShadow=true})
return p}
// Beyond a few dozen screen pixels, keep the profile, colour breaks and
// lighting. Avoid drawing hundreds of wheel spokes and small trim pieces.
const distantTemplates=[]
function distantModel(id){
 if(!distantTemplates[id]){
   const p=new T.Group(),spec=types[id],{w,len,col,style}=spec,d=len/2
   const finish=mat(col),bus=id===2,rig=id===5
   if(isBike(id))simpleBike(p,id)
   else if(id===8)simpleAuto(p)
   else if(style){
     const {cabin,front,belt,rear,sill,base,r}=spec
     const outline=[[-d,front,.84],[-d+.31,front+.056,.984],[-1.1,belt,.994],[.27,belt,.98],[base/2,rear,1],[d,rear-.046,.88]]
     const rows=outline.map(([z,y,f])=>{
       const u=w*f/2
       return [[-u*.96,sill,z],[-u,y-.04,z],[-u*.92,y,z],[0,y+.041,z],[u*.92,y,z],[u,y-.04,z],[u*.96,sill,z]]
     })
     skin(p,finish,rows)
     for(const end of [-1,1]){
       const h=end<0?front:rear-.046
       box(p,finish,0,(h+sill)/2,end*(d-.03),w*.853,h-sill,.062)
     }
     const canopy=cabin.map(([z,y])=>[[-w*.47,belt-.095,z],[-w*.362,y-.034,z],[0,y,z],[w*.362,y-.034,z],[w*.47,belt-.095,z]])
     skin(p,glass,canopy)
     if(style!=='y')skin(p,style==='cross'?black:finish,canopy.slice(2,-1).map(row=>row.slice(1,4).map(([x,y,z])=>[x,y+.016,z])))
     for(const z of [-base/2-.034,base/2-.034])discX(p,tire,0,r,z,r,w+.014,12)
     box(p,black,0,.413,-d-.02,w*.62,style==='y'?.159:.296,.053)
   }else if(bus){
     box(p,finish,0,1.106,0,w,1.049,len)
     box(p,ivory,0,2.514,0,w,1.79,len)
     box(p,fleetGlass,0,2.225,0,w+.038,1.039,len+.07)
     box(p,finish,0,3.044,0,w+.052,.077,len-.11)
     for(let i=0;i<9;i++)box(p,ivory,0,2.231,i*1.042-4.17,w+.063,1.09,.064)
     for(const z of [-3.27,3.08])discX(p,tire,0,.487,z,.487,w+.01,12)
   }else if(rig){
     box(p,finish,0,1.87,-5.864,2.472,2.724,2.692)
     box(p,ivory,0,3.28,-5.864,2.49,.209,2.709)
     box(p,fleetGlass,0,2.42,-6.015,2.518,1.028,2.44)
     box(p,black,0,.815,0,2.29,.464,len)
     const tank=mesh(p,new T.CylinderGeometry(1.202,1.202,11.076,18),tankSteel)
     tank.rotation.x=pi/2;tank.position.set(0,2.29,1.418)
     box(p,safety,0,2.296,1.418,2.408,.21,10.63)
     box(p,safety,0,.501,7.088,2.45,.24,.2)
     for(const z of [-6.01,-3.42,3.37,4.787,6.203])discX(p,tire,0,.49,z,.49,w+.014,12)
   }else{
     box(p,finish,0,1.34,0,w,1.81,len)
     box(p,finish,0,2.674,.77,w,1.037,len-1.54)
     box(p,glass,0,2.025,-d,w*.92,.81,.06)
     for(const z of [-d*.65,d*.65])discX(p,tire,0,.375,z,.371,w+.01,10)
   }
   for(const k of [-1,1]){
     box(p,red,k*w*.357,style?spec.rear-.121:.774,d+.038,w*.189,.106,.075)
     box(p,led,k*w*.358,style?spec.front-.088:.859,-d-.061,w*.175,.097,.072)
   }
   consolidate(p)
   for(const part of p.children)part.castShadow=false
   const patch=mesh(p,new T.PlaneGeometry(w*1.48,len*1.37),shadow)
   patch.rotation.x=-pi/2;patch.position.y=.032
   distantTemplates[id]=p
 }
 const copy=distantTemplates[id].clone()
 scene.add(copy);return copy
}
const pool=Array.from({length:types.length*2},()=>[])
function align(p,s,x,flip=false){p.position.copy(pos(s,x,.03));p.rotation.set(Math.atan(grade(s)),-heading(s),bank(s),'YXZ');if(flip)p.rotateY(pi)}
