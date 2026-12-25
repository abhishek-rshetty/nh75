// Damage is local to one race. A corner scrape should not cost as much as
// bringing two tonnes of moving car to a complete stop.
const wreck={zones:{},total:0,flash:0,last:'',lost:0}
const loose=[],bolted=['left mirror','right mirror','left skirt','right skirt','spoiler','valance','front bumper'].map(name=>player.body.getObjectByName(name))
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
function repairCar(){
 if(wreck.total)for(const {geo,rest,norm} of panels){
   const a=geo.attributes
   a.position.array.set(rest);a.normal.array.set(norm)
   a.position.needsUpdate=a.normal.needsUpdate=true
 }
 for(const part of bolted)part.visible=true
 for(const b of loose)scene.remove(b.mesh)
 loose.length=0
 wreck.zones={front:0,rear:0,left:0,right:0}
 wreck.rub=wreck.rubTime=0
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
 if(delta>21||wreck.zones.rear>18)breakOff('spoiler',side,delta)
 wreck.flash=.62;wreck.last=zone.toUpperCase()
}
function showDamage(){
 const value=Math.round(wreck.total)
 $('damage').style.setProperty('--level',value+'%')
 $('damage').style.setProperty('--warn',value<35?'#ffb139':value<70?'#ff762f':'#ff4636')
 $('damage').classList.toggle('hit',wreck.flash>0)
 $('damagePC').textContent=value+'%'
 $('damageArea').textContent=wreck.flash>0?wreck.last:'DAMAGE'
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
   a.mesh.position.copy(pos(a.d,a.l,a.h))
   a.mesh.rotation.x+=a.spin.x*dt;a.mesh.rotation.y+=a.spin.y*dt;a.mesh.rotation.z+=a.spin.z*dt
   if((a.life-=dt)<0||a.d<s-80){scene.remove(a.mesh);loose.splice(i,1)}
 }
}
