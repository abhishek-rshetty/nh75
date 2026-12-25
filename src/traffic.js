// Bounded streams on NH75. Replenish out of sight, including when a player
// sits in a lay-by, so the road still has traffic near the far end of a run.
const roadFlow={cars:null,serial:0,next:0}
const localFleet=[5,1,2,6,0,3,4,1,2,5,6,3,0]
const opposingFleet=[3,2,1,5,6,0,3,1,2,6]
function roadUser(id,d,dir,serial){
 const spec=types[id],fast=!!spec.style&&rnd(serial+13)>.46
 const pace=.86+.29*rnd(serial+119)
 return {id,serial,dir,s:d,x:laneX(d,dir,fast),v:spec.speed*pace,pace,fast,
   change:false,passed:false,cool:0,kick:0,lateral:0}
}
function populateHighway(origin){
 traffic=[];roadFlow.cars=traffic
 roadFlow.serial=0;roadFlow.next=0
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
   if(dir===1&&near<=s-118&&s>135&&v<22&&traffic.length<20){
     const n=roadFlow.serial++
     traffic.push(roadUser(n%2?6:3,s-114,1,n))
   }
 }
}
