// Bounded streams on NH75. Replenish out of sight, including when a player
// sits in a lay-by, so the road still has traffic near the far end of a run.
const roadFlow={cars:null,serial:0,next:0}
const localFleet=[5,1,2,6,8,3,4,1,2,9,6,8,3,0,7]
const opposingFleet=[3,8,9,5,6,0,3,7,2,6]
function roadUser(id,d,dir,serial){
 const spec=types[id],fast=!!spec.style&&rnd(serial+13)>.46
 const pace=.86+.29*rnd(serial+119)
 return {id,serial,dir,s:d,x:laneX(d,dir,fast),v:spec.speed*pace,pace,fast,
   change:false,passed:false,cool:0,kick:0,lateral:0}
}
function populateHighway(origin){
 traffic=[];roadFlow.cars=traffic;roadFlow.rearAt=0
 roadFlow.serial=0;roadFlow.next=0;roadFlow.hornUntil=-1
 traffic.push(roadUser(7,origin+46,1,roadFlow.serial++))
 for(const dir of [1,-1]){
   const list=dir>0?localFleet:opposingFleet
   let d=origin+(dir>0?103:83)
   for(let n=0;d<685+origin;n++){
     traffic.push(roadUser(list[n%list.length],d,dir,roadFlow.serial++))
     d+=(dir>0?77:94)+rnd(n*3+dir+72)*59
   }
 }
}
function refreshHighway(dt){
 if(traffic!==roadFlow.cars||!traffic.length)return
 roadFlow.next-=dt
 if(roadFlow.next>0)return
 roadFlow.next=.35
 const end=min(finish+262,s+510)
 for(let i=traffic.length-1;i>=0;i--){
   const o=traffic[i]
   if(o.s<s-128||o.s>s+794||o.s>finish+435)traffic.splice(i,1)
 }
 for(const dir of [1,-1]){
   const list=dir>0?localFleet:opposingFleet
   let far=s+340,near=s-120
   for(const o of traffic)if(o.dir===dir){
     far=max(far,o.s)
     if(o.s<s)near=max(near,o.s)
   }
   if(far<end){
     const n=roadFlow.serial++
     traffic.push(roadUser(list[Math.floor(rnd(n+609)*list.length)],far+77+61*rnd(n+11),dir,n))
   }
   // Faster cars may catch a slower player from behind.
   if(dir===1&&near<=s-118&&s>45&&v<22&&traffic.length<20&&elapsed>=(roadFlow.rearAt||0)){
     roadFlow.rearAt=elapsed+9
     const n=roadFlow.serial++
     traffic.push(roadUser(n%2?6:3,s-114,1,n))
   }
 }
}

// Sample ahead a few times per second, staggered by each driver's position.
// Trucks lose speed on a climb and use lower gears before a steep descent.
function cruiseSpeed(o,dt){
 const spec=types[o.id]
 o.scan=(o.scan||0)-dt
 if(o.scan<=0||o.weather!==skyMode){
   o.scan=.19+.09*rnd(o.serial||0);o.weather=skyMode
   const loaded=o.id===5||o.id===0,coach=o.id===2
   const d=o.s+o.dir*max(14,o.v*1.65)
   const slope=o.dir*grade(o.s),drop=max(0,-o.dir*grade(d))
   const hill=1-(loaded?.51:coach?.34:.16)*sat(slope*9)
   const engineBrake=1-(loaded?.27:coach?.215:.085)*sat(drop*10)
   const bend=max(abs(curv(o.s)),abs(curv(d)))
   const corner=sqrt((loaded?1.72:coach?2.27:3.36)/max(.0001,bend))
   const visibility=rain?(isBike(o.id)?.74:.85):skyMode===2?.8:1
   o.cruise=min(corner,spec.speed*(o.pace||1)*min(hill,engineBrake))*visibility
 }
 return o.cruise
}

// Scan the actual manoeuvre rather than relying on fixed kilometre markers.
// Traffic may use the inner lane on a divided road. Crossing the centre line
// needs clear sight, a closing-speed gap and somewhere to merge back.
function passingSpace(o,lane,seconds,crossing,returning=false){
 const end=o.s+o.dir*seconds*max(o.v,types[o.id].speed)
 if(crossing){
   if(o.dir<0||end>=finish-18||skyMode===2||rain&&end-o.s>54)return false
   for(let d=o.s;d<=end+16;d+=10){
     if(median(d)>0||wide(d)>.25||isCrossing(d)||abs(curv(d))>.0033||d>1820&&d<2020)return false
   }
 }else if(!returning&&wide(end)<.85)return false
 const clearOf=(d,l,speed,margin)=>{
   if(abs(l-lane)>2.29)return true
   const now=(d-o.s)*o.dir,later=now+(speed*o.dir-o.v)*seconds
   return min(now,later)>margin||max(now,later)<-margin
 }
 // Account for a player already steering into the gap.
 if(!clearOf(s,x,v,16)||!clearOf(s,x+clamp(vy*.53,-2.9,2.9),v,14))return false
 if(rival&&!rival.finished&&!clearOf(rival.s,rival.x,rival.v,14))return false
 for(const b of traffic){
   if(b===o)continue
   if(crossing&&b.dir!==o.dir&&b.s>o.s-10&&b.s<end+b.v*seconds+28)return false
   if(returning&&b===o.target&&abs(b.s-o.s)>10+types[b.id].len*.5)continue
   if(!clearOf(b.s,b.x,b.dir*b.v,10+types[b.id].len/2))return false
 }
 return true
}
// Only drivers within earshot on our carriageway get the request. The
// decision still belongs to each driver, including when audio is muted.
function soundHorn(){
 if(!ghat||mode!=='race'||countdown||elapsed<roadFlow.hornUntil+.36)return
 roadFlow.hornUntil=elapsed+.31
 beep('hornLow',.17,.36);beep('hornHigh',.129,.34)
 for(const o of traffic){
   const ahead=o.s-s
   if(ahead<1||ahead>52||abs(o.x-x)>3.3||o.dir<0&&median(o.s)>0)continue
   o.heardUntil=elapsed+1.75
 }
}
// A threat is based on relative motion. An approaching driver reacts only
// when our paths are closing, and never tries to dodge through other traffic.
function driverResponse(o,aim,desired,dt){
 const spec=types[o.id],ahead=o.s-s,delta=x-o.x
 const heard=o.heardUntil>elapsed
 const closing=v-o.dir*o.v,span=spec.w*.5+1.15
 // A following driver's separation and closing speed both have the
 // opposite sign to those of the car ahead.
 const horizon=clamp(abs(ahead)/max(1,abs(closing)),0,.62)
 const projected=delta+clamp(vy*horizon,-2.8,2.8)
 const overlap=min(abs(delta),abs(projected))<span+.38
 o.urgent=false
 if(o.dir<0&&ahead>0&&ahead<max(heard?52:38,closing*1.68)&&overlap&&median(o.s)===0){
   o.avoid=.75
   o.urgent=true
   desired=min(desired,max(3,(ahead-spec.len*.5-4)*.19))
   if(!o.horn){o.horn=true;beep('horn',.138,.42)}
 }
 if(o.dir>0&&ahead<0&&ahead> -76&&overlap){
   const gap=-ahead-spec.len*.5-2.35
   const relative=max(0,o.v-v)
   // Anticipate a cut-in and the brake lights of the player in front.
   const reserve=3+o.v*(rain?1.14:.82)+relative*relative/15
   o.urgent=gap<reserve&&(keys.brake||relative>3.5)
   desired=min(desired,max(0,v+(gap-reserve)*.67-(keys.brake?3.4:0)))
 }
 if(o.dir>0&&ahead>0&&ahead<max(heard?52:28,closing*2.12)&&!o.change&&overlap&&(closing>5||heard)){
   if(o.fast&&wide(o.s)>.9&&passingSpace(o,laneX(o.s,1,false),1.8,false)){
     o.giveWay??=heard?.24:.42
   }else if(!o.fast&&delta>-.23)o.avoid=heard?1.1:.66
 }
 if(o.giveWay!==undefined){
   const slow=laneX(o.s,1,false)
   if(!passingSpace(o,slow,1.5,false)||o.change||wide(o.s)<.9)delete o.giveWay
   else{
     o.blink=-1;o.giveWay-=dt
     if(o.giveWay<=0){o.fast=false;aim=slow;o.retry=3;delete o.giveWay}
   }
 }
 if(o.avoid>0&&!o.change){
   o.avoid-=dt
   const edge=half(o.s)-spec.w*.5-.31
   const shift=o.dir<0?1.38:isBike(o.id)?1.01:.69
   const away=-o.dir*min(edge,abs(aim)+shift)
   const room=traffic.every(b=>b===o||abs(b.s-o.s)>(spec.len+types[b.id].len)*.5+6||
     abs(b.x-away)>(spec.w+types[b.id].w)*.5+.27)
   if(room&&abs(away-x)>abs(aim-x))aim=away
 }
 return {aim,desired}
}
// Integrate steering on the physics clock. Bound lateral acceleration on
// entry and leave enough distance to settle into the destination lane.
function steerDriver(o,aim,dt,priority=false){
 const delta=aim-o.x
 const limit=priority?8.6:o.urgent?10:isBike(o.id)?5.5:types[o.id].len>7?3.1:4.6
 const cap=min(priority?4.6:o.urgent?3.8:2.65,o.v*.41)
 const target=Math.sign(delta)*min(cap,abs(delta)*3.5,sqrt(1.52*limit*abs(delta)))
 const rate=o.steerRate||0
 o.steerRate=rate+clamp(target-rate,-limit*dt,limit*dt)
 const yaw=-clamp((o.dir||1)*o.steerRate/max(o.v,6),-.24,.24)
 o.yawAngle=mix(o.yawAngle||0,yaw,1-Math.exp(-dt*10))
 if(isBike(o.id)){
   const bankTarget=clamp(-curv(o.s)*o.v*o.v*.068-o.steerRate*.057,-.39,.39)
   o.lean=mix(o.lean||0,bankTarget,1-Math.exp(-dt*6.5))
 }
 return o.steerRate*dt
}
function chooseLane(o,desired,dt){
 const spec=types[o.id],dual=wide(o.s)>.87
 let home=laneX(o.s,o.dir,o.fast)
 if(isBike(o.id))home-=o.dir*(.63+.16*sin(o.s/15+o.serial))
 const inner=dual?laneX(o.s,o.dir,true):-home
 let lead=null,gap=110
 for(const b of traffic){
   if(o===b||b.dir!==o.dir)continue
   const distance=(b.s-o.s)*o.dir
   const margin=(spec.w+types[b.id].w)*.5+.32
   const converging=abs(o.x-b.x+((o.steerRate||0)-(b.steerRate||0))*.76)<margin
   if(distance>0&&distance<gap&&(abs(o.x-b.x)<margin||converging)){
     lead=b;gap=distance
   }
 }
 if(o.id===2&&o.dir===1){
   const plan=busPlan(o,home,desired,dt)
   if(plan){
     if(lead)plan.desired=min(plan.desired,max(0,lead.v+(gap-(spec.len+types[lead.id].len)*.5-4-o.v*.7)*.75))
     if(s>o.s&&s-o.s<56&&abs(o.x-x)<2.5)plan.desired=min(plan.desired,max(0,v+(s-o.s-11-o.v*.9)*.8))
     return {...plan,lead}
   }
 }
 const user=(s-o.s)*o.dir
 const behind=o.dir===1&&user>0&&user<62&&abs(x-o.x)<spec.w*.5+1.28
 // A slow player is a potential pass target too. Track their current position
 // throughout the manoeuvre, even if they accelerate during the signal.
 const followPlayer=behind&&user<gap
 const targetGap=followPlayer?user:gap,leaderSpeed=followPlayer?v:lead?.v
 o.retry=(o.retry||0)-dt
 if(!o.change&&!(o.heardUntil>elapsed)&&o.retry<=0&&targetGap>13&&targetGap<47&&desired>leaderSpeed+3&&
    (followPlayer||abs(user)>17)&&(!dual||!o.fast)&&(spec.style||o.id===2||isBike(o.id))){
   o.retry=.56
   const seconds=dual?2.5:2.2+(targetGap+11)/(desired-leaderSpeed)
   if(seconds<7.2&&passingSpace(o,inner,seconds,!dual)){
     o.change=true;o.target=followPlayer?null:lead;o.crossing=!dual;o.signal=.52;o.timeOut=seconds+3
   }
 }
 if(o.change){
   o.timeOut-=dt;o.signal-=dt
   const passed=(o.s-(o.target?.s??s))*o.dir>11+(o.target?types[o.target.id].len*.5:2.35)
   const blocked=o.signal>0&&(o.heardUntil>elapsed||!passingSpace(o,inner,1.8,o.crossing))
   const abort=o.crossing&&(dual||median(o.s+28)>0||traffic.some(b=>b.dir!==o.dir&&b.s>o.s&&b.s-o.s<(o.v+b.v)*2.7))
   if(blocked||(passed||abort||o.timeOut<0||!dual&&!o.crossing)&&passingSpace(o,home,1,false,true)){
     o.change=false;o.target=null;o.retry=2
   }
 }
 const aim=o.change&&o.signal<=0&&(dual||o.crossing)?inner:home
 o.blink=o.change?1:abs(o.x-home)>.85?Math.sign((home-o.x)*o.dir):0
 if(lead){
   const space=gap-(spec.len+types[lead.id].len)*.5
   desired=min(desired,max(0,lead.v+(space-3.4-o.v*(rain||skyMode===2?1.05:.68))*.77))
 }
 return {...driverResponse(o,aim,desired,dt),lead}
}

// Lamps belong to the pooled instance, not the shared vehicle materials.
const lampBloom=texture(64,64,g=>{
 const a=g.createRadialGradient(32,32,0,32,32,32)
 a.addColorStop(0,'#fff');a.addColorStop(.23,'#ffffff88');a.addColorStop(1,'#ffffff00')
 g.fillStyle=a;g.fillRect(0,0,64,64)
})
const hotBrake=flat(0xff3620),hotTurn=flat(0xffbb14)
function lampSprite(group,col,x,y,z,size){
 const lamp=new T.Sprite(new T.SpriteMaterial({color:col,map:lampBloom,depthWrite:false,blending:T.AdditiveBlending}))
 lamp.scale.set(size,size*.78,1);lamp.position.set(x,y,z);group.add(lamp)
 return lamp
}
function fitRoadLamps(model,id){
 const spec=types[id],coach=id===2||id===5,d=spec.len/2
 const stop=new T.Group(),turn=new T.Group(),beams=new T.Group()
 model.add(stop,turn,beams)
 const bike=isBike(id),autoCab=id===8,tail=bike?.943:autoCab?1.34:d+.104,nose=bike?.814:autoCab?1.184:d+.124
 const rear=autoCab?.62:bike?.794:spec.style?spec.rear-.123:coach?.786:.734
 const front=autoCab?.693:bike?.91:spec.style?spec.front-.084:.866
 const outer=autoCab?.499:bike?.054:spec.w*(coach?.39:.367)
 for(const side of [-1,1]){
   const X=side*outer
   lampSprite(stop,0xff2713,X,rear,tail+.02,bike?.42:.77)
   box(stop,hotBrake,X,rear,tail,bike?.095:.174,.063,.029)
   lampSprite(beams,0xfff1cd,autoCab?side*.384:X,front,-nose-.02,bike?.65:1.01)
 }
 if(spec.style)box(stop,hotBrake,0,spec.rear+.135,d-.52,.41,.037,.046)
 for(const end of [-1,1]){
   const y=autoCab?(end<0?.816:.752):end<0?front-.041:rear-.044
   const Z=autoCab?(end<0?-1.166:1.342):bike?(end<0?-.753:.907):end*(d+.124),X=bike?.185:autoCab&&end<0?.422:outer
   box(turn,hotTurn,X,bike?y+.032:y,Z,bike?.065:.147,.057,.037)
   lampSprite(turn,0xff9c12,X,y,Z+end*.034,bike?.39:.67)
 }
 return {stop,turn,beams}
}
function animateTraffic(m,o,far){
 if(o.serial===undefined){if(m.roadLamps)for(const lamp of Object.values(m.roadLamps))lamp.visible=false;return}
 if(isBike(o.id))m.rotateZ(o.lean||0)
 m.rotateY(o.yawAngle||0)
 if(far)return
 const lamps=m.roadLamps??=fitRoadLamps(m,o.id)
 lamps.stop.visible=o.braking>0||o.busState==='waiting'
 lamps.turn.visible=!!o.blink&&(elapsed*1.61+o.serial*.13)%1<.57
 lamps.turn.scale.x=o.blink<0?-1:1
 lamps.beams.visible=rain||skyMode===2||o.s>1830&&o.s<2000
}
