let mode='home',s,x,v,vy,elapsed,steer,acc,roll,slip,bump,hits,passed,energy,boost,hitTime,notice,noticeTime,traffic,keys={},pointers={},best=0,auto=true,sound=true,haptic=true,ac,master,fx={},yaw=0
try{best=+localStorage.ghat4||0}catch{}
function audioStart(){
if(!sound)return
if(ac){ac.resume();return}
try{
ac=new AudioContext();master=ac.createGain();master.connect(ac.destination);master.gain.value=.46
let buf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),a=buf.getChannelData(0)
for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
for(let [id,f,type] of [['ev',160,'sine'],['motor',90,'triangle'],['wind',580],['gravel',2900],['skid',890],['impact',155],['pass',240],['horn',357,'sawtooth']]){
let src=type?ac.createOscillator():ac.createBufferSource(),gain=ac.createGain(),filter=ac.createBiquadFilter()
if(type){src.type=type;src.frequency.value=f}else{src.buffer=buf;src.loop=true}
filter.type=id==='skid'?'bandpass':'lowpass';filter.frequency.value=type?1350:f;filter.Q.value=id==='skid'?9:1
gain.gain.value=0;src.connect(filter);filter.connect(gain);gain.connect(master);src.start();fx[id]={src,gain:gain.gain}}
}catch{sound=false}}
function updateAudio(){
if(!master)return
let n=ac.currentTime,k=v/51
master.gain.setTargetAtTime(sound&&mode==='race'?.49:0,n,.035)
if(mode!=='race'||!sound)return
for(let id of ['ev','motor'])fx[id].src.frequency.setTargetAtTime((id==='ev'?1:.48)*(100+k*624+acc*3),n,.045)
let near=traffic.reduce((a,o)=>min(a,abs(s-o.s)),100)
for(let [id,f] of Object.entries({ev:k*.065,motor:k*.056,wind:k*k*.36,skid:slip*.53,gravel:k*(gravel()?.16:.009),pass:.42*sat(1-near/23)}))fx[id].gain.setTargetAtTime(f,n,.038)
}
function beep(id,level,time){if(sound&&fx[id]){let n=ac.currentTime,g=fx[id].gain;g.cancelScheduledValues(n);g.setValueAtTime(level,n);g.exponentialRampToValueAtTime(.0001,n+time)}}
const sparks=[]
for(let i=0;i<14;i++){let o=box(scene,i%2?amber:led,0,0,0,.052,.043,.17);o.visible=false;sparks.push(o)}
function alertRoad(str,dur=.86){notice=str;noticeTime=dur}
function crash(label,severity,side){
if(hitTime>0)return
hitTime=.8;bump=.14+severity*.53;hits++;alertRoad(label);beep('impact',severity*2+.36,.52)
if(haptic)try{let ms=Math.round(severity*75+18);if(window.RoadHaptics)RoadHaptics.pulse(ms);else navigator.vibrate?.(ms)}catch{}
for(let i=0;i<sparks.length;i++){let o=sparks[i];o.position.copy(pos(s+1,x+side,.47));o.userData.speed=new V((Math.random()-.5)*8,Math.random()*5,Math.random()*6-3);o.visible=true}
}
function reset(){
s=v=vy=elapsed=steer=acc=roll=bump=hits=passed=slip=hitTime=noticeTime=yaw=0;x=laneX(0,1,false);energy=50;boost=false;notice='';traffic=[];keys={};pointers={}
for(let i=0;i<65;i++){
let dir=i<19?1:-1,j=i<19?i:i-19,z=dir===1?94+j*165:130+j*167+45*sin(j*13),id=dir===1?[0,3,2,1,4,3,0,2,1][j%9]:[1,2,3,0][j%4]
traffic.push({s:z,id,dir,v:types[id].speed,x:laneX(z,dir,id===1||id===3),fast:id===1||id===3,change:false,passed:false,cool:0})}
for(let o of sparks)o.visible=false}
reset()
function gravel(){return s>800&&s<1500||abs(x)>half(s)-.62}
function moveTraffic(dt){
for(let o of traffic){
if(o.s<s-90||o.s>3450&&o.dir>0)continue
let spec=types[o.id],lane=laneX(o.s,o.dir,o.fast),desired=spec.speed*(1-(o.id===0?.31:.16)*sat(grade(o.s)*o.dir*9))*(o.s>A-45&&o.s<B+45?.67:1)
let lead=null,gap=150,clear=true,back=true
for(let b of traffic){
if(o===b)continue
let d=(b.s-o.s)*o.dir
if(b.dir!==o.dir){if(d> -12&&d<145)clear=false;continue}
if(wide(o.s)>.77&&wide(b.s)>.77&&o.fast!==b.fast)continue
if(abs(d)<16&&!b.change)back=false
if(!b.change&&d>0&&d<gap){gap=d;lead=b}
}
let user=(s-o.s)*o.dir
if(user> -13&&user<60&&x*o.dir>0)clear=false
if(o.dir===1&&user>0&&user<42&&abs(x-o.x)<2.35&&!o.change)desired=min(desired,max(0,v+(user-13)*.7))
if(o.s>820&&o.dir===1&&!o.change&&lead&&gap<36&&gap>14&&desired>lead.v+2&&clear&&o.s<1950&&abs(user)>22&&o.id!==0&&o.id!==4){o.change=true;o.target=lead}
if(o.change&&back&&(o.s>o.target.s+15||!clear))o.change=false
if(!o.change&&lead)desired=min(desired,max(0,lead.v+(gap-12-o.v*.45)*.72))
o.v+=clamp(desired-o.v,-7*dt,2.8*dt);o.s+=o.v*o.dir*dt;o.x+=clamp((o.change?-1:1)*lane-o.x,-3*dt,3*dt)
o.cool-=dt
let dz=o.s-s,dx=o.x-x,limit=spec.len*.5+2.17,span=.94+spec.w/2
if(o.dir<0&&dz<40&&dz>30&&abs(dx)<span+.4&&!o.horn){beep('horn',.12,.4);o.horn=true}
if(abs(dz)<limit&&abs(dx)<span&&o.cool<=0){
let side=dx>=0?1:-1,head=o.dir<0,glance=abs(dx)>span*.72||abs(dz)<limit*.63
if(glance){vy=-side*3.6;x=o.x-side*(span+.04);v*=.82;crash('SIDE CONTACT',.32,side)}
else if(head){v*=.12;vy=-side*2.2;crash('HEAD-ON',1,side)}
else{v=max(2,min(v*.5,o.v*.65));vy=-side*1.1;crash('IMPACT',.74,side)}
o.cool=1.4;o.passed=true
}
if(dz< -limit&&!o.passed&&o.dir===1){o.passed=true;passed++;energy=min(100,energy+5)}
}}
function tick(dt){
elapsed+=dt;noticeTime-=dt;hitTime-=dt;bump*=Math.exp(-6*dt)
let rough=gravel(),brake=keys.brake,throttle=(auto||keys.gas)&&!brake,old=v
boost=!!keys.boost&&energy>.1&&!brake
let power=brake?-14:boost?8.7:throttle?6.60-.049*v-.00121*v*v:-2.6
v=clamp(v+(power-9.81*grade(s)-(rough?.87:0))*dt,0,boost?57:max(51.39,v-dt*4))
energy=clamp(energy+dt*(boost?-31:brake&&v>3?22:!throttle&&v>3?7:.42),0,100)
let input=Number(!!keys.right)-Number(!!keys.left)
steer+=(input-steer)*min(1,dt*(input?8:12))
let curve=curv(s),force=curve*v*v,grip=(rough?7:11.6)*(brake?.92:1),assist=clamp(force,-7,7)
let target=steer*min(6.8,v*.7)/(1+v*.009),need=(target-vy)*4.5+assist
let lateral=clamp(need,-grip,grip)
slip=sat((abs(need)-grip)/18)*sat(v/15)
vy=clamp(vy+(lateral-force)*dt,-13,13)*min(1,v*.56)
x+=vy*dt;s=min(sprint?focusEnd:finish,s+v*dt)
let edge=half(s)-.83
if(abs(x)>edge){
let side=Math.sign(x),hit=abs(vy),work=s>=800&&s<1500
x=side*(edge-.085);vy=-side*max(1.2,min(2.8,hit*.45))
if(hitTime<=0&&v>3){v*=work?.6:hit>4?.66:.89;crash(work?'BARRIER':'GUARDRAIL',min(1,.17+hit*.08),side)}
v=max(min(v,7),v-dt*12)
}
moveTraffic(dt)
acc+=((v-old)/dt-acc)*min(1,dt*7);roll+=(-lateral*.005-roll)*min(1,dt*8)
yaw+=(clamp(atan2(vy,max(10,v)),-.235,.235)-yaw)*min(1,dt*9)
for(let o of sparks)if(o.visible){o.position.addScaledVector(o.userData.speed,dt);o.userData.speed.y-=15*dt;if(hitTime<.32)o.visible=false}
if(s>=(sprint?focusEnd:finish)){if(!best||elapsed<best){best=elapsed;try{localStorage[recordKey]=best}catch{}}state('end')}}
