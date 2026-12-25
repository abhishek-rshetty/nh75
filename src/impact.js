// Damage is local to one race. A corner scrape should not cost as much as
// bringing two tonnes of moving car to a complete stop.
const wreck={zones:{},total:0,flash:0,last:'',lost:0}
const loose=[],bolted=['left mirror','right mirror','left skirt','right skirt','spoiler','valance','front bumper'].map(name=>player.body.getObjectByName(name))
function repairCar(){
 for(const part of bolted)part.visible=true
 for(const b of loose)scene.remove(b.mesh)
 loose.length=0
 wreck.zones={front:0,rear:0,left:0,right:0}
 wreck.turn=wreck.spin=wreck.total=wreck.flash=wreck.lost=0;wreck.last=''
}
function hurt(zone,side,delta){
 if(delta<1.2)return
 const loss=min(44,(delta-1)**1.42*.53)
 wreck.zones[zone]=min(100,wreck.zones[zone]+loss)
 wreck.total=min(100,wreck.total+loss)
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
