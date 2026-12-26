function resize(){
let w=innerWidth,h=innerHeight
cam.aspect=w/h;cam.updateProjectionMatrix()
renderer.setPixelRatio(min(devicePixelRatio,([980,1280,1600][detail])/w,([560,720,900][detail])/h));renderer.setSize(w,h)
if(mode!=='race')draw()
}
function fmt(t){let cs=Math.round(t*100);return Math.floor(cs/6000)+':'+String(Math.floor(cs/100)%60).padStart(2,0)+'.'+String(cs%100).padStart(2,0)}
$('quality').onclick=()=>{detail=(detail+2)%3;quality=detail>0;try{localStorage.nh75detail=detail}catch{}settings();resize();dirty=true}
$('kit').onclick=()=>{
 wingOn=!wingOn
 try{localStorage.nh75Wing=wingOn?'1':'0'}catch{}
 settings();dirty=true
}
$('weather').onclick=()=>{
 if(ghat){
   skyMode=(skyMode+1)%conditions.length;rain=skyMode===1
   try{localStorage.nh75Sky=skyMode}catch{}
 }else{
   rain=!rain
   try{localStorage.nh75Rain=rain?'1':'0'}catch{}
 }
 probeReady=false;settings();dirty=true
}
try{
 auto=localStorage.nh75Auto==='1'
 sound=localStorage.nh75Sound!=='0'
 haptic=localStorage.nh75Haptic!=='0'
}catch{}
function settings(){
 try{
   localStorage.nh75Auto=auto?'1':'0'
   localStorage.nh75Sound=sound?'1':'0'
   localStorage.nh75Haptic=haptic?'1':'0'
 }catch{}
$('garageBtn').hidden=mode!=='home'
$('kit').hidden=tourWon.size<1
 $('kit').textContent=wingOn?'AERO WING':'STOCK'
 aero.visible=wingOn&&tourWon.size>0
$('weather').textContent=ghat?conditions[skyMode]:rain?'MONSOON':city?'NIGHT':'SUNSET'
$('quality').textContent=['PERFORMANCE','BALANCED','QUALITY'][detail]
$('routes').hidden=$('events').hidden=mode!=='home'
$('lengths').hidden=mode!=='home'||!adjustable(eventId)
$('throttle').innerText=auto?'AUTO THROTTLE':'MANUAL GAS'
$('gas').hidden=auto
$('sound').innerText='SOUND '+(sound?'ON':'OFF')
$('haptics').innerText='HAPTICS '+(haptic?'ON':'OFF')
}
const courseLabel=(finish/1000).toFixed(2)+' KM'
const adjustable=id=>ghat&&id!=='short'&&id!=='tour'
function selectLength(m,id=eventId){
 if(m===finish)return
 location.replace('#ghat/'+id+'/'+m)
 location.reload()
}
for(const n of [1000,3000,6000,10000]){
 const b=document.createElement('button')
 b.textContent=(n/1000)+' KM';b.setAttribute('aria-pressed',n===finish)
 b.onclick=()=>selectLength(n)
 $('lengths').append(b)
}
const events={
 tour:{name:'TOUR',distance:'3.00 KM',goal:tourStages[district]},
 duel:{name:'DUEL',distance:'3.00 KM',goal:'Beat '+rivalName+' to the finish.'},
 escape:{name:'ESCAPE',distance:'3.00 KM',goal:'Three sectors. Lose the last patrol by 55 m for 3 s.'},
 radar:{name:'RADAR',distance:'3.00 KM',goal:'Maximise your combined speed at five cameras.'},
 trial:{name:'TIME TRIAL',distance:'3.00 KM',goal:'Set a new course record.'},
 short:{name:route.short,distance:'500 M',goal:ghat?'Brake for the downhill hairpin.':'Race the final district sprint.'}
}
const hashEvent=location.hash.split('/')[1]
let eventId=Object.hasOwn(events,hashEvent)?hashEvent:'duel'
function travel(id,event){
 if(id===district){choose(event);return}
 location.replace('#'+id+'/'+event)
 location.reload()
}
for(const [id,place] of Object.entries(districts)){
 const button=document.createElement('button')
 button.value=id;button.textContent=place.label
 button.setAttribute('aria-pressed',id===district)
 button.onclick=()=>travel(id,eventId)
 $('routes').append(button)
}
function choose(id){
 eventId=id
 $('lengths').hidden=mode!=='home'||!adjustable(id)
 setRoute(id)
 for(const button of $('events').children)button.setAttribute('aria-pressed',button.value===id)
 loadTrap()
 for(const b of $('routes').children)b.textContent=districts[b.value].label+(tourWon.has(b.value)?' ✓':'')
 const e=events[id]
 if(id==='tour'){
   $('info').innerHTML='TOUR　 /　 '+tourWon.size+' OF 3 WON　 •　 '+(tourWon.size?'AERO UNLOCKED':'WIN TO UNLOCK AERO')+'<br>'+e.goal
   return
 }
 $('info').innerHTML=(adjustable(id)?courseLabel:e.distance)+'　 /　 '+e.name+(id==='radar'?'　 •　 BEST '+trapBest+' KM/H':best?'　 •　 BEST '+fmt(best):'')+'<br>'+e.goal
}
for(const [id,e] of Object.entries(events)){
 const button=document.createElement('button')
 button.value=id;button.textContent=e.name
 button.onclick=()=>ghat&&finish!==3000&&!adjustable(id)?selectLength(3000,id):choose(id)
 $('events').append(button)
}
function state(next){
$('review').hidden=!moments.length||!['pause','end'].includes(next)
mode=next;keys={};pointers={};for(let e of document.querySelectorAll('[data-key]'))e.classList.remove('active')
$('menu').hidden=mode==='race';$('hud').hidden=mode!=='race'
$('logo').hidden=mode!=='home';$('home').hidden=mode==='home';$('restart').hidden=mode!=='pause'
$('title').innerText=mode==='pause'?'PAUSED':mode==='end'?(verdict||fmt(elapsed)):route.title
$('tag').innerText=mode==='end'?(verdict?fmt(elapsed):sprint?route.short+'  /  500 M':'FINISH　 /　 '+route.title):route.tag
if(mode==='end')$('info').innerHTML=passed+' passes　 /　 '+closeCalls+' close calls　 /　 '+Math.round(driftTotal)+' m drift<br>'+hits+' contacts　 /　 Best time　'+fmt(best)
if(mode==='pause')$('info').innerHTML=desktopControls.matches?'Shift + steer above 32 km/h to drift.<br>Release after 6 clean metres to earn boost.<br>Hold F for slow motion or R to look behind.':'Hold Drift and steer above 32 km/h.<br>Use Focus to slow down time.'
$('go').innerText=mode==='pause'?'RESUME　→':mode==='end'?'RACE AGAIN　→':'RACE　→'
if(mode==='end'&&chase)$('info').innerHTML=escapes+' escapes　 /　 '+breaches+' clean gaps<br>'+(chase.escaped?'Patrol lost. Exit reached.':'Pull 55 m clear and hold for 3 seconds.')
if(mode==='end'&&eventId==='radar')$('info').innerHTML=readings.join('　 +　 ')+'<br>Best total　'+trapBest+' km/h'
if(mode==='end'&&eventId==='tour'){
 $('info').innerHTML=tourProgress()+'　 /　 '+tourWon.size+' OF 3 WON<br>'+(tourClear?'Aero unlocked. Switch wings in the settings row.':tourStages[district])
 if(tourClear&&tourWon.size<3)$('go').textContent='NEXT MAP　→'
}
if(mode==='end')$('info').innerHTML+='<br>'+Math.round(wreck.total)+'% damage　 /　 '+wreck.lost+' parts lost'
if(mode==='home')choose(eventId)
settings();updateAudio();dirty=true
}
let dirty=true
function halt(){if(mode==='race')state('pause')}
onblur=halt;document.onvisibilitychange=()=>{if(document.hidden)halt()}
$('pause').onclick=halt
function begin(resume){audioStart();if(!resume){clearAlbum();reset();startEvent();if(sprint){s=focusStart;x=-half(s)*.48;if(ghat)populateHighway(s);else traffic=traffic.filter(o=>o.s>s+70);}}state('race')}
$('go').onclick=()=>{
 if(mode==='end'&&tourClear&&tourWon.size<3){
   travel(Object.keys(districts).find(id=>!tourWon.has(id)),'tour')
 }else begin(mode==='pause')
}
$('restart').onclick=()=>begin(false)
$('home').onclick=()=>{reset();state('home')}
$('throttle').onclick=()=>{auto=!auto;settings()}
$('sound').onclick=()=>{sound=!sound;settings();if(sound)audioStart();updateAudio()}
$('haptics').onclick=()=>{haptic=!haptic;settings()}
for(let el of document.querySelectorAll('[data-key]')){
let name=el.dataset.key
el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);pointers[e.pointerId]=name;keys[name]=true;el.classList.add('active')}
el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{delete pointers[e.pointerId];keys[name]=Object.values(pointers).includes(name);el.classList.toggle('active',keys[name])}
}
let bonnet=false
if(ghat)try{bonnet=localStorage.nh75Bonnet==='1'}catch{}
$('hornButton').hidden=!ghat
$('hornButton').onclick=soundHorn
$('roadCam').hidden=!ghat
$('roadCam').onclick=()=>{
 if(!ghat||mode!=='race')return
 bonnet=!bonnet
 try{localStorage.nh75Bonnet=bonnet?'1':'0'}catch{}
 dirty=true
}
const keymap={ArrowLeft:'left',ArrowRight:'right',ArrowDown:'brake',ArrowUp:'gas',KeyA:'left',KeyD:'right',KeyW:'gas',KeyS:'brake',KeyR:'rear',KeyF:'focus',Space:'boost',ShiftLeft:'slide',ShiftRight:'slide'}
onkeydown=e=>{if(albumOpen){if(!e.repeat)albumKeys(e);return}if(e.code==='KeyH'&&ghat&&mode==='race'&&!e.repeat){soundHorn();return}if(e.code==='KeyC'&&ghat&&mode==='race'&&!e.repeat){$('roadCam').click();return}if(e.code==='KeyP'&&!e.repeat){openAlbum();return}if(studioOpen){garageKeys(e);return}if(e.repeat)return;if(e.code==='Enter'&&e.target.tagName==='BUTTON'&&mode!=='race'&&e.target.matches(':focus-visible'))return;if(keymap[e.code]&&mode==='race'){e.preventDefault();keys[keymap[e.code]]=true}if(e.code==='Escape')halt();if(e.code==='Enter'&&mode!=='race'){e.preventDefault();$('go').click()}}
onkeyup=e=>{if(keymap[e.code])keys[keymap[e.code]]=false}
function hud(){
showDamage()
$('hornButton').textContent=desktopControls.matches?'HORN · H':'HORN'
$('hornButton').classList.toggle('sounding',elapsed<roadFlow.hornUntil)
$('roadCam').textContent=(bonnet?'CHASE':'BONNET')+(desktopControls.matches?' · C':'')
$('photos').textContent='PHOTOS '+moments.length+(desktopControls.matches?' · P':'')
$('photos').setAttribute('aria-label','Photos, press P')
$('hud').classList.toggle('focused',focusing)
$('reserve').style.width=focusCharge+'%'
$('launch').innerHTML=countdown>0?Math.ceil(countdown/.8)+'<small>'+(auto?'AUTO LAUNCH':countdown>.48?'TAP GAS ON ORANGE':'GAS NOW')+'</small>':launchTime>0?(perfect?'PERFECT':'GO'):''
$('launch').style.color=countdown>0&&countdown<=.48?'#ff652b':'#fff6df'
$('speed').textContent=Math.round(v*3.6)
$('progress').style.width=(sprint?(s-focusStart)/5:s*100/finish)+'%';$('charge').style.width=energy+'%'
$('clock').textContent=fmt(elapsed)
$('zone').textContent=!ghat?districtZone(s):corridor(s)
$('distance').textContent=eventHud()||(sprint?Math.round(s-focusStart)+' / 500 M':(s/1000).toFixed(2)+' / '+(finish/1000).toFixed(2)+' KM')
let pct=Math.round(grade(s)*100)
$('grade').textContent=(pct>0?'+':'')+pct+'%  '+(pct>2?'CLIMB':pct< -2?'DESCENT':'GRADE')
let pin=ghat&&s>A-200&&s<B
const bay=laybys.find(([a,b])=>s>=a-75&&s<b)
let hint=''
if(bay)hint=s<bay[0]?'P  LAY-BY  ↙  '+Math.ceil(bay[0]-s)+' m':x< -half(s)+.3&&s>bay[1]-105?'MERGE RIGHT  ›':s<bay[1]-105?'P  LAY-BY  ↙':''
$('call').textContent=countdown?'':chase?.bust>0?'ACCELERATE TO ESCAPE':roadWarning()?roadWarning():noticeTime>0?notice:returnToLeft(s)>.01?'DIVIDER AHEAD　↙　 KEEP LEFT':serviceHint()?serviceHint():hint?hint:pin?s<A?'HAIRPIN  RIGHT   '+Math.ceil(A-s)+' m':'HAIRPIN  RIGHT   70 KM/H':!auto&&v<1?'HOLD GAS':!ghat?districtHint():s>=540&&s<760?(x< -4?'MERGE RIGHT  ›':'LANES MERGE'):s>=760&&s<840?'ROADWORKS':s>2580&&s<2710?'TWO LANES':sliding?'DRIFT':draft>.7?'DRAFT　+ BOOST':boost?'BOOST':''
$('driftHelp').textContent=keys.slide?(v<=9?'DRIFT　 /　 REACH 33 KM/H':!sliding?'DRIFT　 /　 STEER LEFT OR RIGHT':!driftClean?'CONTACT　 /　 RELEASE DRIFT':'DRIFT　'+Math.floor(driftMeters)+' M　 /　 '+(driftMeters>=6?'RELEASE FOR BOOST':'HOLD FOR 6 M')):''
$('raceLabel').textContent=events[eventId].name
drawRadar()
if(desktopControls.matches)drawDial()
}
function draw(){
if(studioOpen){renderStudio();return}
let home=mode==='home',d=home?route.home:s,l=home?-1.74:x
updateForest(d)
for(let chunk of chunks)chunk.p.visible=chunk.start+(chunk.extent||0)>d-100&&chunk.start<d+(quality?350:225)
align(player.p,d,l);player.p.rotateY(-yaw-wreck.turn)
player.body.rotation.set(clamp(acc*.004,-.062,.035),0,roll,'YXZ')
let shake=home?0:bump*.11+(gravel()?.014:.003)*min(1,v/20)
player.body.position.y=shake*sin(d*3.3)
player.brake.color.set(keys.brake?0xffae80:0xff3525)
for(let wh of player.wheels){wh.rotation.x=-d/.37;wh.rotation.y=wh.position.z<0?-steer*.27:0}
let posCam
const rear=!home&&!!keys.rear
if(home){
posCam=pos(d-6.85,l+3.93,1.87);cam.position.copy(posCam);cam.lookAt(pos(d,l-3.15,1.08));cam.fov=40
}else if(rear){
 cam.position.copy(pos(d-2.58,l,1.59))
 cam.lookAt(pos(d-18,l*.7,1.08))
 cam.fov=68
}else if(bonnet){
 // Attach the camera to the chassis, just above the windscreen base.
 cam.position.copy(player.p.localToWorld(new V(.283,1.317+shake*.24,-1.06)))
 const ahead=pos(d+23,l+.27+4.6*(yaw+wreck.turn),.99)
 cam.lookAt(ahead);cam.rotateX(-.061+clamp(acc*.0011,-.014,.012))
 cam.rotateZ(-roll*.58+bank(d)*.46)
 cam.fov=63+v*.134+(boost?3:0)
}else{
let dist=7.18+v*.012+(boost?.38:0)
posCam=pos(d-dist,l*.97-yaw*.92,2.42+abs(curv(d))*9+shake*(Math.random()-.5))
cam.position.copy(posCam);let target=pos(d+12,l*.94+yaw*2.6,1.07)
target.y-=grade(d)*3.8;cam.lookAt(target);cam.rotateZ(-roll*.58+shake*.29*sin(elapsed*72));cam.fov=mix(cam.fov<49?52:cam.fov,50+v*.19+(boost?5.4:0)-(focusing?5:0),.18)
}
if(albumOpen&&photoAngle){
 const side=x>0?-1:1
 cam.position.copy(pos(d+(photoAngle===1?5.32:-5.17),l+side*3.07,photoAngle===1?1.13:1.66))
 cam.lookAt(pos(d,l,.8));cam.fov=36
}
cam.updateProjectionMatrix()
let counts=pool.map(()=>0)
let active=home?[{s:d+34,id:2,dir:-1,x:2}]:traffic.filter(o=>o.s>d-(rear?88:2)-types[o.id].len*.5&&o.s<d+(rear?3:quality?305:196))
for(let o of active){
 const lodDistance=(quality?83:53)+(types[o.id].len>8?29:0)
 // Keep a stable mesh while following at the detail boundary.
 const far=abs(o.s-d)>lodDistance+(ghat&&o.far===false?12:0)
 if(ghat)o.far=far
 const slot=o.id+(far?types.length:0),n=counts[slot]++,b=pool[slot]
 if(!b[n])b.push(far?distantModel(o.id):trafficModel(o.id))
 const m=b[n];m.visible=true;align(m,o.s,o.x,o.dir<0)
 if(ghat)animateTraffic(m,o,far)
 if(!far)rollWheels(m,o.s*o.dir)
}
pool.forEach((b,i)=>{for(let j=counts[i];j<b.length;j++)b[j].visible=false})
steam(home)
showHighway(d)
if(ghat)showShelters(d)
drawEvent(home)
renderWet(d,l,home)
collectMoments()
if(mode==='race')hud()
}
let lastTime=0,slow=0
function frame(now){
let dt=min(.1,(now-lastTime)*.001)
if(mode==='race'&&now-lastTime<(ghat?14:detail===2?30:15)){requestAnimationFrame(frame);return}
if(mode==='race'&&dt>.046&&++slow===55){
let ratio=renderer.getPixelRatio();if(innerWidth*ratio>1050)renderer.setPixelRatio(1040/innerWidth)}
lastTime=now
if(mode==='race'){
if(innerWidth/innerHeight<=1.3)halt()
while(dt>0&&mode==='race'){advance(min(dt,1/100));dt-=1/100}
dirty=true;updateAudio()}
if(dirty){draw();dirty=false}
requestAnimationFrame(frame)}
state('home');onresize=resize;resize()
Promise.all(pending).then(()=>{texturesReady=true;dirty=true;$('loading').hidden=true}).catch(()=>{$('loading').textContent='Asset error. Open the full HTML file in a browser.'})

setTimeout(()=>dirty=true,450)
requestAnimationFrame(frame)
