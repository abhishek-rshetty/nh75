let focusCharge=100,focusing=false,focusLock=false
let driftMeters=0,driftTotal=0,driftClean=true
let draft=0,closeCalls=0,sliding=false
let countdown=0,launchTime=0,launchHeld=false,perfect=false
let mode='home',s,x,v,vy,elapsed,steer,acc,roll,slip,bump,hits,passed,energy,boost,hitTime,notice,noticeTime,traffic,keys={},pointers={},best=0,auto=false,sound=true,haptic=true,ac,master,fx={},yaw=0

function audioStart(){
if(!sound)return
if(ac){ac.resume();return}
try{
ac=new AudioContext();master=ac.createGain();master.connect(ac.destination);master.gain.value=.46
let buf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),a=buf.getChannelData(0)
for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
for(let [id,f,type] of [['siren',620,'sine'],['ev',160,'sine'],['motor',90,'triangle'],['rain',4300],['wind',580],['gravel',2900],['skid',890],['impact',155],['pass',240],['passingEngine',105,'triangle'],['hornLow',410,'sawtooth'],['hornHigh',505,'sawtooth'],['horn',357,'sawtooth']]){
let src=type?ac.createOscillator():ac.createBufferSource(),gain=ac.createGain(),filter=ac.createBiquadFilter()
if(type){src.type=type;src.frequency.value=f}else{src.buffer=buf;src.loop=true}
filter.type=id==='skid'?'bandpass':'lowpass';filter.frequency.value=type?1350:f;filter.Q.value=id==='skid'?9:1
gain.gain.value=0;src.connect(filter);filter.connect(gain)
let pan
if(ghat&&(id==='pass'||id==='passingEngine')&&ac.createStereoPanner){
 pan=ac.createStereoPanner();gain.connect(pan);pan.connect(master)
}else gain.connect(master)
src.start();fx[id]={src,gain:gain.gain,pan}}
}catch{sound=false}}
function updateAudio(){
if(!master)return
let n=ac.currentTime,k=v/51
master.gain.setTargetAtTime(sound&&mode==='race'?(focusing?.31:.49):0,n,.035)
if(mode!=='race'||!sound)return
for(let id of ['ev','motor'])fx[id].src.frequency.setTargetAtTime((id==='ev'?1:.48)*(100+k*624+acc*3),n,.045)
fx.siren.src.frequency.setTargetAtTime(715+205*sin(elapsed*5.6),n,.04)
fx.siren.gain.setTargetAtTime(chase&&!chase.escaped&&!countdown?.106*sat(1-chaseGap()/85):0,n,.08)
let near=100,closest
for(const o of traffic){
 const d=ghat?Math.hypot(s-o.s,x-o.x):abs(s-o.s)
 if(d<near){near=d;closest=o}
}
if(ghat){
 let volume=0
 if(closest&&near<46){
   const pitch=isBike(closest.id)?182:closest.id===8?146:types[closest.id].len>7?57:94
   const approach=(v-closest.v*closest.dir)*(closest.s-s)/max(1,near)
   const pan=clamp((closest.x-x)/max(3,near*.63),-1,1)
   for(const id of ['pass','passingEngine'])fx[id].pan?.pan.setTargetAtTime(pan,n,.046)
   fx.passingEngine.src.frequency.setTargetAtTime(pitch*(.71+closest.v*.024)*343/(343-approach),n,.042)
   volume=.139*sat(1-near/46)**2*min(1,.22+closest.v*.06)
 }
 fx.passingEngine.gain.setTargetAtTime(volume,n,.067)
}
for(let [id,f] of Object.entries({rain:rain?.086:0,ev:k*.065,motor:k*.056,wind:k*k*.36,skid:slip*.53,gravel:k*(gravel()?.16:.009),pass:.42*sat(1-near/23)}))fx[id].gain.setTargetAtTime(f,n,.038)
}
function beep(id,level,time){if(sound&&fx[id]){let n=ac.currentTime,g=fx[id].gain;g.cancelScheduledValues(n);g.setValueAtTime(level,n);g.exponentialRampToValueAtTime(.0001,n+time)}}
const sparks=[]
let sparkCursor=0
for(let i=0;i<42;i++){const o=box(scene,i%3?amber:led,0,0,0,.025,.022,.11);o.visible=false;sparks.push(o)}
function shower(side,station,count){
 for(let i=0;i<count;i++){
   const o=sparks[sparkCursor++%sparks.length]
   o.visible=true;o.position.copy(pos(s+station,x+side*.94,.37))
   const dir=new V(-side*Math.random()*3,Math.random()*4.7,.6+Math.random()*6)
   dir.applyAxisAngle(new V(0,1,0),-heading(s))
   o.userData={dir,life:.1+Math.random()*.33}
   o.lookAt(o.position.clone().add(dir))
   o.scale.z=.08+Math.random()*.25
 }
}
function alertRoad(str,dur=.86){notice=str;noticeTime=dur}
function crash(label,severity,side,delta=severity*18){
 const zone=label==='HEAD-ON'||label==='REAR-END'||label==='BARRICADE'?'front':label==='REAR CONTACT'?'rear':side<0?'left':'right'
 if(hitTime<=0||delta>10)hurt(zone,side,delta)
 if(delta>=13&&wreck.slow<=0&&hitTime<=0){
   wreck.slow=.45;wreck.snap=elapsed+.078
 }
if(sliding)driftClean=false
if(hitTime>0)return
hitTime=.8;bump=.14+severity*.53;hits++;alertRoad(label);beep('impact',severity*2+.36,.52)
if(haptic)try{let ms=Math.round(severity*75+18);navigator.vibrate?.(ms)}catch{}
shower(side,zone==='front'?2.14:zone==='rear'?-2.14:-.51,Math.ceil(6+severity*24))
}
function reset(){
repairCar()
focusCharge=100;focusing=focusLock=false;driftMeters=driftTotal=0;driftClean=true;draft=closeCalls=0;sliding=false;countdown=2.4;launchTime=0;launchHeld=perfect=false
s=v=vy=elapsed=steer=acc=roll=bump=hits=passed=slip=hitTime=noticeTime=yaw=0;x=laneX(0,1,false);energy=50;boost=false;notice='';traffic=[];keys={};pointers={}
if(ghat)populateHighway(0)
else{
const outbound=Math.ceil(finish/165),inbound=Math.ceil(finish/65)
for(let i=0;i<outbound+inbound;i++){
let dir=i<outbound?1:-1,j=i<outbound?i:i-outbound,z=dir===1?154+j*165:130+j*167+45*sin(j*13),id=dir===1?[5,6,2,1,5,3,0,5,1,2,6,5,0,1,4,3,2,1,0][j%19]:[1,2,3,0,5,6,3][j%7]
traffic.push({s:z,id,dir,v:types[id].speed,x:laneX(z,dir,!!types[id].style),fast:!!types[id].style,change:false,passed:false,cool:0})}
}
for(let o of sparks)o.visible=false}
reset()
function gravel(){return ghat&&s>800&&s<1500&&x> -half(s)||x< -leftWidth(s)+.62||x>half(s)-.62}
const vehicleKg=[6700,1010,11200,2030,3200,23800,1080,195,600,275]
// Resolve penetration every physics step. Cooldowns only suppress repeat effects.
function resolveContact(o,dx,dz,span,limit,dt){
 const side=dx>=0?1:-1
 // Solve the impulse along the contact normal, using approximate loaded kg.
 // The player and traffic have independent longitudinal and lateral speeds.
 const relative=v-o.v*o.dir
 const fraction=vehicleKg[o.id]/(vehicleKg[o.id]+2110)
 const lateral=(vy-(o.lateral||0))*side
 const sideDepth=span-abs(dx),endDepth=limit-abs(dz)
 const flank=sideDepth<endDepth||abs(dx)>span*.8
 const fresh=o.cool<=0
 o.passed=true;o.cool=.3
 if(flank){
   const kick=max(0,lateral)*1.21*fraction
   const scrape=min(3.3,abs(relative)*.054)
   x-=side*(sideDepth+.008)
   vy-=side*kick
   o.kick=clamp((o.kick||0)+side*(1-fraction)*max(0,lateral),-5,5)
   if(fresh){
     v=max(0,v-scrape-.19*kick)
     const delta=kick+scrape*1.42
     if(delta>1.2)crash('SIDESWIPE',sat(delta/12),side,delta)
     wreck.spin-=side*clamp(dz/2,-1,1)*kick*.16
   }
   return
 }
 const front=dz>=0,sign=front?1:-1
 const closing=max(0,relative*sign)
 const overlap=sat(1-abs(dx)/span)
 const impulse=closing*(1.08-.06*sat(closing/20))*(.68+.32*overlap)
 const loss=impulse*fraction
 if(front&&o.dir>0)s=max(sprint?focusStart:0,o.s-limit-.012)
 else o.s=s+sign*(limit+.012)
 if(o.dir<0&&front){
   // Forward-only racer. Separate a stopped head-on pair towards open road.
   // Oncoming traffic keeps right. Always release towards the left lane.
   x=max(-leftWidth(s)+.99,x-dt*4.4)
   o.v=max(0,o.v-impulse*(1-fraction))
   v=max(0,v-loss)
   if(!fresh){v=0;o.v=0}
 }else{
   v=clamp(v-sign*loss,0,57)
   o.v=max(0,o.v+sign*o.dir*impulse*(1-fraction))
 }
 if(fresh&&closing>1.2){
   const offset=clamp(dx/span,-1,1)
   vy-=clamp(offset*loss*.53,-6,6)
   o.kick=clamp(offset*impulse*(1-fraction)*.46,-5,5)
   wreck.spin-=sign*offset*min(3,loss*.15)
   crash(!front?'REAR CONTACT':o.dir<0?'HEAD-ON':'REAR-END',sat(loss/23),side,loss)
 }
}
function resolveEdge(dt){
 const m=median(s)
 if(m>0&&x> -m-.961){
   const lateral=max(0,vy)
   x=-m-.961;vy=-lateral*.21
   if(lateral>1.62&&v>2)crash('CENTRE KERB',sat(lateral/10),1,lateral*.73)
   v=max(0,v-lateral*.33-.09*v*dt)
   return
 }
 const side=x<0?-1:1
 const width=side<0?leftWidth:half
 const edge=width(s)-.98
 if(abs(x)<=edge)return
 // Narrowing shoulders increase the speed normal to the barrier.
 const slope=(width(s+.5)-width(s-.5))
 const normal=max(0,side*vy-slope*v)
 x=side*edge
 vy=side*clamp(slope*v-normal*.26,-9,9)
 const work=ghat&&s>=800&&s<1500
 v=max(0,v-normal*(work?.86:.58)-dt*v*.15)
 if(v>5){
   wreck.rub+=v*dt
   if(wreck.rub>1.3){shower(side,-1.2,4);wreck.rub-=1.3}
   if(wreck.rubTime<=0){
     wreck.rubTime=.21;beep('skid',.15,.14)
     if(normal<1.1)hurt(side<0?'left':'right',side,1.29+v*.027)
   }
 }
 if(normal>1.1&&v>2)crash(work?'BARRIER':'GUARDRAIL',sat(normal/10),side,normal)
}
function moveTraffic(dt){
if(ghat)refreshHighway(dt)
for(let o of traffic){
if(o.s<s-(ghat?128:90)||o.s>finish+450&&o.dir>0)continue
let spec=types[o.id],lane=laneX(o.s,o.dir,o.fast)
let desired=ghat?cruiseSpeed(o,dt):spec.speed*(1-(o.id===0?.31:.16)*sat(grade(o.s)*o.dir*9))
if(finish>3000&&o.s>s+530){
 o.s+=o.v*o.dir*dt;o.x=lane
 continue
}
let lead=null
if(ghat){
 const plan=chooseLane(o,desired,dt)
 lane=plan.aim;desired=plan.desired;lead=plan.lead
}else{
let gap=150
for(let b of traffic){
if(o===b)continue
let d=(b.s-o.s)*o.dir
if(b.dir!==o.dir)continue
if(wide(o.s)>.77&&wide(b.s)>.77&&o.fast!==b.fast)continue
if(!b.change&&d>0&&d<gap){gap=d;lead=b}
}
let user=(s-o.s)*o.dir
if(o.dir===1&&user>0&&user<42&&abs(x-o.x)<2.35&&!o.change)desired=min(desired,max(0,v+(user-13)*.7))
if(!o.change&&lead)desired=min(desired,max(0,lead.v+(gap-(spec.len+types[lead.id].len)*.5-5-o.v*.45)*.72))
}
const previousX=o.x,previousV=o.v,previousS=o.s
const pull=ghat?(o.id===5?1.03:o.id===2||o.id===0?1.52:2.8):2.8
if(ghat){
 const demand=clamp((desired-o.v)*3.8,-(o.urgent?10:7),pull)
 const jerk=(o.urgent?48:o.busState==='approach'?22:12)*dt
 const acceleration=o.acceleration||0
 o.acceleration=acceleration+clamp(demand-acceleration,-jerk,jerk)
 o.v=max(0,o.v+o.acceleration*dt)
 if(desired===0&&o.v<.05)o.v=0
}else o.v+=clamp(desired-o.v,-7*dt,pull*dt)
o.s+=o.v*o.dir*dt
o.x+=ghat?steerDriver(o,lane,dt):clamp(lane-o.x,-3*dt,3*dt)
if(o.kick){
 o.x=clamp(o.x+o.kick*dt,-leftWidth(o.s)+spec.w*.5,half(o.s)-spec.w*.5)
 o.kick*=Math.exp(-dt*2.8)
}
const island=median(o.s)
if(island>0)o.x=-o.dir*max(-o.dir*o.x,island+spec.w*.5+.08)
o.lateral=clamp((o.x-previousX)/dt,-6,6)
// A stopped leader can consume the full braking distance after a crash.
if(lead&&abs(lead.x-o.x)<(spec.w+types[lead.id].w)*.5+.15){
 const spacing=(spec.len+types[lead.id].len)*.5+.65
 if((lead.s-o.s)*o.dir<spacing){
   // Hold a newly blocked car at its current station instead of
   // teleporting it backwards when two streams converge.
   const free=(lead.s-previousS)*o.dir-spacing
   o.s=ghat?previousS+o.dir*max(0,free):lead.s-o.dir*spacing
   o.v=min(o.v,lead.v)
 }
}
if(ghat)o.braking=o.v<previousV-1.5*dt?.43:max(0,(o.braking||0)-dt)
o.cool-=dt
let dz=o.s-s,dx=o.x-x,limit=spec.len*.5+2.34,span=1+spec.w/2
if(o.dir<0&&dz<40&&dz>30&&abs(dx)<span+.4&&!o.horn){beep('horn',.12,.4);o.horn=true}
if(abs(dz)<limit&&abs(dx)<span)resolveContact(o,dx,dz,span,limit,dt)
if(abs(dz)<limit&&!o.passed&&v>18&&abs(dx)>span&&abs(dx)<span+.82)o.close=true
if(dz< -limit&&o.close&&!o.passed){
 o.close=false;closeCalls++;energy=min(100,energy+13);alertRoad('CLOSE CALL　+13 BOOST')
}
if(dz< -limit&&!o.passed&&o.dir===1){o.passed=true;passed++;energy=min(100,energy+5)}
}}
// Drain on wall time. Movement, traffic, rivals and event clocks slow together.
function advance(dt){
 if(!keys.focus)focusLock=false
 focusing=!!keys.focus&&!focusLock&&!countdown&&v>8&&focusCharge>0
 focusCharge=clamp(focusCharge+dt*(focusing?-32:v>21?3.8:0),0,100)
 if(!focusCharge)focusLock=true
 const speed=wreck.slow>0?.32:focusing?.43:1
 wreck.slow=max(0,wreck.slow-dt)
 tick(dt*speed)
}
function tick(dt){
if(countdown>0){
 const prev=countdown
 countdown=max(0,countdown-dt)
 if(!keys.gas)launchHeld=false
 else if(prev>.48)launchHeld=true
 if(!countdown){
   perfect=!!keys.gas&&!launchHeld&&!keys.brake&&!auto
   if(perfect){v=6;energy+=20}
   launchTime=.75;beep('ev',.22,.28)
 }else if(Math.ceil(prev/.8)!==Math.ceil(countdown/.8))beep('motor',.18,.16)
 return
}
launchTime-=dt
wreck.spin=clamp(wreck.spin,-3,3)*Math.exp(-dt*4.2)
wreck.turn=clamp((wreck.turn+wreck.spin*dt)*Math.exp(-dt*3.35),-.45,.45)
wreck.rubTime-=dt
stepDebris(dt)
wreck.flash=max(0,wreck.flash-dt)
elapsed+=dt;noticeTime-=dt;hitTime-=dt;bump*=Math.exp(-6*dt)
let rough=gravel(),brake=keys.brake,throttle=(auto||keys.gas)&&!brake,old=v
boost=wreck.total<90&&!!keys.boost&&energy>.1&&!brake
const tow=o=>o.dir>0&&o.s-s>types[o.id].len*.5+3&&o.s-s<28&&abs(x-o.x)<1.6
draft=clamp(draft+dt*(v>12&&(traffic.some(tow)||rival&&tow(rival))?1.8:-3),0,1)
sliding=!!keys.slide&&v>9&&!!(keys.left||keys.right)
let power=brake?-14:boost?8.7:throttle?6.60-.049*v-.00121*v*v:-2.6
// A damaged driveline still gets you to the next service point.
if(power>0)power*=1-.46*ease((wreck.total-30)/70)
if(wreck.total>=90&&v>24)power=min(power,-3.8)
if(sliding){
 power-=9.5
 driftMeters+=v*dt
 if(hitTime>0)driftClean=false
}else if(driftMeters){
 if(driftClean&&driftMeters>=6){
   const award=min(22,Math.round(driftMeters*.75))
   energy=min(100,energy+award);driftTotal+=driftMeters
   alertRoad('CLEAN DRIFT　+'+award+' BOOST',1.1)
 }
 driftMeters=0;driftClean=true
}
v=clamp(v+(power-9.81*grade(s)-(rough?.87:0))*dt,0,boost?57:max(51.39,v-dt*4))
energy=clamp(energy+dt*(boost?-31:draft>.7&&!brake?11:brake&&v>3?22:!throttle&&v>3?7:.42),0,100)
let input=Number(!!keys.right)-Number(!!keys.left)
steer+=(input-steer)*min(1,dt*(sliding?15:input?9:13))
let curve=curv(s),force=curve*v*v,grip=(rough?7.6:12.2)*(sliding?1.38:1)*(brake?.92:1),assist=clamp(force,sliding?-13:-8,sliding?13:8)
grip*=1-.24*sat((wreck.zones.left+wreck.zones.right)/62)
let target=wreck.turn*v*.64+steer*min(sliding?10:7.6,v*.7)/(1+v*.009),need=(target-vy)*4.5+assist
const merge=x> -1.9?returnToLeft(s):0
if(merge>0)need=mix(need,-min(18,(x+2)*4)-vy*4,sat(merge*3.25))
let lateral=clamp(need,-grip,grip)
slip=sliding?.86:sat((abs(need)-grip)/18)*sat(v/15)
vy=clamp(vy+(lateral-force)*dt,-13,13)*min(1,v*.56)
x+=vy*dt;s=min(sprint?focusEnd:finish,s+v*dt)
moveTraffic(dt)
stepEvent(dt)
resolveEdge(dt)
pitStop()
acc+=((v-old)/dt-acc)*min(1,dt*7);roll+=(-lateral*.005-roll)*min(1,dt*8)
yaw+=((sliding?steer*.34:0)+clamp(atan2(vy,max(10,v)),-.235,.235)-yaw)*min(1,dt*9)
for(const o of sparks)if(o.visible){
 o.position.addScaledVector(o.userData.dir,dt);o.userData.dir.y-=14*dt
 if((o.userData.life-=dt)<0)o.visible=false
}
if(mode==='race'&&s>=(sprint?focusEnd:finish)){
 finishEvent()
 if((eventId==='tour'?tourClear:!chase||chase.escaped)&&(!best||elapsed<best)){
   best=elapsed
   try{localStorage[recordKey]=best}catch{}
 }
 state('end')
}
}
