// The studio reuses the exact meshes seen on the road. It draws only after
// input, with a separate scene so inspection never alters traffic or the car.
const fleet=[
 {id:-1,label:'EV6',title:'ELECTRIC GT',description:'EV6  /  AWD FASTBACK'},
 {id:1,label:'DZIRE',title:'CITY SEDAN',description:'DZIRE  /  COMPACT SEDAN'},
 {id:6,label:'FRONX',title:'URBAN CROSS',description:'FRONX  /  COUPÉ CROSSOVER'},
 {id:3,label:'MODEL Y',title:'ELECTRIC SUV',description:'MODEL Y  /  DUAL MOTOR'},
 {id:2,label:'KSRTC',title:'KARNATAKA EXPRESS',description:'KSRTC  /  INTERCITY BUS'},
 {id:5,label:'TANKER',title:'COASTAL FREIGHT',description:'FUEL TANKER  /  FIVE AXLES'}
]
if(ghat)fleet.push(
 {id:7,label:'SPLENDOR',title:'DAILY COMMUTER',description:'SPLENDOR PLUS  /  COMMUTER'},
 {id:9,label:'CLASSIC',title:'ROADSTER',description:'CLASSIC 350  /  ROADSTER'},
 {id:8,label:'AUTO',title:'PASSENGER AUTO',description:'RE  /  THREE-WHEELER'}
)
let studioOpen=false,studioIndex=0,studio,displayCar,orbitAngle=.97,orbitPitch=.196,zoom=1
const studioCamera=new T.PerspectiveCamera(29,1,.08,140)
function setupStudio(){
 studio=new T.Scene()
 studio.background=new T.Color(0x202a35)
 // Reflected ceiling strips and side windows, independent of map/weather.
 const softboxes=texture(1024,512,g=>{
   const sky=g.createLinearGradient(0,0,0,512)
   for(const [y,c] of [[0,'#424957'],[.21,'#8b949f'],[.28,'#1c2432'],[.4,'#465369'],[.48,'#e0ebf6'],[.51,'#15181c'],[.73,'#596270'],[1,'#272e37']])sky.addColorStop(y,c)
   g.fillStyle=sky;g.fillRect(0,0,1024,512)
   g.shadowColor='#f5faff';g.shadowBlur=15
   for(let i=0;i<4;i++){
     g.fillStyle=i%2?'#fff6df':'#e3f3ff'
     g.fillRect(i*256+19,96,196,27)
     g.fillRect(i*256+19,130,196,5)
     for(let j=0;j<4;j++)g.fillRect(256*i+58*j+15,183,51,38)
   }
 })
 softboxes.mapping=T.EquirectangularReflectionMapping
 studio.environment=softboxes
 const wall=texture(1024,1024,g=>{
   const ramp=g.createLinearGradient(0,0,0,1024)
   for(const [y,c] of [[0,'#121922'],[.53,'#435363'],[.77,'#84919a'],[.785,'#c9c5bd'],[.79,'#59616a'],[1,'#242d38']])ramp.addColorStop(y,c)
   g.fillStyle=ramp;g.fillRect(0,0,1024,1024)
   for(let i=0;i<24;i++){g.fillStyle='#0c101627';g.fillRect(i*1024/24,0,1,810)}
 })
 const backdrop=mesh(studio,new T.CylinderGeometry(30,30,32,96,1,true),flat(0xffffff,{map:wall,side:T.BackSide}))
 backdrop.position.y=15.88
 const floorTex=texture(1024,1024,g=>{
   const light=g.createRadialGradient(512,512,0,512,512,512)
   for(const [r,c] of [[0,'#a3acb3'],[.28,'#747e89'],[.6,'#434e5a'],[1,'#242d38']])light.addColorStop(r,c)
   g.fillStyle=light;g.fillRect(0,0,1024,1024)
   for(let i=0;i<1024;i+=64){
     g.fillStyle='#141e2e1c';g.fillRect(i,0,1,1024);g.fillRect(0,i,1024,1)
   }
 })
 const floor=mesh(studio,new T.PlaneGeometry(62,62),std(0xffffff,{map:floorTex,roughness:.64,envMapIntensity:.14}))
 floor.rotation.x=-pi/2;floor.receiveShadow=true
 studio.add(new T.HemisphereLight(0xf8fbff,0x99a1b2,1.42))
 for(const [x,y,z,intensity,col] of [[4,8,4,2.55,0xfff1dc],[-5,4,-5,2.26,0xc8e7ff],[2,3,-7,1.38,0xffe6be]]){
   const light=new T.DirectionalLight(col,intensity)
   light.position.set(x,y,z)
   if(x===4){
     light.castShadow=true;light.shadow.mapSize.set(1024,1024)
     Object.assign(light.shadow.camera,{left:-5,right:5,bottom:-5,top:5,near:.3,far:34})
     light.shadow.camera.updateProjectionMatrix();light.shadow.normalBias=.014;light.shadow.bias=-.0004
   }
   studio.add(light)
 }
}
function showVehicle(n){
 studioIndex=(n+fleet.length)%fleet.length
 const entry=fleet[studioIndex]
 if(displayCar)studio.remove(displayCar)
 if(!entry.mesh){
   if(entry.id<0)entry.mesh=player.p.clone()
   else{
     entry.mesh=trafficModel(entry.id)
     scene.remove(entry.mesh)
   }
 }
 displayCar=entry.mesh
 displayCar.position.set(0,0,0);displayCar.rotation.set(0,0,0);displayCar.visible=true
 if(entry.id<0){
   for(const o of displayCar.children)if(o.name==='wheel')o.rotation.set(0,0,0)
   const shell=displayCar.getObjectByName('vehicle-body')
   shell.rotation.set(0,0,0);shell.position.y=0
   displayCar.getObjectByName('aero').visible=aero.visible
   displayCar.traverse(o=>{if(o.isPoints||o.material===player.tails)o.visible=false})
 }
 const spec=entry.id<0?carSpec.ev:types[entry.id]
 displayCar.scale.setScalar(isBike(entry.id)?1.42:entry.id===8?1.31:4.78/spec.len)
 studio.add(displayCar)
 $('vehicleTitle').textContent=entry.title
 $('vehicleMeta').textContent=entry.description+'　 •　 '+spec.len.toFixed(2)+' M'
 for(const [i,b] of Array.from($('fleet').children).entries())b.setAttribute('aria-pressed',i===studioIndex)
 zoom=1;dirty=true
}
function renderStudio(){
 studioCamera.aspect=innerWidth/innerHeight;studioCamera.updateProjectionMatrix()
 const truck=[2,5].includes(fleet[studioIndex].id)
 const h=fleet[studioIndex].id>=7?1.17:truck?.71:.8
 const r=(truck?7.93:8.61)*max(1,1.61/studioCamera.aspect)/zoom
 studioCamera.position.set(r*cos(orbitPitch)*sin(orbitAngle),h+r*sin(orbitPitch),r*cos(orbitPitch)*cos(orbitAngle))
 studioCamera.lookAt(0,h-.13,0)
 const previous=reflectionAmount.value
 reflectionAmount.value=0
 renderer.render(studio,studioCamera)
 reflectionAmount.value=previous
}
function setStudio(open){
 studioOpen=open
 $('menu').hidden=open;$('garage').hidden=!open
 if(open){
   if(!studio)setupStudio()
   showVehicle(studioIndex)
 }else{probeReady=false;dirty=true}
}
for(const [i,entry] of fleet.entries()){
 const b=document.createElement('button')
 b.textContent=entry.label;b.onclick=()=>showVehicle(i)
 $('fleet').append(b)
}
$('garageBtn').onclick=()=>setStudio(true)
$('exitGarage').onclick=()=>setStudio(false)
function garageKeys(e){
 if(e.code==='Escape')setStudio(false)
 if(e.code==='ArrowLeft'||e.code==='ArrowRight'){
   e.preventDefault();showVehicle(studioIndex+(e.code==='ArrowLeft'?-1:1))
 }
}
function orbitBy(dx,dy=0){
 orbitAngle+=dx;orbitPitch=clamp(orbitPitch+dy,.033,.68);dirty=true
}
function studioZoom(n){zoom=clamp(zoom+n,.8,1.56);dirty=true}
for(const [id,a] of [['front',pi],['sideView',pi/2],['backView',0]]){
 $(id).onclick=()=>{orbitAngle=a;orbitPitch=.136;zoom=1;dirty=true}
}
$('rotateLeft').onclick=()=>orbitBy(-pi/6)
$('rotateRight').onclick=()=>orbitBy(pi/6)
$('zoomIn').onclick=()=>studioZoom(.1)
$('zoomOut').onclick=()=>studioZoom(-.1)
let spinStart
$('orbit').onpointerdown=e=>{
 $('orbit').setPointerCapture(e.pointerId)
 spinStart=[e.clientX,e.clientY]
}
$('orbit').onpointermove=e=>{
 if(!spinStart)return
 orbitBy((spinStart[0]-e.clientX)*.009,(e.clientY-spinStart[1])*.004)
 spinStart=[e.clientX,e.clientY]
}
$('orbit').onlostpointercapture=$('orbit').onpointercancel=$('orbit').onpointerup=()=>spinStart=null
$('orbit').onwheel=e=>{e.preventDefault();studioZoom(-e.deltaY*.001)}
