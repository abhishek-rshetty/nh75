// Controlled pairs isolate the effect of driver inputs on the same highway.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
   const page=await browser.newPage({offline:true,viewport:{width:1024,height:576}})
   const errors=[]
   page.on('pageerror',e=>errors.push(String(e)))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-400))})
   await page.addInitScript(()=>{localStorage.nh75detail='0';window.requestAnimationFrame=()=>0})
   await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
   await page.waitForFunction(()=>document.getElementById('loading').hidden,null,{polling:100,timeout:40000})
   const ev=code=>page.evaluate(code)
   await ev(`choose('trial');begin(false);countdown=0;elapsed=2;v=16;s=105;x=laneX(s,1,false)
     function runFor(n){for(let i=0;i<n;i++){elapsed+=.01;moveTraffic(.01)}}
     function rider(){
       traffic=[roadUser(7,s+19,1,0)];traffic[0].v=16;traffic[0].x=x-.6
     }
     rider()`)
   // Allow the rider to ease into the manoeuvre from zero lateral speed.
   const normal=await ev('runFor(90);traffic[0].x')
   await ev('rider()')
   await page.keyboard.press('h')
   const horn=await ev('runFor(90);traffic[0].x')
   assert(horn<normal-.55)
   await ev('runFor(95);rider();sound=false')
   await page.locator('#hornButton').click()
   assert(await ev('traffic[0].heardUntil>elapsed'))
   const results=await ev(`(()=>{
     const pair=fn=>[fn(false),fn(true)]
     const braking=pair(brake=>{
       s=411;v=18;x=laneX(s,1,false);keys.brake=brake
       const car=roadUser(1,s-21,1,7)
       car.fast=false;car.x=x;car.v=18;traffic=[car]
       return chooseLane(car,23,.01).desired
     })
     keys={}
     const cutIn=pair(steer=>{
       s=391;x=-2.48;v=11;vy=steer?-5:0
       const car=roadUser(6,s-17,1,8)
       car.fast=false;car.x=-6.3;car.v=23;traffic=[car]
       return chooseLane(car,24,.01).desired
     })
     vy=0
     const giveWay=pair(block=>{
       s=392;v=44;x=laneX(s,1,true)
       const car=roadUser(1,s+31,1,8)
       car.fast=true;car.x=x;car.v=17;traffic=[car]
       if(block)traffic.push({...roadUser(5,car.s,1,9),v:17})
       runFor(65)
       return car.fast
     })
     const oncoming=pair(intrude=>{
       s=901;v=24;x=intrude?2.25:-2.25
       const car=roadUser(3,s+39,-1,6);traffic=[car]
       runFor(55)
       return [car.x,car.v,!!car.horn]
     })
     s=175;v=0;x=-2.5
     const bus=roadUser(2,270,1,3);traffic=[bus]
     runFor(1100)
     const arrived=[bus.busState,bus.s,bus.x,bus.v]
     s=bus.s-29;v=22;x=laneX(s,1,false);runFor(1200)
     const held=bus.busState
     s=bus.s+80;v=28;runFor(700)
     const departed=[bus.busState,bus.s,bus.x]
     const tanker=roadUser(5,1660,1,5)
     const gradePair=[cruiseSpeed({...tanker,s:130},1),cruiseSpeed(tanker,1)]
     rain=true;skyMode=1
     const wet=cruiseSpeed(tanker,1)
     return {braking,cutIn,giveWay,oncoming,arrived,held,departed,gradePair,wet}
   })()`)
   console.log({normal,horn,...results})
   const {braking,cutIn,giveWay,oncoming,arrived,held,departed,gradePair,wet}=results
   assert(braking[1]<braking[0]-2)
   assert(cutIn[1]<cutIn[0]-4)
   assert.deepEqual(giveWay,[false,true])
   assert(oncoming[1][0]>oncoming[0][0]+.6&&oncoming[1][1]<oncoming[0][1]&&oncoming[1][2]&&!oncoming[0][2])
   assert(arrived[0]==='waiting'&&Math.abs(arrived[1]-332)<.35&&arrived[2]<-9&&arrived[3]===0)
   assert.equal(held,'waiting')
   assert(!departed[0]&&departed[1]>352&&departed[2]>-8)
   assert(wet<gradePair[1]&&gradePair[1]<gradePair[0]*.86)
   const motion=await ev(`(()=>{
 rain=false;skyMode=0
 const o=roadUser(1,280,1,23)
 s=250;v=40;x=laneX(s,1,true);o.x=x;o.fast=true;o.v=19;traffic=[o];keys={}
 let peak=0,peakYaw=0,prev=0,angle=0,back=0,steer=0
 for(let i=0;i<360;i++){
   const d=o.s
   elapsed+=.01;moveTraffic(.01)
   const a=o.yawAngle??-clamp(o.lateral/max(o.v,6),-.21,.21)
   peak=max(peak,abs(o.lateral-prev)/.01);prev=o.lateral
   peakYaw=max(peakYaw,abs(angle-a)*180/pi);angle=a
   back=max(back,d-o.s);steer=max(steer,abs(o.lateral))
 }
 return {peak,peakYaw,back,steer,end:o.x,aim:laneX(o.s,1,false)}
})()`)
   console.log('Lane change',motion)
   assert(motion.peak<4.61&&motion.peakYaw<.21&&motion.back===0)
   assert(motion.steer>1.8&&Math.abs(motion.end-motion.aim)<.08)
   // A vehicle caught in a tight merge must not be moved backwards
   // by the emergency spacing constraint, in either direction.
   assert(await ev(`[1,-1].every(dir=>{
     const car=roadUser(1,510,dir,14),leader=roadUser(5,510+dir*7,dir,17)
     car.fast=false;car.x=leader.x;car.v=14;leader.v=6
     traffic=[car,leader];s=415;x=-2;v=10
     for(let i=0;i<125;i++){
       const previous=car.s
       runFor(1)
       if((car.s-previous)*dir<0)return false
     }
     return true
   })`))
   assert.deepEqual(errors,[])
   console.log('Offline traffic response checks passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
