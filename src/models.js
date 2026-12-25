const tire=mat(0x10131a),black=std(0x121923,{metalness:.39,roughness:.32}),glass=std(0x17262d,{metalness:.72,roughness:.11,envMapIntensity:1.38}),silver=std(0xdce2e5,{metalness:.83,roughness:.22,envMapIntensity:1.4}),paint=new T.MeshPhysicalMaterial({color:0xe4ecef,roughness:.31,metalness:.47,clearcoat:1,clearcoatRoughness:.11,envMapIntensity:1.32}),red=flat(0xff2720),led=flat(0xfff5c6),amber=flat(0xffba27)
const shadow=flat(0x091026,{transparent:true,opacity:.69,depthWrite:false,map:texture(128,128,(g,w,h)=>{let f=g.createRadialGradient(64,64,16,64,64,64);f.addColorStop(0,'white');f.addColorStop(.72,'#ffffffdd');f.addColorStop(1,'#ffffff00');g.fillStyle=f;g.fillRect(0,0,w,h)})})
function loft(p,m,rings){
let pts=[],ix=[],N=48
let rows=rings.map(([z,w,b,h,t])=>new T.CatmullRomCurve3([[-w*.84,b],[-w*.987,b+.096],[-w,(h+b)/2],[-w*.994,h-.098],[-t,h],[-.55*t,h+.023],[0,h+.03],[.55*t,h+.023],[t,h],[w*.994,h-.098],[w,(h+b)/2],[w*.987,b+.096],[w*.84,b],[0,b-.005]].map(([x,y])=>new V(x,y,z)),true).getPoints(N))
let L=(rows.length-1)*5
for(let j=0;j<N;j++){
let a=new T.CatmullRomCurve3(rows.map(row=>row[j])).getPoints(L)
for(let i=0;i<=L;i++){let v=a[i];pts.push(v.x,v.y,v.z)
if(i<L){let k=j*(L+1)+i,b=(j+1)%N*(L+1)+i;ix.push(k,k+1,b,b,k+1,b+1)}}
}
for(let i of [0,L]){let b=pts.length/3;for(let j=0;j<N;j++){let u=(j*(L+1)+i)*3;pts.push(...pts.slice(u,u+3))}
for(let j=1;j<N-1;j++)if(i)ix.push(b,b+j+1,b+j);else ix.push(b,b+j,b+j+1)}
let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex(ix);geo.computeVertexNormals();return mesh(p,geo,m)}
function rod(p,m,a,b,w){let d=b.clone().sub(a),o=box(p,m,0,0,0,w,w,d.length());o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(new V(0,0,1),d.normalize());return o}
function buildCar(){
let p=new T.Group,body=new T.Group,wheels=[];p.add(body);scene.add(p)
let contact=mesh(p,new T.PlaneGeometry(2.62,5.98),shadow);contact.rotation.x=-pi/2;contact.position.set(0,.044,0)
let sh=mesh(p,new T.PlaneGeometry(3.45,6.85),shadow);sh.rotation.x=-pi/2;sh.position.set(-.09,.055,.12)
const shell=loft(body,paint,[[-2.32,.81,.27,.72,.71],[-2.13,.95,.22,.89,.78],[-1.47,.96,.21,1.02,.8],[-.79,.93,.21,1.05,.81],[.7,.95,.21,1.07,.83],[1.52,.99,.21,1.1,.84],[2.12,.96,.25,1.04,.84],[2.31,.87,.32,.91,.74]])
let tint=glass.clone();tint.color.setHex(0x101822);tint.roughness=.085;tint.metalness=.45
for(let j of [-1,1]){box(body,black,j*.38,1.21,.69,.44,.34,.17);box(body,black,j*.38,1.4,.69,.25,.15,.134)}
loft(body,tint,[[-1.22,.84,.92,1.1,.8],[-.46,.78,.97,1.50,.68],[.56,.8,1,1.55,.7],[1.32,.84,1,1.48,.71],[2.05,.86,1,1.09,.77]])
loft(body,paint,[[-.53,.716,1.405,1.54,.64],[.57,.739,1.445,1.59,.68],[1.49,.753,1.37,1.52,.68]])
box(body,glass,0,1.624,.41,1.23,.024,.91)
box(body,black,0,1.481,1.39,1.62,.077,.38)
box(body,paint,0,1.525,1.42,1.58,.036,.36)
loft(body,black,[[2.06,.956,.17,.47,.8],[2.245,.93,.155,.42,.81],[2.359,.85,.2,.39,.78]])
box(body,silver,0,.279,2.367,1.35,.028,.024)
box(body,black,0,.585,2.31,.692,.181,.045)
box(body,black,0,.88,2.264,1.79,.175,.119)
box(body,black,0,.235,0,1.89,.145,3.95)
let brake=flat(0xff3421)
let curveLED=new T.CatmullRomCurve3([[-.975,1.025,1.87],[-.95,.985,2.171],[-.761,.964,2.326],[0,.993,2.358],[.761,.964,2.326],[.95,.985,2.171],[.975,1.025,1.87]].map(t=>new V(...t)))
mesh(body,new T.TubeGeometry(curveLED,48,.032,7,false),brake)
let lightMap=texture(256,64,g=>{g.scale(1,.25);let f=g.createRadialGradient(128,128,1,128,128,128);f.addColorStop(0,'#ff3c1cbf');f.addColorStop(.32,'#ff271b74');f.addColorStop(1,'#fa000000');g.fillStyle=f;g.fillRect(0,0,256,256)})
let halo=flat(0xffffff,{map:lightMap,transparent:true,blending:T.AdditiveBlending,depthWrite:false})
mesh(body,new T.PlaneGeometry(2.58,.285),halo).position.set(0,.98,2.397)


box(body,brake,0,1.453,1.58,.51,.03,.02)
for(let side of [-1,1]){
let R=(x,y,z)=>new V(x*side,y,z)
rod(body,paint,R(.71,1.49,1.24),R(.92,1.04,1.96),.087)
rod(body,black,R(.794,1.05,.23),R(.78,1.49,.23),.049)
for(let i=0;i<9;i++)rod(body,brake,R(.692+i*.021,.845+i*.004,2.348),R(.708+i*.021,.88+i*.004,2.346),.012)

rod(body,brake,R(.96,.985,2.07),R(.866,.851,2.342),.06)
rod(body,brake,R(.865,.851,2.342),R(.625,.812,2.347),.045)

rod(body,silver,R(.951,.863,-.16),R(.954,.863,.054),.037)
rod(body,silver,R(.969,.866,1.084),R(.974,.866,1.272),.035)
rod(body,steel,R(.968,.316,-1.18),R(.992,.457,1.68),.038)

rod(body,red,R(.8,.38,2.352),R(.57,.333,2.352),.035)
rod(body,black,R(.97,.25,-1.3),R(.97,.31,1.3),.085)
box(body,black,side*1.009,1.136,-.79,.288,.11,.145)
box(body,paint,side*1.009,1.172,-.79,.287,.056,.14)
for(let zz of [-1.44,1.45]){
let flare=new T.TorusGeometry(.399,.039,6,32,pi)
let arch=mesh(body,flare,black);arch.rotation.y=pi/2;arch.position.set(side*.984,.365,zz)
let wh=new T.Group;p.add(wh);wh.position.set(.938*side,.366,zz);wheels.push(wh)
for(let [r,m,dx,d] of [[.37,tire,0,.227],[.276,black,.124,.018],[.087,silver,.151,.022]]){
let o=mesh(wh,new T.CylinderGeometry(r,r,d,24),m);o.rotation.z=pi/2;o.position.x=side*dx}
for(let i=0;i<10;i++){let a=pi*2*i/10;box(wh,silver,.157*side,.165*cos(a),.165*sin(a),.022,.226,.032).rotation.x=a+.29}
let brakeDisc=mesh(wh,new T.CylinderGeometry(.19,.19,.012,20),steel);brakeDisc.position.x=.138*side;brakeDisc.rotation.z=pi/2
const caliper=box(p,mat(0xcc3215),side*1.082,.39,zz+.148,.026,.19,.078)
let rim=mesh(wh,new T.TorusGeometry(.262,.011,5,32),silver);rim.position.x=side*.152;rim.rotation.y=pi/2
}}
function label(s,y,z,w,h,bg,fg){let m=flat(0xffffff,{map:texture(256,64,(g)=>{g.fillStyle=bg;g.fillRect(0,0,256,64);g.fillStyle=fg;g.textAlign='center';g.font='italic bold 46px Arial';g.fillText(s,128,49,242)})});mesh(body,new T.PlaneGeometry(w,h),m).position.set(0,y,z)}
label('KA 01 EV 75',.588,2.355,.55,.134,'#005c45','#faffff');label('EV6',.855,2.35,.29,.087,'#111821','#fffef2')
let puddle=texture(64,128,(g,w,h)=>{for(let j=0;j<h;j++){let a=g.createLinearGradient(0,0,64,0);a.addColorStop(0,'#ff1d0000');a.addColorStop(.5,'#ff1900db');a.addColorStop(1,'#ff100000');g.globalAlpha=(1-j/h)**1.5*(.27+Math.random()*.73);g.fillStyle=a;g.fillRect(0,j,w,1)}})
let tails=flat(0xffffff,{map:puddle,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
for(let side of [-1,1]){
let o=mesh(p,new T.PlaneGeometry(.59,1.84),tails);o.layers.set(1);o.position.set(side*.71,.088,3.1);o.rotation.x=-pi/2}
for(let i=-4;i<=4;i++)box(body,black,.135*i,.219,2.373,.026,.115,.132)
const rubber=mat(0x211914),lip=std(0x30343b,{metalness:.75,roughness:.24})
function seam(material,r,points){
 let curve=new T.CatmullRomCurve3(points.map(a=>new V(...a)))
 if(material===rubber){
   const side=Math.sign(points[0][0])
   const rear=points[0][2]>2
   const ray=new T.Raycaster()
   const samples=curve.getPoints(32).map(q=>{
     const normal=rear?new V(0,0,1):new V(side,0,0)
     ray.set(q.clone().addScaledVector(normal,1),normal.clone().negate())
     const hit=ray.intersectObject(shell,false)[0]
     return hit?hit.point.addScaledVector(normal,.001):q
   })
   curve=new T.CatmullRomCurve3(samples)
   r=.004
 }
 mesh(body,new T.TubeGeometry(curve,20,r,5,false),material)
}
for(const side of [-1,1]){
 const S=(a,y,z)=>[a*side,y,z]
 seam(rubber,.008,[S(.963,.405,-.94),S(.947,.75,-.87),S(.916,1.05,-.82)])
 seam(rubber,.008,[S(.964,.32,.18),S(.948,.68,.18),S(.918,1.045,.23)])
 seam(rubber,.009,[S(.994,.706,1.36),S(.98,.938,1.49),S(.828,1.085,1.46)])
 seam(lip,.034,[S(.928,.22,-2.03),S(.991,.22,-.88),S(1.004,.23,.98),S(.956,.26,2.13)])
 seam(rubber,.012,[S(.976,.826,2.14),S(.888,.602,2.286),S(.737,.43,2.336),S(.26,.416,2.35)])
 seam(lip,.024,[S(.938,.398,2.218),S(.787,.367,2.36),S(.48,.319,2.388)])
 box(body,rubber,side*.798,1.493,1.465,.042,.095,.42)
 box(body,black,side*.64,1.463,1.35,.08,.13,.21)
 box(body,led,side*1.043,1.131,-.704,.164,.012,.02)
}
box(body,rubber,0,.586,2.314,.68,.19,.06)
box(body,silver,0,.586,2.346,.602,.159,.012)
box(body,lip,0,.175,2.377,1.62,.04,.118)
box(body,brake,0,1.48,1.633,.44,.018,.02)
for(const sign of [-1,1]){
 const glow=mesh(body,new T.PlaneGeometry(.87,.44),halo)
 glow.position.set(.735*sign,.915,2.399)
}
p.traverse(o=>{if(o.isMesh&&o.material!==shadow&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true}})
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
{len:7.6,w:2.35,speed:14,col:0xbe5123},{len:4,w:1.77,speed:20,col:0xe8af40},{len:9.6,w:2.46,speed:19,col:0xdf3633},{len:4.6,w:1.93,speed:25,col:0x28767c},{len:5.1,w:2.1,speed:9,col:0xff941e},
{len:14.4,w:2.5,speed:10,col:0x167a87}]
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
function trafficModel(i){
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
scene.add(p);p.visible=false;return p}
const pool=types.map(()=>[])
function align(p,s,x,flip=false){p.position.copy(pos(s,x,.03));p.rotation.set(Math.atan(grade(s)),-heading(s),bank(s),'YXZ');if(flip)p.rotateY(pi)}
