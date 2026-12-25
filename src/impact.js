// Damage is local to one race. A corner scrape should not cost as much as
// bringing two tonnes of moving car to a complete stop.
const wreck={zones:{},total:0,flash:0,last:'',lost:0}
const loose=[],bolted=['left mirror','right mirror','left skirt','right skirt','spoiler','valance','front bumper','plate'].map(name=>player.body.getObjectByName(name))
// The player has unique consolidated geometry. Keep rest coordinates for
// restart and deform adjacent materials with the same displacement field.
const panels=player.body.children.filter(o=>o.isMesh&&!o.material.transparent)
 .map(o=>({geo:o.geometry,rest:o.geometry.attributes.position.array.slice(),norm:o.geometry.attributes.normal.array.slice()}))
function crumple(zone,side,force){
 const end=zone==='rear'?1:zone==='front'?-1:0
 const depth=min(.27,force*.011),cx=side*(end?.48:.94)
 for(const {geo} of panels){
   const a=geo.attributes.position
   for(let i=0;i<a.count;i++){
     const X=a.getX(i),Y=a.getY(i),Z=a.getZ(i)
     if(Y>1.36||Y<.13)continue
     const across=end?(X-cx)*.81:Z*.59
     const along=end?(2.42-Z*end)*1.19:abs(X-cx)*3
     const u=1-across*across-along*along-((Y-.68)*1.44)**2
     if(u<=0)continue
     const f=depth*ease(u),crease=sin(21*Y+4*Z+7*X)
     a.setXYZ(i,X-side*f*(end?.16:.88),Y+f*(.19*crease+.12),Z-end*f*(1+.26*crease))
   }
   a.needsUpdate=true;geo.computeVertexNormals()
 }
}
// Shatter lines follow the curved glass profile rather than the screen.
const fractures=[],lampMesh=player.body.children.find(o=>o.material===player.brake)
const lampPos=lampMesh.geometry.attributes.position
const lampColors=new T.BufferAttribute(new Float32Array(lampPos.count*3).fill(1),3)
lampMesh.geometry.setAttribute('color',lampColors);player.brake.vertexColors=true
for(const end of [-1,1])for(const side of [-1,1]){
 const profile=new T.CatmullRomCurve3(carSpec.ev.cabin.map(([z,h])=>new V(0,h,z))).getPoints(180)
 const lines=[],zc=end>0?1.78:-.89
 function glassAt(X,z){
   const i=profile.findIndex(a=>a.z>=z),a=profile[i-1],b=profile[i]
   return [X,mix(a.y,b.y,(z-a.z)/(b.z-a.z))-.046*(X/.673)**2+.009,z]
 }
 for(let i=0;i<13;i++){
   const angle=i*2.4,extent=.09+.235*rnd(i+2)
   let prev=glassAt(side*.379,zc)
   for(let j=1;j<=5;j++){
     const x=side*.379+cos(angle)*extent*j/5+.022*rnd(i*11+j)
     const z=zc+sin(angle)*extent*j/6+.015*rnd(i*17+j)
     if(abs(x)>.613||z>1.954||z< -1.139)break
     const next=glassAt(x,z);lines.push(...prev,...next)
     if(j===2)lines.push(...next,...glassAt(x+.037*side,z+.049))
     prev=next
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(lines,3))
 const cracks=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xdbedfa,transparent:true,opacity:.66}))
 player.body.add(cracks);fractures.push({end,side,cracks})
}
function damageGlass(end,k){
 fractures.find(f=>f.end===end&&f.side===k).cracks.visible=true
 if(end<0)return
 for(let i=0;i<lampPos.count;i++)if(lampPos.getX(i)*k>.41)lampColors.setXYZ(i,.034,.016,.013)
 lampColors.needsUpdate=true
 for(const o of player.body.children)if(o.material===player.halo&&o.position.x*k>.1)o.visible=false
}
function repairCar(){
 for(const f of fractures)f.cracks.visible=false
 lampColors.array.fill(1);lampColors.needsUpdate=true
 for(const o of player.body.children)if(o.material===player.halo)o.visible=true
 if(wreck.total)for(const {geo,rest,norm} of panels){
   const a=geo.attributes
   a.position.array.set(rest);a.normal.array.set(norm)
   a.position.needsUpdate=a.normal.needsUpdate=true
 }
 for(const part of bolted)part.visible=true
 for(const b of loose)scene.remove(b.mesh)
 loose.length=0
 wreck.zones={front:0,rear:0,left:0,right:0}
 wreck.rub=wreck.rubTime=0;wreck.repaired=false;wreck.slow=0;wreck.snap=0
 wreck.turn=wreck.spin=wreck.total=wreck.flash=wreck.lost=0;wreck.last=''
}
function hurt(zone,side,delta){
 if(delta<1.2)return
 const loss=min(44,(delta-1)**1.42*.53)
 wreck.zones[zone]=min(100,wreck.zones[zone]+loss)
 wreck.total=min(100,wreck.total+loss)
 if(delta>=3)crumple(zone,side,delta)
 const wear=wreck.zones[zone],flank=side<0?'left':'right'
 if(zone==='left'||zone==='right'){
   if(wear>4)breakOff(flank+' mirror',side,delta)
   if(wear>14)breakOff(flank+' skirt',side,delta)
 }else if(zone==='front'&&wear>11)breakOff('front bumper',side,delta)
 else if(zone==='rear'&&wear>7)breakOff('valance',side,delta)
 if(zone==='rear'&&wear>6)breakOff('plate',side,delta)
 if(wear>=14&&(zone==='rear'||zone==='front'))damageGlass(zone==='rear'?1:-1,side)
 if(delta>21||wreck.zones.rear>18)breakOff('spoiler',side,delta)
 wreck.flash=.62;wreck.last=zone.toUpperCase()
}
function showDamage(){
 const value=Math.round(wreck.total)
 $('damage').style.setProperty('--level',value+'%')
 $('damage').style.setProperty('--warn',value<35?'#ffb139':value<70?'#ff762f':'#ff4636')
 $('damage').classList.toggle('hit',wreck.flash>0)
 $('damagePC').textContent=value+'%'
 $('damageArea').textContent=wreck.flash>0?wreck.last:value>=90?'LIMP':value>=60?'POWER ↓':'DAMAGE'
}

function breakOff(name,k,impulse){
 const part=bolted.find(o=>o.name===name)
 if(!part.visible)return
 const mesh=part.clone(),q=part.position
 part.visible=false;wreck.lost++
 eject(mesh,s-q.z,x+q.x,q.y,k,impulse)
}
function eject(mesh,d,l,h,k,impulse){
 scene.add(mesh);mesh.position.copy(pos(d,l,h))
 mesh.rotation.y=-heading(d)
 loose.push({mesh,d,l,h,forward:v*.65,side:k*(1.9+min(5,impulse*.17)),up:2+min(3,impulse*.16),
   spin:new V(k*4.3,2+k*2.7,6.7*k),life:4})
}
function stepDebris(dt){
 for(let i=loose.length-1;i>=0;i--){
   const a=loose[i]
   a.d+=a.forward*dt;a.l+=a.side*dt;a.up-=9.81*dt;a.h+=a.up*dt
   if(a.h<.105){
     a.h=.105;a.up=abs(a.up)>.95?-a.up*.36:0
     const drag=Math.exp(-dt*5)
     a.forward*=drag;a.side*=drag;a.spin.multiplyScalar(drag)
   }
   if(a.h<.111&&a.up<.2){
     // Let long panels come to rest on the asphalt.
     const f=1-Math.exp(-dt*10)
     a.mesh.rotation.x=mix(a.mesh.rotation.x,Math.round((a.mesh.rotation.x-pi/2)/pi)*pi+pi/2,f)
     a.mesh.rotation.z=mix(a.mesh.rotation.z,Math.round(a.mesh.rotation.z/pi)*pi,f)
   }
   a.mesh.position.copy(pos(a.d,a.l,a.h))
   a.mesh.rotation.x+=a.spin.x*dt;a.mesh.rotation.y+=a.spin.y*dt;a.mesh.rotation.z+=a.spin.z*dt
   if((a.life-=dt)<0||a.d<s-80){scene.remove(a.mesh);loose.splice(i,1)}
 }
}

function serviceHint(){
 const remaining=repairAt-s
 return wreck.total>0&&!wreck.repaired&&remaining<165&&remaining>=-9?
   'REPAIR  ↙  LEFT  ·  UNDER 72 KM/H  ·  '+Math.ceil(max(0,remaining))+' M':''
}
function pitStop(){
 if(!wreck.repaired&&abs(s-repairAt)<9&&x< -1&&v<20&&wreck.total>0){
   repairCar();wreck.repaired=true;alertRoad('JUGAAD MOTORS　 /　 GOOD AS NEW',2)
 }
}
const steamCloud=new T.Group()
scene.add(steamCloud)
const mist=texture(64,64,c=>{
 const ramp=c.createRadialGradient(32,32,0,32,32,32)
 ramp.addColorStop(0,'#f3f4f7');ramp.addColorStop(1,'#f3f4f700')
 c.fillStyle=ramp;c.fillRect(0,0,64,64)
})
for(let i=0;i<12;i++)steamCloud.add(new T.Sprite(new T.SpriteMaterial({map:mist,transparent:true,depthWrite:false})))
function steam(home){
 steamCloud.visible=!home&&wreck.total>=60
 if(!steamCloud.visible)return
 align(steamCloud,s,x)
 steamCloud.children.forEach((q,i)=>{
   const a=(elapsed*1.19+i/12)%1
   q.position.set((i%2?1:-1)*(.6+.42*a),.92+1.42*a,-1.72+min(6,v*.27)*a)
   q.scale.setScalar(.44+a*.92)
   q.material.opacity=(1-a)*(.25+.32*sat((wreck.total-60)/40))
 })
}
