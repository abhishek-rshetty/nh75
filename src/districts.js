// Each alternative course has its own road geometry, landmarks and lighting.
const neon=flat(0xffffff,{side:T.DoubleSide,vertexColors:true})
const facadeMats=[]
function windows(seed){
 const tex=texture(512,1024,(g,w,h)=>{
   g.fillStyle=['#10162b','#18253d','#1c2031'][seed]
   g.fillRect(0,0,w,h)
   for(let i=0;i<16;i++)for(let j=0;j<32;j++){
     const n=rnd(i*39+j+seed*517)
     g.fillStyle=n<.45?'#1e2b43':n<.65?'#3a577a':n<.88?'#c6eaff':'#ffca91'
     g.globalAlpha=.28+.68*rnd(i+j*47)
     g.fillRect(i*32+3,j*32+4,26,seed===1?14:21)
     g.fillStyle='#0d1429';g.fillRect(i*32+15,j*32+4,2,23)
   }
 })
 return flat(0xffffff,{map:tex,side:T.DoubleSide,vertexColors:true})
}
if(city)for(let i=0;i<3;i++)facadeMats.push(windows(i))
const districtSigns=new Map()
function districtSign(p,d,x,y,width,height,label,background,ink){
 const key=label+background
 if(!districtSigns.has(key)){
   const map=texture(1024,256,c=>{
     c.fillStyle=background;c.fillRect(0,0,1024,256)
     c.fillStyle=c.strokeStyle=ink;c.lineWidth=6;c.strokeRect(12,12,1000,232)
     c.font='italic 900 127px Arial';c.textAlign='center'
     c.fillText(label,512,173,940)
   })
   districtSigns.set(key,flat(0xffffff,{map}))
 }
 const sign=mesh(p,new T.PlaneGeometry(width,height),districtSigns.get(key))
 sign.position.copy(pos(d,x,y));sign.rotation.y=-heading(d)
}
function span(q,d,u,v,h,H,color){
 q.q(pos(d,u,h),pos(d,v,h),pos(d,v,H),pos(d,u,H),color)
}
function districtChunk(start){
 const p=new T.Group();scene.add(p);chunks.push({start,p})
 const road=batch(p,roadMat),solid=batch(p,neon),faces=facadeMats.map(m=>batch(p,m))
 for(let d=start;d<start+60;d+=2){
   const w=half(d),z=d+2
   const strip=(l,r,y,Y,col)=>solid.q(pos(d,l,y),pos(d,r,Y),pos(z,r,Y),pos(z,l,y),col)
   road.q(pos(d,-w),pos(d,w),pos(z,w),pos(z,-w),city?0xadb9da:0xffffff,d/10,z/10)
   for(const k of [-1,1]){
     strip(.07*k,.14*k,.02,.02,0xe7ab44)
     if(d%12<5)strip(k*w*.49,k*w*.49+.14,.019,.019,0xc4caca)
     strip(k*(w-.45),k*(w-.31),.019,.019,0xcbd2cf)
     strip(k*w,k*w,0,.77,city?0x262d43:0x777979)
     strip(k*w,k*(w+.34),.77,.77,city?0x758298:0xd2c9b5)
     if(d%8===0)span(solid,d,k*(w-.06),k*(w-.25),.47,.69,k<0?0xffc579:0xff4431)
     if(city){
       strip(k*(w+.25),k*(w+27),-.05,-.05,0x161c2c)
       strip(k*(w-.015),k*(w-.015),.57,.615,k<0?0x68dffc:0xfb527c)
       if(d%20===0){
         const x=k*(w+.45),t=k*(w-2.4)
         span(solid,d,x-.11,x+.11,0,7.3,0x40475a)
         span(solid,d,x,t,7.15,7.29,0x464f65)
         span(solid,d,t,t+k*1.6,6.98,7.14,0xcdf8ff)
       }
     }
   }
 }
 if(city)cityBlock(start,p,solid,faces)
 else portBlock(start,p,solid)
 for(const b of [road,solid,...faces])b.end()
}
function cityBlock(start,p,q,faces){
 for(const side of [-1,1])for(let i=0;i<3;i++){
   const d=start+i*20,seed=rnd(d+side*83),x=side*(14+seed*9),X=x+side*15
   const h=12+seed*43
   const f=faces[Math.floor(rnd(d*side+63)*3)]
   f.q(pos(d,x,-1),pos(d,X,-1),pos(d,X,h),pos(d,x,h),0xffffff)
   f.q(pos(d,x,-1),pos(d+18,x,-1),pos(d+18,x,h),pos(d,x,h),0xb8c7ec)
   const tint=seed>.66?0xff4f85:seed>.33?0x2ce9ff:0xffaf47
   span(q,d-.1,x,X,h-.39,h,tint)
   span(q,d-.1,x,x+.23*side,2,h,tint)
   if(i===0){
     const ad=['NIGHT SHIFT','ನಮ್ಮ ಬೆಂಗಳೂರು','METRO  //  75','KAVERI','VOLT','NIGHT MARKET'][Math.floor(seed*6)]
     districtSign(p,d-.25,x+side*5,6.3,10,2.55,ad,seed>.5?'#af1554':'#075377','#ffedd8')
   }
 }
 for(let i=0;i<3;i++){
   const z=start+20*i
   for(const side of [-1,1]){
     const spot=mesh(p,new T.PlaneGeometry(8.4,15.5),lampGlow)
     align(spot,z,side*5.5);spot.rotateX(-pi/2);spot.position.y+=.035
     spot.layers.set(1)
   }
 }
 if(start%360===120){
   const d=start+35
   for(const k of [-1,1])span(q,d,10*k,11*k,0,7.8,0x3d4053)
   span(q,d,-20,20,6.5,8.2,0x272d40)
   span(q,d-.06,-20,20,6.49,6.61,0xff4586)
   districtSign(p,d-.12,0,7.4,8,1.6,start<1400?'CENTRAL   ↑':'EAST RING   ↑','#005747','#ecfff9')
 }
}
// Harbour infrastructure follows the local track frame. The bridge pylons
// and stays use actual road-space anchors so they follow the deck grade.
const bridgeRed=mat(0xbb4227),portSteel=mat(0x264057),cable=mat(0xe5e2d4)
function portBlock(start,p,q){
 const deck=start>=660&&start<1680
 const colors=[0xbd452b,0x356375,0xd29734,0x174356,0xe0d4b4,0x247173]
 for(const side of [-1,1]){
   for(let d=start;d<start+60;d+=6){
     const at=(z,u,h)=>pos(z,side*u,h)
     q.q(at(d,8,-1.2),at(d+6,8,-1.2),at(d+6,8,0),at(d,8,0),0x303638)
     if(deck){
       const z=d+6
       q.q(at(d,7.98,1.2),at(z,7.98,1.2),at(z,7.98,1.29),at(d,7.98,1.29),0x792e24)
       span(q,d,side*7.94,side*8.03,.7,1.27,0x9c4733)
     }else if(side>0||start<180||start>2240){
       q.q(at(d,7.85,-.04),at(d+6,7.85,-.04),at(d+6,49,-.04),at(d,49,-.04),0x706a5e)
       const count=1+Math.floor(rnd(d*side+40)*3)
       for(let i=0;i<count;i++){
         const x=side*(12+rnd(d+side)*4),a=i*2.57,b=a+2.49
         const c=colors[Math.floor(rnd(d+i+side)*colors.length)]
         span(q,d,x,x+side*2.53,a,b,c)
         q.q(pos(d,x,a),pos(d+5.83,x,a),pos(d+5.83,x,b),pos(d,x,b),c)
         for(let j=0;j<7;j++){
           const z=d+j*.81+.3
           q.q(pos(z,x-side*.02,a+.13),pos(z+.08,x-side*.02,a+.13),pos(z+.08,x-side*.02,b-.13),pos(z,x-side*.02,b-.13),0x333c42)
         }
         for(const delta of [.16,1.26,2.35])span(q,d-.035,x+side*delta,x+side*(delta+.04),a+.05,b-.06,0xbeb6ab)
       }
     }
   }
   if([780,960,1140,1320,1500].includes(start)){
     const d=start+18
     const top=pos(d,side*7.2,29)
     rod(p,bridgeRed,pos(d,side*9.6,-24),top,1.38)
     rod(p,cable,pos(d,side*8.9,-1.1),pos(d,side*6.76,29),.21)
     for(const k of [-1,1])for(let j=1;j<=8;j++){
       const end=d+k*(8+j*8)
       // Attach each stay to the rail at the local road height.
       rod(p,cable,pos(d,side*7.4,14+j*1.77),pos(end,side*8.07,.71),.091)
     }
     if(side>0){
       rod(p,bridgeRed,pos(d,-7.5,23.6),pos(d,7.5,23.6),1.15)
       rod(p,bridgeRed,pos(d,-7.9,12.6),pos(d,7.9,12.6),.8)
       districtSign(p,d-.6,0,12.6,7,1.1,'SEA LINK    /    75','#064347','#fff6c3')
     }
   }
 }
 if(!deck&&start%120===0){
   const d=start+32,x=24
   const at=(u,y,z=0)=>pos(d+z,x+u,y)
   for(const t of [-1,1]){
     rod(p,bridgeRed,at(-6,0,t*6),at(-1,22,t*3),1.8)
     rod(p,bridgeRed,at(6,0,t*6),at(1,22,t*3),1.8)
     rod(p,bridgeRed,at(-2,21,t*3),at(-3,32,t*3),1)
     rod(p,portSteel,at(-3,32,t*3),at(-20,19,t*3),.23)
     rod(p,portSteel,at(-3,32,t*3),at(11,19,t*3),.23)
     rod(p,bridgeRed,at(-20,19,t*3),at(13,19,t*3),1.2)
   }
   rod(p,bridgeRed,at(-20,19,-3),at(-20,19,3),1.2)
   rod(p,portSteel,at(-12,19),at(-12,11),.14)
   rod(p,amber,at(-13,11),at(-11,11),.67)
 }
}
let ocean
if(district==='port'){
 const water=new T.ShaderMaterial({
   uniforms:{time:{value:0},storm:{value:0}},
   vertexShader:`varying vec3 world;
   void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
   fragmentShader:`varying vec3 world;uniform float time,storm;
   void main(){
     vec3 eye=normalize(cameraPosition-world);
     vec2 p=world.xz;
     float w=sin(dot(p,vec2(.6,2.3))+time)*.45+sin(p.x*.61-p.y*1.2+time*1.6)*.28+sin(p.y*4.+.64*sin(p.x)+time*2.)*.27;
     float beam=pow(max(0.,dot(normalize(eye.xz),vec2(.46,.888))),24.);
     float glint=smoothstep(.32,.78,w)*beam;
     vec3 sea=mix(vec3(.016,.115,.14),vec3(.09,.31,.36),.5+.42*w);
     sea+=vec3(1.,.54,.24)*(glint*.96+beam*.23);
     vec3 haze=mix(vec3(.76,.55,.38),vec3(.24,.30,.36),storm);
     gl_FragColor=vec4(mix(sea,haze,smoothstep(35.,320.,length(cameraPosition-world))),1.);
     #include <colorspace_fragment>
   }`
 })
 ocean=mesh(scene,new T.PlaneGeometry(1300,1300),water)
 ocean.rotation.x=-pi/2;ocean.layers.set(1)
}
const cityBeams=new T.Group()
scene.add(cityBeams)
const lampGlow=flat(0xe1f3ff,{transparent:true,map:shadow.map,opacity:.115,blending:T.AdditiveBlending,depthWrite:false})
if(city){
 for(const side of [-1,1]){
   const lamp=mesh(cityBeams,new T.PlaneGeometry(4.4,17),lampGlow)
   lamp.rotation.x=-pi/2;lamp.position.set(side*.84,.088,-8)
 }
 cityBeams.layers.set(1)
}
if(!ghat)for(let d=-60;d<3240;d+=60)districtChunk(d)
function districtZone(d){
 if(district==='port')return d<660?'CONTAINER YARD':d<1680?'SEA LINK':d<2250?'FERRY QUAY':'OLD PORT'
 return d<680?'CENTRAL':d<1320?'METRO FLYOVER':d<2080?'NIGHT MARKET':'EAST RING'
}
function districtHint(){
 return abs(curv(s+70))>.008?(curv(s+70)>0?'RIGHT BEND　›':'‹　 LEFT BEND'):boost?'BOOST':''
}
function districtLighting(d,l,home){
 updateLandmarks(d,home)
 if(ghat)return
 mountains.visible=false
 if(ocean){
   ocean.position.copy(pos(d));ocean.position.y=-4
   ocean.material.uniforms.time.value=elapsed
   ocean.material.uniforms.storm.value=rain?1:0
   scene.fog.density=rain?.012:.0047
 }
 if(city){
   cityBeams.visible=!home
   align(cityBeams,d,l)
   scene.backgroundIntensity=.055;scene.fog.color.setHex(0x283459)
   scene.fog.density=rain?.011:.0075
   sun.intensity=.68;sun.color.setHex(0x9cbfff)
   skylight.color.setHex(0x87a4ed);skylight.intensity=1.18
 }
}

// Moving landmarks follow simulation time, so pausing or using Focus also
// pauses or slows the world. Reuse one train at the nearest crossing.
const landmark=new T.Group()
scene.add(landmark)
const nightGlass=flat(0x153146),warmWindow=flat(0xffdd9c)
if(city){
 for(let j=-2;j<=2;j++){
   const x=j*12.5
   box(landmark,silver,x,1.53,0,12.16,2.78,2.67)
   box(landmark,flat(0x7c2296),x,.92,0,12.2,.32,2.71)
   box(landmark,black,x,.25,0,12.21,.32,2.41)
   box(landmark,nightGlass,x,1.93,0,11.92,1.12,2.72)
   for(let k=-4;k<=4;k++)box(landmark,(k+j)%4?warmWindow:nightGlass,x+k*1.28,1.91,1.37,1.06,.88,.05)
   for(const side of [-1,1]){
     box(landmark,steel,x+side*3.22,1.54,1.4,.65,2.44,.07)
     box(landmark,black,x+side*3.22,1.9,1.46,.42,.83,.05)
   }
 }
}else if(!ghat){
 // Coastal container ship with a stepped hull and aft accommodation.
 for(const [y,w,h,length,m] of [[0,13,3,68,bridgeRed],[2.9,14,3.6,74,portSteel],[4.94,14,.44,75,silver]])
   box(landmark,m,0,y,0,w,h,length)
 box(landmark,mat(0xffedcb),0,9,23,12,8,11)
 box(landmark,nightGlass,0,11.7,23,12.5,1,11.3)
 box(landmark,steel,0,15,23,.32,7,.32)
 box(landmark,bridgeRed,0,10.3,31,3.5,10.5,3.6)
 const cargo=[0xad4527,0x217373,0xd69131,0x325578,0xe4e1c7].map(c=>mat(c))
 for(let i=0;i<7;i++)for(let j=0;j<4;j++){
   const h=2+Math.floor(rnd(i+3*j)*3)
   box(landmark,cargo[(i*3+j)%5],(j-1.5)*3.03,5.2+h,7*i-31,2.85,2*h,6.8)
 }
}else{
 const bore=new T.Group();scene.add(bore)
 const tunnel=batch(bore,neon)
 function edge(d,i){
   const a=i*pi/12
   return pos(d,cos(a)*5.67,2.7+sin(a)*4.65)
 }
 for(let d=1856;d<1992;d+=4){
   for(let i=0;i<12;i++){
     const c=d%16===0?0x46403a:[0x292b30,0x373539,0x333339,0x393639,0x302f31,0x3d3939][min(i,11-i)]
     tunnel.q(edge(d,i),edge(d+4,i),edge(d+4,i+1),edge(d,i+1),c)
   }
   for(const side of [-1,1]){
     const u=side*5.67
     for(const [a,b,c] of [[0,.95,0x202126],[.95,1.12,0xffb748],[1.12,2.71,0x626062]]){
       tunnel.q(pos(d,u,a),pos(d+4,u,a),pos(d+4,u,b),pos(d,u,b),c)
     }
     if(d%8===0){
       const x=side*2.67
       tunnel.q(pos(d,x-.18,6.4),pos(d+3,x-.18,6.4),pos(d+3,x+.18,6.4),pos(d,x+.18,6.4),0xffdb8b)
     }
   }
 }
 tunnel.end()
 for(const d of [1856,1992]){
   for(let i=0;i<12;i++)rod(bore,pierMat,edge(d,i),edge(d,i+1),.74)
   for(const side of [-1,1])rod(bore,pierMat,pos(d,side*5.68,0),edge(d,side>0?0:12),.95)
 }
 districtSign(bore,1855.5,0,7.8,7.5,1.45,'SHIRADI   /   136 M','#10403e','#fff4c9')
 chunks.push({p:bore,start:1856,extent:136})
}
function updateLandmarks(d,home){
 if(city){
   const crossing=155+360*Math.round((d+60-155)/360)
   landmark.visible=crossing>=0&&crossing<3200&&abs(crossing-d)<220
   align(landmark,crossing,0)
   landmark.position.y+=8.18
   landmark.translateX(54-((elapsed*10+41)%108))
 }else if(ghat){
   const shade=ease((d-1847)/16)*(1-ease((d-1982)/17))
   sun.intensity*=1-.88*shade
   skylight.color.lerp(new T.Color(0xffb163),shade*.54)
   skylight.intensity=1.21+shade*.47*sin(d*.78)
 }else{
   const near=d<1210?1010:1480
   landmark.visible=d>560&&d<1830
   const z=near+sin(elapsed*.045)*38
   landmark.position.copy(pos(z,-93));landmark.position.y=-4+.22*sin(elapsed*.8)
   landmark.rotation.set(.009*sin(elapsed),-heading(z)+.48,.016*cos(elapsed*.81))
 }
}
