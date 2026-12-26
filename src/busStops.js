// Shelters stand outside the driveable shoulder. Waiting passengers wave
// when the bus comes into view or the player sounds the horn nearby.
const shelters=[]
function buildShelter(d){
 const g=new T.Group(),roof=mat(0x165b57),concrete=mat(0xbbb399)
 scene.add(g);align(g,d,-leftWidth(d)-1.75)
 box(g,concrete,0,.025,0,3.18,.34,8)
 box(g,ivory,-1.36,1.44,0,.137,2.71,7.24)
 box(g,roof,-1.28,.613,0,.06,.89,7.24)
 for(const k of [-1,1]){
   box(g,pole,1.13,1.536,k*3.42,.122,2.85,.122)
   box(g,concrete,-.62,.44,k*2.44,.43,.56,.133)
   box(g,roof,-.62,.716,k*1.63,.54,.106,2.91)
 }
 box(g,roof,0,2.967,0,3.5,.163,7.82)
 box(g,ivory,0,2.709,3.79,3.36,.594,.11)
 printPanel(g,0,2.712,3.851,3.342,.578,(c,w,h)=>{
   c.fillStyle='#f9e5ae';c.fillRect(0,0,w,h)
   typeLine(c,'BUS STOP',w/2,h*.53,h*.75,'#164e4a')
 })
 const name=corridor(d).split('  /')[0]
 const panel=printPanel(g,1.655,2.76,0,7.77,.59,(c,w,h)=>{
   c.fillStyle='#a22220';c.fillRect(0,0,w,h)
   typeLine(c,'KSRTC     •     '+name,w/2,h*.51,h*.72,'#fcf3de')
 })
 panel.rotation.y=pi/2
 const arm=new T.Group()
 for(const [i,colour] of [riderCoat,denim,mint,khaki].entries()){
   const z=2.26-i*1.56,u=i===0?.972:i===3?-.05:.33
   const h=i===1?1.49:1.73
   ovalPart(g,skinTone,u,h,z,.125,.151,.118)
   ovalPart(g,black,u-.027,h+.089,z,.131,.098,.127)
   limb(g,colour,new V(u,h-.655,z),new V(u,h-.164,z),.179,.206)
   for(const side of [-1,1]){
     const k=z+side*.101
     limb(g,denim,new V(u,h-.612,k),new V(u,.258,k+.013*side),.09,.063)
     ovalPart(g,seal,u+.057,.253,k,.144,.052,.076)
     if(!i&&side===1){
       arm.position.set(u,h-.222,z+.186);g.add(arm)
       limb(arm,colour,new V(),new V(.224,.203,.11),.068,.058)
       limb(arm,skinTone,new V(.224,.203,.11),new V(.236,.536,.14),.049,.034)
       ovalPart(arm,skinTone,.236,.558,.14,.049,.085,.041)
     }else limb(g,colour,new V(u,h-.223,z+.168*side),new V(u+.095,h-.721,z+.201*side),.064,.043)
   }
 }
 for(const z of [-2.9,.15]){
   bevel(g,graphite,.08,.479,z,.37,.581,.458,.045)
   box(g,alloy,.08,.816,z,.055,.094,.188)
 }
 consolidate(g);shelters.push({d,g,arm})
}
for(const d of busStops)buildShelter(d)
function showShelters(station){
 for(const {g,d,arm} of shelters){
   g.visible=d>station-85&&d<station+230
   if(!g.visible)continue
   const wave=traffic.some(o=>o.id===2&&o.dir>0&&o.s<d-4&&o.s>d-65)||
     roadFlow.hornUntil+.89>elapsed&&abs(d-s)<41
   const phase=clamp(elapsed-(arm.userData.time??elapsed),0,.08)
   arm.userData.time=elapsed
   const raise=arm.userData.raise=mix(arm.userData.raise||0,wave?1:0,1-Math.exp(-phase*7))
   arm.rotation.z=mix(-2.28,-.33+.31*sin(elapsed*8),raise)
 }
}

// The same bus that pulls in has to find a safe gap before pulling out.
// Avoid snapping a stopped bus sideways into a moving traffic lane.
function busPlan(o,home,desired,dt){
 if(!o.stop){
   o.stop=busStops.find(d=>d>o.s+48&&d<o.s+112&&o.lastStop!==d)
   if(!o.stop)return null
   o.busState='approach';o.change=false;o.target=null
 }
 const left=o.stop-o.s,bay=-half(o.s)-2.12
 let aim=bay
 if(o.busState==='approach'){
   o.blink=-1
   aim=mix(home,bay,ease((71-left)/47))
   desired=min(desired,sqrt(6.3*max(0,left)),max(0,left*1.84))
   if(left<.28&&o.v<1){
     o.busState='waiting';o.depart=elapsed+9+2*rnd(o.serial)
   }
 }
 if(o.busState==='waiting'){
   desired=0;o.blink=elapsed>o.depart-1.35?1:0
   const gap=s-o.s
   const clear=abs(x-home)>2.55||gap>15||gap< -max(17,v*3.1+9)
   if(elapsed>=o.depart&&clear&&!(o.heardUntil>elapsed)&&passingSpace(o,home,2.5,false,true)){
     o.busState='leaving';o.pullFrom=o.s
   }
 }else if(o.busState==='leaving'){
   o.blink=1
   aim=mix(bay,home,ease((o.s-o.pullFrom)/20))
   if(o.s-o.pullFrom>20){
     o.lastStop=o.stop;o.stop=null;o.busState=null;o.blink=0
   }
 }
 return {aim,desired}
}
