// Special vehicles share the road coordinates and contact solver with traffic.
const scaleCourse=d=>Math.round(d*finish/3000)
const cameras=[435,995,1530,2110,2800].map(scaleCourse)
const radarRecord=ghat?'nh75Trap'+(finish===3000?'':finish):'nh75Trap.'+district
let readings=[],trapBest=0
const trapTotal=()=>readings.reduce((sum,n)=>sum+n,0)
function loadTrap(){
 try{trapBest=Number(localStorage[radarRecord])||0}catch{trapBest=0}
}
function gantry(d,text,color){
 const g=new T.Group()
 scene.add(g);align(g,d,0)
 const w=half(d)+.6
 for(const x of [-w-bayWidth(d),w]){
   box(g,steel,x,3,0,.21,6,.21)
   box(g,flat(color),x,4,0,.26,3,.26)
 }
 box(g,black,-bayWidth(d)/2,5.92,0,2*w+bayWidth(d),.32,.32)
 const sign=texture(1024,128,c=>{
   c.fillStyle=color;c.fillRect(0,0,1024,128)
   c.fillStyle='#141617';c.font='italic 900 78px Arial';c.textAlign='center'
   c.fillText(text,512,93)
   for(let i=0;i<6;i++)for(let j=0;j<4;j++)if((i+j)%2===0){
     c.fillRect(i*32,j*32,32,32);c.fillRect(832+i*32,j*32,32,32)
   }
 })
 mesh(g,new T.PlaneGeometry(9.6,1.2),flat(0xffffff,{map:sign})).position.set(0,5.94,.2)
 return g
}
const traps=cameras.map((d,i)=>gantry(d,'RADAR   /   0'+(i+1),'#ffb740'))
const arches=[finish,focusEnd].map(d=>gantry(d,'FINISH','#fff1d0'))
let rival=null,verdict=''
function raceCar(col){
 const race=col===0x00acc2
 const {car,body}=compactVehicle(3,col,race?(ghat?'TARA':city?'DEV':'RIA'):'PATROL')
 scene.add(car)
 if(race){
   for(const side of [-1,1])box(car,black,side*.65,1.28,2.12,.048,.32,.101)
   box(car,graphite,0,1.45,2.12,1.88,.063,.29)
 }
 return {car,body}
}
const challenger=raceCar(0x00acc2)
challenger.body.color.setHex(city?0xffad11:ghat?0x00acc2:0x6c48ef)
// Each sector has a breakaway barricade. The striped panel marks the closed lane.
const blocks=[570,1450,2610].map(scaleCourse).map((d,i)=>{
 const g=new T.Group(),side=i===1?1:-1
 scene.add(g);align(g,d,0)
 const width=side<0?leftWidth(d):half(d)
 const panel=texture(512,96,c=>{
   c.fillStyle='#fff3d2';c.fillRect(0,0,512,96)
   c.fillStyle='#df3317'
   for(let x=-64;x<560;x+=96){
     c.beginPath();c.moveTo(x,0);c.lineTo(x+44,0);c.lineTo(x+104,96);c.lineTo(x+60,96);c.fill()
   }
 })
 const m=flat(0xffffff,{map:panel})
 for(let j=0;j<2;j++){
   const center=side*(j+.5)*width/2
   for(const sign of [-1,1]){
     const l=center+sign*width*.19
     box(g,black,l,.62,0,.11,1.24,.22)
     box(g,amber,l,1.28,0,.19,.19,.19)
   }
   box(g,m,center,.88,0,width*.49,.59,.16)
 }
 return {d,side,g,cleared:false,broken:false}
})
let sector=0,escapes=0,breaches=0
function blockade(){
 const b=blocks[sector]
 if(!b||b.cleared||s<b.d-2.35)return
 b.cleared=true
 if(x*b.side>-.98){
   const approach=v
   const loss=min(approach,2.3+.41*approach)
   b.broken=true
   for(const part of b.g.children){
     const shard=part.clone(),q=part.position
     const dir=q.x<x?-1:1
     eject(shard,b.d,q.x,q.y,dir,approach*.46)
     const a=loose.at(-1)
     a.forward=approach*(.5+.33*rnd(part.id));a.up*=.5+rnd(part.id+23)
   }
   v-=loss;chase.s=max(chase.s,s-12);chase.cool=0
   wreck.spin-=b.side*loss*.08
   crash('BARRICADE',sat(loss/17),b.side,loss)
 }else{
   breaches++;chase.s-=32;energy=min(100,energy+18)
   alertRoad('GAP FOUND　+18 BOOST',1.25)
 }
}
function roadWarning(){
 if(!chase)return ''
 const b=blocks[sector]
 if(!b.cleared&&b.d-s<185)return b.side<0?'BLOCK　 /　 KEEP RIGHT　›':'‹　 BLOCK　 /　 KEEP LEFT'
 return ''
}
let chase=null
const patrol=raceCar(0xf1eee6)
const policeSign=texture(256,64,c=>{
 c.fillStyle='#152746';c.fillRect(0,0,256,64)
 c.fillStyle='#fff';c.textAlign='center';c.font='italic bold 52px Arial';c.fillText('PATROL',128,51)
})
const badge=mesh(patrol.car,new T.PlaneGeometry(.99,.25),flat(0xffffff,{map:policeSign}))
badge.position.set(0,.68,-2.49);badge.rotation.y=pi
const wash=mesh(scene,new T.PlaneGeometry(7.2,8.4),flat(0x277aff,{
 transparent:true,blending:T.AdditiveBlending,depthWrite:false,map:shadow.map
}))
wash.layers.set(1)
const lights=[flat(0xff1542),flat(0x257fff)]
box(patrol.car,black,0,1.695,0,1.38,.1,.34)
for(const [i,side] of [-1,1].entries()){
 box(patrol.car,lights[i],side*.37,1.805,0,.64,.17,.29)
 box(patrol.car,lights[i],side*.56,.73,-2.489,.12,.075,.07)
 box(patrol.car,black,side*.964,.77,0,.026,.34,3.35)
}
function dispatch(){
 chase={s:s-23,x:x+3,v:12,heat:1,bust:0,cool:0,age:0,escaped:false}
}
function chaseGap(){return s-chase.s}
function pursue(dt){
 if(sector<2&&s>=(sector+1)*finish/3){
   sector++
   if(chase.escaped){dispatch();alertRoad('NEW PATROL　 /　 SECTOR '+(sector+1),1.6)}
 }
 blockade()
 const c=chase
 if(c.escaped)return
 c.age+=dt
 c.heat=min(3,1+sector+Math.floor(c.age/15))
 const gap=chaseGap(),limit=29+c.heat*2.4
 const target=clamp(v+(gap-4)*.55,0,limit)
 c.v+=clamp(target-c.v,-17*dt,6.4*dt)
 c.s=min(s-2.5,c.s+c.v*dt)
 const offset=x<0?2.45:-2.45
 c.x=clamp(c.x+(ghat?steerDriver(c,x+offset,dt,true):clamp(x+offset-c.x,-dt*5,dt*5)),-leftWidth(c.s)+1,median(c.s)>0?-median(c.s)-1:half(c.s)-1)
 if(gap<8&&abs(c.x-x)<2.1)c.s=min(c.s,s-5)
 c.bust=clamp(c.bust+dt*(gap<11&&v<7&&c.age>3?1:-1.65),0,3)
 c.cool=gap>=55?c.cool+dt:0
 if(c.cool>=3){
   c.escaped=true;escapes++;alertRoad(sector===2?'ESCAPED　 /　 REACH THE EXIT':'PATROL LOST　 /　 +1 ESCAPE',2)
 }else if(c.bust>=3){
   verdict='BUSTED';state('end')
 }
}
function policeHud(){
 if(chase.escaped)return sector===2?'CLEAR　 /　 REACH THE EXIT':'CLEAR　 /　 PATROL IN '+Math.ceil((sector+1)*finish/3-s)+' M'
 if(chase.bust>0)return 'BUSTED　'+Math.floor(chase.bust*100/3)+'%'
 if(chase.cool>0)return 'ESCAPING　'+Math.ceil(3-chase.cool)+' S'
 return 'HEAT '+chase.heat+'　 /　 PATROL '+Math.round(chaseGap())+' M'
}
const tourStages={
 ghat:'Finish with 20 m of clean drifts.',
 port:'Score 500 km/h across five speed cameras.',
 city:'Beat Dev and avoid arrest on the night run.'
}
const rivalName=ghat?'TARA':city?'DEV':'RIA'
const hasRadar=()=>eventId==='radar'||eventId==='tour'&&district==='port'
const tourWon=new Set()
for(const id of Object.keys(districts)){
 try{if(localStorage['nh75.win.'+id]==='1')tourWon.add(id)}catch{}
}
let tourClear=false
function tourFinish(){
 tourClear=ghat?driftTotal>=20:city?!rival.finished:trapTotal()>=500
 if(tourClear){
   tourWon.add(district)
   try{localStorage['nh75.win.'+district]='1'}catch{}
 }
 verdict=tourClear?(tourWon.size===3?'TOUR CHAMPION':'STAGE WON'):'TRY AGAIN'
}
function tourProgress(){
 if(ghat)return 'DRIFT　'+Math.floor(driftTotal)+' / 20 M'
 if(city)return (rival.s>s?'2 / 2':'1 / 2')+'　 /　 '+(chase.bust>0?'ARREST '+Math.floor(chase.bust/3*100)+'%':chase.escaped?'CLEAR':'HEAT '+chase.heat)
 return trapTotal()+' / 500 KM/H　 •　 '+readings.length+' / 5'
}
function startEvent(){
 tourClear=false
 verdict='';readings=[];chase=null
 sector=escapes=breaches=0
 for(const b of blocks)b.cleared=b.broken=false
 if(eventId==='escape'||eventId==='tour'&&city)dispatch()
 rival=eventId==='duel'||eventId==='tour'&&city?{s:3,x:laneX(0,1,true),v:0,dir:1,id:3,cool:0,finished:0}:null
}
function moveRival(dt){
 const r=rival
 if(r.finished)return
 const width=half(r.s),m=median(r.s)
 const lanes=[laneX(r.s,1,true),-width+1.27,-leftWidth(r.s)+1.35,.5,width-1.3]
 const pace=city?34:ghat?35:37
 let speed=pace,score=-Infinity,target=r.x
 // Predict traffic at each potential overtake. Prefer the left carriageway.
 for(const lane of lanes){
   if(m>0&&lane> -m-1.03)continue
   let safe=pace
   for(const o of traffic){
     const gap=o.s-r.s
     if(gap< -10||gap>115||abs(o.x-lane)>types[o.id].w/2+1.16)continue
     const room=gap-4-types[o.id].len/2
     if(o.dir<0&&room>r.v*1.6+o.v*1.6)continue
     safe=min(safe,max(0,o.dir*o.v+room*.52))
   }
   if(abs(s-r.s)<8&&abs(x-lane)<2.25)safe=min(safe,max(0,v-1))
   const rank=safe-abs(lane-r.x)*.65-(lane>0?4:0)
   if(rank>score){score=rank;target=lane;speed=safe}
 }
 if(ghat&&r.s>A-65&&r.s<B)speed=min(speed,18+max(0,A-r.s)*.22)
 const beforeX=r.x
 r.x=clamp(r.x+(r.kick||0)*dt+(ghat?steerDriver(r,target,dt,true):clamp(target-r.x,-dt*5,dt*5)),-leftWidth(r.s)+1.05,m>0?-m-1.04:width-1.05)
 r.lateral=(r.x-beforeX)/dt;r.kick=(r.kick||0)*Math.exp(-dt*2.8)
 r.v+=clamp(speed-r.v,-dt*13,dt*(5.9-r.v*.072))
 r.s+=dt*r.v;r.cool-=dt
 if(abs(r.s-s)<4.64&&abs(r.x-x)<1.97)resolveContact(r,r.x-x,r.s-s,1.97,4.64,dt)
 if(r.s>=finish)r.finished=elapsed
}
function stepEvent(dt){
 if(rival)moveRival(dt)
 if(chase)pursue(dt)
 if(hasRadar()&&s>=cameras[readings.length]){
   const speed=Math.round(v*3.6)
   readings.push(speed);alertRoad('RADAR  '+speed+' KM/H',1.45);beep('motor',.34,.23)
   $('flash').animate([{opacity:.55},{opacity:0}],260)
 }
}
function finishEvent(){
 if(eventId==='tour'){tourFinish();return}
 if(chase)verdict=chase.escaped?'GETAWAY':'INTERCEPTED'
 if(eventId==='radar'){
   verdict=trapTotal()+' KM/H'
   if(trapTotal()>trapBest){
     trapBest=trapTotal()
     try{localStorage[radarRecord]=trapBest}catch{}
   }
 }
 if(rival)verdict=rival.finished?'RIVAL WINS':'VICTORY'
}
function drawEvent(home){
 for(const b of blocks)b.g.visible=!home&&!!chase&&!b.broken&&abs(b.d-s)<240
 traps.forEach((g,i)=>g.visible=!home&&hasRadar()&&abs(cameras[i]-s)<260)
 arches.forEach((g,i)=>g.visible=!home&&i===Number(sprint)&&(sprint?focusEnd:finish)-s<260)
 patrol.car.visible=!!chase&&!home&&!chase.escaped&&chaseGap()<(keys.rear?110:12)
 wash.visible=patrol.car.visible
 if(patrol.car.visible){
   const redPulse=(Math.floor(elapsed*6)%2)===0
   wash.material.color.setHex(redPulse?0xff1839:0x167bff)
   wash.material.opacity=.49*sat(1-chaseGap()/16)
   align(wash,chase.s+2.2,chase.x)
   wash.rotateX(-pi/2)
   align(patrol.car,chase.s,chase.x);if(ghat)patrol.car.rotateY(chase.yawAngle||0);rollWheels(patrol.car,chase.s)
   lights.forEach((m,i)=>m.color.setHex(Math.floor(elapsed*6)%2===i?(i?0x39adff:0xff1740):0x191828))
 }
 const car=challenger.car
 car.visible=!!rival&&!home&&rival.s>s-(keys.rear?100:5)&&rival.s<s+230
 if(car.visible){align(car,rival.s,rival.x);if(ghat)car.rotateY(rival.yawAngle||0);rollWheels(car,rival.s)}
}
function eventHud(){
 if(eventId==='tour')return tourProgress()
 if(chase)return policeHud()
 if(eventId==='radar')return trapTotal()+' KM/H　 /　 '+(readings.length===5?'FINISH':Math.ceil(cameras[readings.length]-s)+' M TO RADAR')
 if(!rival)return ''
 return (rival.s>s?'2 / 2　 −':'1 / 2　 +')+Math.round(abs(s-rival.s))+' M　 /　 '+rivalName
}
