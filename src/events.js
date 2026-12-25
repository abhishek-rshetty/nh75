// Special vehicles share the road coordinates and contact solver with traffic.
const cameras=[435,995,1530,2110,2800]
let readings=[],trapBest=0
const trapTotal=()=>readings.reduce((sum,n)=>sum+n,0)
function loadTrap(){
 try{trapBest=Number(localStorage.nh75Trap)||0}catch{trapBest=0}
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
 const car=trafficModel(3)
 const body=car.children.find(o=>o.material?.color.getHex()===types[3].col).material
 body.color.setHex(col)
 for(const side of [-1,1])box(car,black,side*.68,1.24,1.99,.06,.38,.14)
 box(car,black,0,1.46,1.99,2.04,.08,.4)
 box(car,flat(0xffeeaf),0,1.43,2.201,1.94,.046,.03)
 return {car,body}
}
const challenger=raceCar(0x00acc2)
function startEvent(){
 verdict='';readings=[]
 rival=eventId==='duel'?{s:3,x:laneX(0,1,true),v:0,dir:1,id:3,cool:0,finished:0}:null
}
function moveRival(dt){
 const r=rival
 if(r.finished)return
 const width=half(r.s)
 const lanes=[laneX(r.s,1,true),-width+1.27,-leftWidth(r.s)+1.35,.5,width-1.3]
 let speed=35,score=-Infinity,target=r.x
 // Predict traffic at each potential overtake. Prefer the left carriageway.
 for(const lane of lanes){
   let safe=35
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
 if(r.s>A-65&&r.s<B)speed=min(speed,18+max(0,A-r.s)*.22)
 r.x=clamp(r.x+clamp(target-r.x,-dt*5,dt*5),-leftWidth(r.s)+1.05,width-1.05)
 r.v+=clamp(speed-r.v,-dt*13,dt*(5.9-r.v*.072))
 r.s+=dt*r.v;r.cool-=dt
 if(abs(r.s-s)<4.64&&abs(r.x-x)<1.97)resolveContact(r,r.x-x,r.s-s,1.97,4.64,dt)
 if(r.s>=finish)r.finished=elapsed
}
function stepEvent(dt){
 if(rival)moveRival(dt)
 if(eventId==='radar'&&s>=cameras[readings.length]){
   const speed=Math.round(v*3.6)
   readings.push(speed);alertRoad('RADAR  '+speed+' KM/H',1.45);beep('motor',.34,.23)
   $('flash').animate([{opacity:.55},{opacity:0}],260)
 }
}
function finishEvent(){
 if(eventId==='radar'){
   verdict=trapTotal()+' KM/H'
   if(trapTotal()>trapBest){
     trapBest=trapTotal()
     try{localStorage.nh75Trap=trapBest}catch{}
   }
 }
 if(rival)verdict=rival.finished?'RIVAL WINS':'VICTORY'
}
function drawEvent(home){
 traps.forEach((g,i)=>g.visible=!home&&eventId==='radar'&&abs(cameras[i]-s)<260)
 arches.forEach((g,i)=>g.visible=!home&&i===Number(sprint)&&(sprint?focusEnd:finish)-s<260)
 const car=challenger.car
 car.visible=!!rival&&!home&&rival.s>s-5&&rival.s<s+230
 if(car.visible)align(car,rival.s,rival.x)
}
function eventHud(){
 if(eventId==='radar')return trapTotal()+' KM/H　 /　 '+(readings.length===5?'FINISH':Math.ceil(cameras[readings.length]-s)+' M TO RADAR')
 if(!rival)return ''
 return (rival.s>s?'2 / 2　 −':'1 / 2　 +')+Math.round(abs(s-rival.s))+' M　 /　 TARA'
}
