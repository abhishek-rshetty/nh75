'use strict';
const T=THREE,V=T.Vector3,pi=Math.PI,{sin,cos,abs,min,max,sqrt,atan2}=Math,clamp=(v,a,b)=>max(a,min(b,v)),sat=x=>clamp(x,0,1),ease=x=>sat(x)**2*(3-2*sat(x)),mix=(a,b,f)=>a+(b-a)*f,rnd=x=>abs(sin(x*34.714)*41273.9)%1,$=s=>document.getElementById(s)
const districts={
 ghat:{label:'GHATS',title:'GHAT RUN',tag:'BENGALURU　 /　 MANGALURU',short:'SHIRADI',home:2274},
 port:{label:'PORT',title:'PORT RUSH',tag:'MANGALURU　 /　 WATERFRONT',short:'SEA LINK',home:928},
 city:{label:'CITY',title:'NEON MILE',tag:'BENGALURU　 /　 AFTER DARK',short:'FLYOVER',home:702}
}
const requested=location.hash.slice(1).split('/')[0]
const district=Object.hasOwn(districts,requested)?requested:'ghat'
const route=districts[district],ghat=district==='ghat',city=district==='city'
const scene=new T.Scene,cam=new T.PerspectiveCamera(57,2,.12,460)
let renderer
try{renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){$('loading').innerText='3D graphics require WebGL. Open the game in Chrome.';throw e}
$('stage').append(renderer.domElement)
scene.fog=new T.FogExp2(0xe3cbb8,.0052)
const skylight=new T.HemisphereLight(0xffecd8,0x7c8aa3,1.21);scene.add(skylight)
const sun=new T.DirectionalLight(0xffd1a3,2.9);sun.position.set(6,9,-5);scene.add(sun)
const requestedLength=Number(location.hash.split('/')[2])
const finish=ghat&&[1000,3000,6000,10000].includes(requestedLength)?requestedLength:3000
const extent=max(3000,finish)
const A=2270,B=2390
function corridor(d){
 if(d<3000)return d<800?'KUNIGAL':d<1500?'HASSAN  /  ROADWORKS':d<1856?'SAKALESHPURA':d<1992?'SHIRADI TUNNEL':d<2600?'SHIRADI GHAT':'VALLEY EXIT'
 return d<4180?'GUNDYA':d<5650?'NELYADI':d<6850?'UPPINANGADY':d<8110?'MANI':d<9260?'BANTWAL':'MANGALURU APPROACH'
}
function heading(s){
 if(district==='port')return .36*sin(s/150)+.16*sin(s/69)-.66*ease((s-300)/165)+.73*ease((s-624)/177)+.82*ease((s-1670)/210)-1.23*ease((s-2440)/189)
 if(city)return .31*sin(s/112)+.22*sin(s/58)+.72*ease((s-470)/184)-1.32*ease((s-1330)/220)+.92*ease((s-2140)/146)
 // Two more winding forest sections with a more open run between them.
 if(s>3000){
   const t=s-3000,k=ease((t-220)/260)*(1-ease((t-1290)/340))+.86*ease((t-2960)/380)*(1-ease((t-4230)/380))
   return mix(pi+.44*sin((s-2400)/86),pi+.38+.26*sin(t/159)+.18*sin(t/83)+k*(.43*sin(t/68)+.22*sin(t/45)),ease(t/240))
 }
 return .078*sin(s/94)*(1-ease((s-750)/200))+.17*sin((s-910)/71)*ease((s-790)/200)*(1-ease((s-1360)/180))+.42*sin((s-1480)/94)*ease((s-1420)/240)*(1-ease((s-2020)/210))+pi*sat((s-A)/(B-A))+.44*sin((s-2400)/86)*ease((s-B)/125)}
function grade(s){
 if(district==='port')return .012*sin(s/80)+.051*(ease((s-590)/83)-ease((s-848)/93)-ease((s-1350)/80)+ease((s-1610)/100))
 if(city)return .022*sin(s/89)+.047*(ease((s-530)/60)-ease((s-670)/65)-ease((s-975)/58)+ease((s-1115)/64))
 if(s>3000){
   const t=s-3000
   return mix(.021*sin(s/84)+.015*cos(s/42),.026*sin(t/92)+.013*cos(t/39)-.014+.035*sin(t/180),ease(t/240))
 }
 return .021*sin(s/84)+.015*cos(s/42)+ease((s-1320)/265)*(.105*Math.tanh((1980-s)/53)+.032*sin(s/65))*(1-ease((s-2630)/310))}
const bridgeSpans=[[1520,1570],[3960,4050],[6290,6450],[8816,8940]]
function isCrossing(d){return ghat&&bridgeSpans.some(([a,b])=>d>=a&&d<b)}
function dryCountry(d){
 return ghat&&(d<674||d>4510&&d<5130||d>7550&&d<8430)
}
const busStops=ghat?[332,1186,2824,4754,8024].filter(d=>d<finish):[]
function clearVerge(d,side){
 if(side<0&&busStops.some(z=>abs(d-z)<12))return true
 return (side<0?[108,256,418,651,741,1650,2724]:[1803]).some(z=>d>z-22&&d<z+6)
}
function wide(s){if(!ghat)return 1
 if(s>3000)return 1-ease((s-3200)/140)+ease((s-4290)/145)-ease((s-5900)/150)+ease((s-7150)/145)
 return 1-ease((s-670)/130)+ease((s-2580)/125)}
// Mangaluru-bound traffic stays on the left of planted dividers. Leave breaks
// on the approach to patrol barricades so both escape routes remain usable.
const islands=[[-60,548],[2700,3160],[4510,5800],[7370,10300]]
function median(d){
 if(!ghat)return 0
 let room=0
 for(const [a,b] of islands)if(d>=a&&d<b){room=min(d-a,b-d);break}
 if(room<=0)return 0
 for(const f of [.19,1450/3000,.87]){
   const gap=d-Math.round(f*finish)
   room=min(room,max(-gap-108,gap-63))
 }
 return .645*ease(room/17)
}
function returnToLeft(d){
 if(!ghat||median(d)>0)return 0
 // Guide the car past the tapered nose over the last 85 m.
 for(let ahead=5;ahead<=85;ahead+=5)if(median(d+ahead)>0)return ease(1-ahead/90)
 return 0
}
function half(s){if(district==='port')return 7.85;if(city)return 8.7;return 4.52+.34*ease((s-1460)/135)+3.97*wide(s)}
const laybys=!ghat?[]:[[170,400],[1060,1310],[1600,1850],[2710,2950],[4610,4880],[7880,8150]].filter(([start])=>start<extent)
function bayWidth(d){
 for(const [start,end] of laybys)
   if(d>start&&d<end)return 4.2*ease(min(d-start,end-d)/42)
 return 0
}
function leftWidth(d){return half(d)+bayWidth(d)}
function laneX(s,dir,fast){
 const a=wide(s),m=median(s)
 return -dir*(m+(half(s)-m)*mix(.48,fast?.244:.714,a))
}
const curv=s=>(heading(s+4)-heading(s-4))/8,bank=s=>-clamp(curv(s)*3.3,-.066,.066)
const line=[new V()]
for(let i=-80;i<extent+500;i++){let a=heading(i+.5);line.push(line[line.length-1].clone().add(new V(sin(a),grade(i+.5),-cos(a))))}
function pos(s,x=0,y=0){s=clamp(s,-79,extent+499);let n=Math.floor(s),a=heading(s);return line[n+80].clone().lerp(line[n+81],s-n).add(new V(x*cos(a),y+bank(s)*x,x*sin(a)))}
const mat=(c,other={})=>new T.MeshLambertMaterial({color:c,...other}),flat=(c,other={})=>new T.MeshBasicMaterial({color:c,...other})
function mesh(p,geo,m){let o=new T.Mesh(geo,m);p.add(o);return o}
let cub=new T.BoxGeometry()
function box(p,m,x,y,z,w,h,d){let o=mesh(p,cub,m);o.position.set(x,y,z);o.scale.set(w,h,d);return o}
function texture(w,h,fn){let c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
let quality=true,detail=2
try{detail=Number(localStorage.getItem('nh75detail')??2);quality=detail>0}catch{}
const pending=[]
function loadTex(i,color=true){
let t;pending.push(new Promise(resolve=>{t=new T.TextureLoader().load(images[i],resolve,undefined,resolve)}))
t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4
if(color)t.colorSpace=T.SRGBColorSpace
return t}
const hdr=new Uint16Array(Uint8Array.from(atob(hdrBytes),u=>u.charCodeAt(0)).buffer),rgba=new Uint16Array(256*128*4)
for(let i=0;i<256*128;i++){for(let j=0;j<3;j++)rgba[i*4+j]=T.DataUtils.toHalfFloat(hdr[i*3+j]/4096);rgba[i*4+3]=15360}
const hdri=new T.DataTexture(rgba,256,128,T.RGBAFormat,T.HalfFloatType)
hdri.mapping=T.EquirectangularReflectionMapping;hdri.needsUpdate=true
scene.environment=hdri
let skyTex=loadTex(0);skyTex.mapping=T.EquirectangularReflectionMapping
scene.background=skyTex
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.035;sun.shadow.bias=-.00035
Object.assign(sun.shadow.camera,{left:-28,right:28,top:28,bottom:-28,near:.5,far:132})
sun.shadow.camera.updateProjectionMatrix();scene.add(sun.target)
const std=(color,opt={})=>new T.MeshStandardMaterial({color,roughness:.72,metalness:0,envMapIntensity:.48,...opt})
let asphalt=loadTex(7),roadNormal=loadTex(8,false),soil=loadTex(9),cliff=loadTex(10),stoneNormal=loadTex(11,false),wetMap=loadTex(12,false)
const mirror=new T.WebGLRenderTarget(544,272,{minFilter:T.LinearFilter,magFilter:T.LinearFilter}),mirrorCam=new T.PerspectiveCamera,mirrorMatrix=new T.Matrix4
let rain=false
try{rain=localStorage.nh75Rain==='1'}catch{}
const conditions=['DAYLIGHT','MONSOON','MORNING FOG','SUNSET']
let skyMode=rain?1:0
if(ghat){
 try{
   const saved=Number(localStorage.nh75Sky)
   if(Number.isInteger(saved)&&conditions[saved])skyMode=saved
 }catch{}
 rain=skyMode===1
}
const wetUniforms={uRain:{value:0},uMatrix:{value:mirrorMatrix},uMirror:{value:mirror.texture},uWet:{value:wetMap},uQuality:{value:1}}
const roadMat=std(0x9fa5af,{map:asphalt,normalMap:roadNormal,normalScale:new T.Vector2(.34,.34),vertexColors:true,roughness:.84,envMapIntensity:.26})
roadMat.onBeforeCompile=shader=>{
Object.assign(shader.uniforms,wetUniforms)
shader.vertexShader='varying vec4 vMirror;uniform mat4 uMatrix;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvMirror=uMatrix*modelMatrix*vec4(transformed,1.);')
shader.fragmentShader='varying vec4 vMirror; uniform sampler2D uMirror; uniform sampler2D uWet; uniform float uQuality; uniform float uRain;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
float km=vMapUv.y*.01;
float wetRoad=${city?'0.86':'smoothstep(1.48,1.83,km)*(1.-smoothstep(2.54,2.85,km))'};
float wetness=wetRoad*smoothstep(.80,1.,texture2D(uWet,vMapUv*vec2(1.,.7)).r);
wetness=mix(wetness,.46+.54*smoothstep(.42,.78,texture2D(uWet,vMapUv*vec2(1.5,.66)).r),uRain);
float edge=abs(vMapUv.x-.5)*2.;
float broad=1.-smoothstep(.67,.8,km)+smoothstep(2.58,2.705,km);
if(km>3.) broad=1.-smoothstep(3.2,3.34,km)+smoothstep(4.29,4.435,km)-smoothstep(5.9,6.05,km)+smoothstep(7.15,7.295,km);
float tyre=sin((vMapUv.x+.005*sin(km*79.))*mix(12.56637,25.13274,broad));
float rubber=pow(abs(tyre),6.);
float chips=texture2D(map,vMapUv*vec2(3.5,2.8)).g;
float oldPatch=texture2D(uWet,vMapUv*vec2(1.5,.24)).r;
float grit=texture2D(uWet,vMapUv*vec2(2.57,.18)).r;
diffuseColor.rgb*=.82+.29*grit-.27*rubber-.4*smoothstep(.83,.995,edge);
diffuseColor.rgb*=.77+1.6*chips+.16*smoothstep(.48,.55,oldPatch);
diffuseColor.rgb+=vec3(.06,.036,.018)*smoothstep(.79,1.,edge)*grit;
// Uneven tarmac aggregate, seam and shoulder dust.
if(${ghat?'true':'false'}){
 float seam=abs(fract(vMapUv.x*mix(2.,4.,broad)+.012*(grit-.5))-.5);
 float dust=smoothstep(.865,.991,edge+.043*(grit-.5));
 float grain=texture2D(map,vMapUv*vec2(8.,5.1)).r;
 diffuseColor.rgb*=.92+grain*.55+.09*smoothstep(.195,.207,seam);
 diffuseColor.rgb*=1.-.28*smoothstep(.483,.499,seam);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.195,.118,.068),dust*.47);
}
roughnessFactor=mix(.86-.23*rubber,.34,wetness);
diffuseColor.rgb*=1.-.46*wetness;`).replace('#include <opaque_fragment>',`
if(uQuality>.5 && vMirror.w>0.){
vec2 xy=.5+.5*vMirror.xy/vMirror.w;
float b=texture2D(normalMap,vMapUv).r-.5;
vec2 st=xy+vec2(.026,.119)*b;
float gate=smoothstep(0.,.08,min(min(xy.x,1.-xy.x),min(xy.y,1.-xy.y)));
vec3 reflection=texture2D(uMirror,st).rgb;
outgoingLight=mix(outgoingLight,reflection,gate*((.24+.22*uRain)*wetness)*smoothstep(0.,.6,1.-max(dot(normal,normalize(vViewPosition)),0.)));
}
#include <opaque_fragment>`)
}
const bankMat=std(0xffffff,{map:soil,vertexColors:true,side:T.DoubleSide}),rockMat=std(0xffffff,{map:cliff,normalMap:stoneNormal,side:T.DoubleSide,vertexColors:true}),vertMat=flat(0xffffff,{side:T.DoubleSide,vertexColors:true})
const trees=images.slice(1,7).map((src,i)=>flat(0xffffff,{map:loadTex(i+1),alphaTest:.46,side:T.DoubleSide,vertexColors:true}))
function batch(parent,m){let pts=[],col=[],uv=[],c=new T.Color()
return {q(a,b,d,e,color=0xffffff,u=0,v=1){c.set(color);for(let p of [a,b,d,a,d,e]){pts.push(p.x,p.y,p.z);col.push(c.r,c.g,c.b)}uv.push(0,u,1,u,1,v,0,u,1,v,0,v)},end(){if(!pts.length)return;let geo=new T.BufferGeometry;for(let [s,l,n] of [['position',pts,3],['color',col,3],['uv',uv,2]])geo.setAttribute(s,new T.Float32BufferAttribute(l,n));geo.computeVertexNormals();let o=mesh(parent,geo,m);o.receiveShadow=true;o.castShadow=trees.includes(m)||m===rockMat||m===vertMat;if(m===roadMat||m===bankMat)o.layers.set(1)}}}
const signs={},boardAtlas=loadTex(13)
const wetSamples=document.createElement('canvas')
wetSamples.width=wetSamples.height=256
let wetPixels
function surfaceWet(d,l){
 if(!wetPixels&&wetMap.image){
 const ctx=wetSamples.getContext('2d');ctx.drawImage(wetMap.image,0,0,256,256)
 wetPixels=ctx.getImageData(0,0,256,256).data
 }
 if(!wetPixels)return 0
 const iy=255-(Math.floor(d*.07*256)%256)
 const ix=clamp(Math.floor((l/half(d)+1)*128),0,255)
 return ease((wetPixels[4*(256*iy+ix)]/255-.8)/.2)*ease((d-1480)/350)*(1-ease((d-2540)/310))
}
function board(p,s,x,y,w,h,text,bg='#005344',fg='#fffbea'){
let m=signs[text]??=flat(0xffffff,{map:texture(512,160,(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.strokeStyle=g.fillStyle=fg;g.lineWidth=5;g.strokeRect(7,7,W-14,H-14);g.font='bold italic 64px Arial';g.textAlign='center';g.fillText(text,256,103,476)})})
let id=['HASSAN  ↑','SAKLESHPUR','SHIRADI GHAT','MANGALURU'].indexOf(text)
let geom=new T.PlaneGeometry(w,h)
if(id>=0){
let uv=geom.attributes.uv
for(let i=0;i<uv.count;i++)uv.setY(i,(3-id+.01+.98*uv.getY(i))/4)
m=flat(0xffffff,{map:boardAtlas})
}
let o=mesh(p,geom,m);o.position.copy(pos(s,x,y));o.rotation.y=-heading(s)
for(let side of [-1,1]){let b=box(p,steel,0,0,0,.095,y,.095);b.position.copy(pos(s,x+side*w*.43,y/2))}}
const steel=mat(0x999f9f),pierMat=std(0xb8b1a4,{map:soil,roughness:.9}),chunks=[]
function makeChunk(start){
let p=new T.Group;scene.add(p);chunks.push({start,p})
let cut=batch(p,rockMat),land=batch(p,bankMat),ground=batch(p,vertMat),road=batch(p,roadMat),woods=trees.map(t=>batch(p,t))
for(let s=start;s<start+60;s+=2){
let w=half(s),z=s+2,r=half(z),work=s>=800&&s<1500,hill=s>=1500&&(s<3000||wide(s)<.5),hair=s>=2210&&s<2440,seed=rnd(s+405),shadow=false
function strip(a,b,h,j,c,m=ground){m.q(pos(s,w*a,h),pos(s,w*b,j),pos(z,r*b,j),pos(z,r*a,h),c,s/6,z/6)}
road.q(pos(s,-w),pos(s,w),pos(z,r),pos(z,-r),shadow?0xb4c1cd:work?0xffecd9:0xffffff,s/10,z/10)

if(seed<(work?.21:.047)){
 const x=(rnd(s+44)*1.6-.8)*w,span=.27+rnd(s)*.81
 const y=.012,end=s+.49+1.31*rnd(s+29)
 ground.q(pos(s,x,y),pos(s+.071,x+span,y),pos(end,x+span-.12,y),pos(end-.09,x-.04,y),work?0x564f46:0x3a3835)
 ground.q(pos(s,x,y+.002),pos(s,x+.022,y+.002),pos(end-.09,x-.011,y+.002),pos(end-.09,x-.042,y+.002),0x282727)
}
if(median(s)||median(z)){
 const a=median(s),b=median(z)
 ground.q(pos(s,-a,.182),pos(s,a,.182),pos(z,b,.182),pos(z,-b,.182),0x776449)
 for(const k of [-1,1]){
   for(let j=0;j<2;j++){
     const D=s+j,U=k*mix(a,b,j*.5),Q=k*mix(a,b,(j+1)*.5)
     const ink=(D%2===0?0xdcd7c8:0x212328)
     ground.q(pos(D,U),pos(D+1,Q),pos(D+1,Q,.204),pos(D,U,.204),ink)
     ground.q(pos(D,U,.204),pos(D+1,Q,.204),pos(D+1,Q*.76,.204),pos(D,U*.76,.204),ink)
   }
   ground.q(pos(s,k*(a+.16),.026),pos(z,k*(b+.16),.026),pos(z,k*(b+.279),.026),pos(s,k*(a+.279),.026),0xe6dcb9)
 }
}else if(hill&&abs(curv(s))>.0022){
 for(const k of [-1,1])strip((k*.133-.066)/w,(k*.133+.066)/w,.019,.019,seed>.18?0xe5ddca:0xbeb6a8)
}else if(hill||work||wide(s)>.02||s%12<6)strip(-.071/w,.071/w,.019,.019,work?0xf2bb54:0xebe4ce)
for(const [entry,exit] of laybys){
 if(s===entry-14)board(p,s,-w-2.5,2.45,3.7,1.3,'P   LAY-BY  ↙','#12519b')
 if(s===exit-42)board(p,s,-leftWidth(s)-2,2.25,3,1.12,'MERGE  ↗','#c95510')
}
for(let side of [-1,1]){
w=half(s);r=half(z)
if(wide(s)>.02&&s%12<4){
let f=side*(1-.52*wide(s)+median(s)*.51/w),g=side*(1-.52*wide(z)+median(z)*.51/r)
ground.q(pos(s,w*f-.075,.021),pos(s,w*f+.075,.021),pos(z,r*g+.075,.021),pos(z,r*g-.075,.021),seed<.19?0xc4bfb0:0xeee9dd)}
if(side<0&&(bayWidth(s)||bayWidth(z))){
 const a=leftWidth(s),b=leftWidth(z)
 road.q(pos(s,-a),pos(s,-w),pos(z,-r),pos(z,-b),0xd2d4d4,s/10,z/10)
 if(s%10<4)strip(-1,-1+.13/w,.021,.021,0xf4f3de)
 if(bayWidth(s)>4&&s%22===0){
   const u=-w-2.1
   for(const direction of [-1,1])
     ground.q(pos(s,u+direction*.76,.025),pos(s+.46,u+direction*.76,.025),
              pos(z,u,.025),pos(z-.46,u,.025),0xfbf5de)
 }

 w=a;r=b
}
if(isCrossing(s)){
 // An open concrete parapet, deck joints and a low river below the span.
 for(const [a,b] of bridgeSpans)if(s===a||z===b){
   const D=s===a?s:z,F=s===a?s+7:z-7,R=half(D)
   // Close the face of each riverbank, including the exposed fill beneath
   // the trees, so the bridge has a visible abutment from either direction.
   for(let j=0;j<30;j++){
     const u=side*R*j*.48,U=side*R*(j+1)*.48
     const bankTop=n=>n<3?0:.21+1.2*rnd(D+n)
     cut.q(pos(D,u,bankTop(j)),pos(D,U,bankTop(j+1)),pos(F,U,-5.8),pos(F,u,-5.8),j<3?0x69635c:0x76835b,j/3,(j+1)/3)
     if(j>=4){
       const h=2.8+6*rnd(j+D),k=(j+D)%4,dx=3.5+.33*h
       woods[k].q(pos(D,u-dx,-1),pos(D,u+dx,-1),pos(D,u+dx,h),pos(D,u-dx,h),0xacc594)
       woods[k].q(pos(F,u-4,-5.8),pos(F,u+4,-5.8),pos(F,u+4,.23*h),pos(F,u-4,.23*h),0x94ac77)
     }
   }
 }
 const beam=(d,h,dx=0)=>pos(d,side*(half(d)+dx),h)
 const shade=s%4===0?0x333438:0xe0d9c6
 strip(1*side,1.049*side,0,.061,0xb1a896)
 ground.q(beam(s,0),beam(z,0),beam(z,.29),beam(s,.29),shade)
 for(const y of [.49,.83,1.17]){
   ground.q(beam(s,y),beam(z,y),beam(z,y+.117),beam(s,y+.117),0xe1dbca)
   ground.q(beam(s,y+.117),beam(z,y+.117),beam(z,y+.117,.178),beam(s,y+.117,.178),0xf5eacf)
 }
 ground.q(beam(s,.08),beam(s+.177,.08),beam(s+.177,1.307),beam(s,1.307),shade)
 ground.q(beam(s,0),beam(s,1.307),beam(s,1.307,.179),beam(s,0,.179),0x948b79)
 if(s%18===0)ground.q(pos(s,0,.022),pos(s+.079,0,.022),pos(s+.079,w*side,.022),pos(s,w*side,.022),0x827869)
 ground.q(pos(s,0,-5),pos(z,0,-5),pos(z,side*126,-5),pos(s,side*126,-5),0x4c7271)
 continue
}
if(!work&&!(side<0&&s>=1850&&s<2620)){
for(let j=0;j<4;j++){
let f=rnd(s+side*73+j*15),u=side*(w+1.26+2.6*f),y=.19+.62*rnd(s+j),D=s+j/3
for(let blade=-1;blade<=1;blade++){
let b=u+blade*.04,c=b+blade*.15
ground.q(pos(D,b-.026,-.09),pos(D,b+.025,-.09),pos(D+.12,c,y*.69),pos(D+.13,c-.006,y*.69),j%2?0x40532b:0x72723d)}
}}
let val=side<0&&(s>=1850&&s<2620||s>=3370&&s<3850||s>=6580&&s<6890)
strip((1-.43/w)*side,(1-.289/w)*side,.017,.017,seed<.22?0xbeb6a2:0xe1dcca)
strip(side,side*1.22,0,-.08,work?0xffb37a:0xd9bb91,land)
const dry=dryCountry(s)
let terrain=dry?0xd9a46a:work?0xdf9368:hill?0x739864:0x929852
strip(1.22*side,2.4*side,-.08,val?-8:.02,terrain,land)
strip(2.4*side,6*side,val?-8:.02,val?-25:hill?3:1,dry?(sin(s*.02)>.1?0xba985a:0x909650):terrain,land)
if(dry){
 land.q(pos(s,w*6*side,1),pos(s,w*13*side,3+sin(s/63)*1.8),pos(z,r*13*side,3+sin(z/63)*1.8),pos(z,r*6*side,1),0xb4a263,s/10,z/10)
 // Rough field boundaries, stone posts and two strands of wire.
 const x=side*(w+5.2),X=side*(r+5.2)
 if(s%6===0)ground.q(pos(s,x-.061,-.04),pos(s,x+.061,-.04),pos(s,x+.044,1.22),pos(s,x-.044,1.22),0xae9e84)
 for(const y of [.53,.996])ground.q(pos(s,x,y),pos(z,X,y),pos(z,X,y+.016),pos(s,x,y+.016),0x756750)
}
if(!val&&!(s>=1850&&s<1996)&&!clearVerge(s,side)){
if(s%6===0&&(!dry||seed>.74)){
let u=side*(w+10+seed*6),height=work?3.5:hill?10:6
woods[Math.floor(rnd(s+62)*4)].q(pos(s,u-5,-1),pos(s,u+5,-1),pos(s,u+5,height),pos(s,u-5,height),0xc6d9ba)}


let o=side*(w*1.4+seed*3)
if((!dry||rnd(s+14*side)>.6)&&!(s>=2000&&s<2500)&&s%(hill?4:8)===(side===1?0:2)){
let size=(dry?4.8:6)+seed*8,i=hill||dry&&rnd(3*s+side)>.29?Math.floor(rnd(s+61)*4):4+Math.floor(rnd(s+64)*2)
woods[i].q(pos(s,o-size*.38,-.3),pos(s,o+size*.38,-.3),pos(s,o+size*.38,size),pos(s,o-size*.38,size),seed>.6?0xe3cca7:0xc6b995)
}
if(!dry&&!work&&(s<1980||s>=2520)&&s%4===0&&![108,418,651,1572,1884,2690,2890].some(t=>side===-1&&Math.abs(t-s)<10)){let u=side*(w+2+seed*1.7),size=2+seed*2;woods[(s/4&3)].q(pos(s,u-2,-.8),pos(s,u+2,-.8),pos(s,u+2,size),pos(s,u-2,size),0xd1dba6)}
if(hill&&side>0&&!isCrossing(s-16)&&!isCrossing(z+16)){
let x=w+3.6,X=r+3.6,y=5+2*sin(s*.07)+seed,Y=5+2*sin(z*.07)+rnd(z+405)
cut.q(pos(s,x,-.1),pos(z,X,-.1),pos(z,X+3,Y),pos(s,x+3,y),s>3200?0xc58f69:0xcfb49d,s/5,z/5)
cut.q(pos(s,x+3,y),pos(z,X+3,Y),pos(z,X+13,-.7),pos(s,x+13,-.7),0x81ab62,s/6,z/6)}
}
if(work||hill){
let q=side*1.065
if(work){
 strip(q-.038*side,q-.033*side,0,.18,0x5b5247)
 strip(q-.033*side,q,.18,.44,0x888379)
 strip(q,q,.44,.79,s%4?0xde6024:0xded6bd)
 strip(q-.002*side,q-.002*side,.54,.63,s%4?0xffc187:0xeae9d1)
}
else{
 const lip=q-side*.012
 strip(q,lip,.46,.53,0x646d70)
 strip(lip,q,.53,.62,0xc0c6be)
 strip(q,lip,.62,.72,0x5e666b)
 strip(lip,q,.72,.79,0xabb1af)
 if(s%8===0){
   const u=w*lip
   ground.q(pos(s,u-.063,.68),pos(s,u+.063,.68),pos(s,u+.063,.81),pos(s,u-.063,.81),side<0?0xffba26:0xff5031)
 }
}
strip(q,q+.023*side,.79,.79,0xe7ded0)
if(!work&&s%4===0&&![108,418,651,1572,1884,2690,2890].some(t=>side===-1&&Math.abs(t-s)<10))ground.q(pos(s,w*q-.073),pos(s,w*q+.073),pos(s,w*q+.073,.88),pos(s,w*q-.073,.88),0x38414a)
if(!hair&&hill&&s%12===0&&abs(curv(s))>.004&&side===-Math.sign(curv(s))){
 const u=side*(w+.66),turn=-side
 const xy=(X,H)=>pos(s-.031,u+X,H)
 ground.q(xy(-.062,0),xy(.062,0),xy(.062,2.15),xy(-.062,2.15),0xc5c3ad)
 ground.q(xy(-.49,1.22),xy(.49,1.22),xy(.49,2.37),xy(-.49,2.37),0xffc428)
 const tip=(X,H)=>pos(s-.066,u+turn*X,H)
 for(const k of [-1,1])ground.q(tip(-.39,1.8+k*.5),tip(-.01,1.8+k*.5),tip(.4,1.8),tip(.02,1.8),0x18191b)
}
if(hair&&s%8===0&&side<0){
let u=-w-1
ground.q(pos(s,u-.047),pos(s,u+.047),pos(s,u+.047,1.2),pos(s,u-.047,1.2),0x383d41)
let L=(x,y)=>pos(s,u+x,y)
ground.q(L(-.53,1),L(.53,1),L(.53,2.42),L(-.53,2.42),0xffbf18)
let F=(x,y)=>pos(s-.045,u+x,y)
for(let d of [1,-1])ground.q(F(-.42,1.7+d*.6),F(0,1.7+d*.6),F(.46,1.7),F(.04,1.7),0x101729)
}
}else if(s%10===0){let u=side*w*1.08;for(let [a,b,c] of [[0,.56,0xeee7dd],[.56,.81,0x171f2a],[.81,.91,0xffffff]])ground.q(pos(s,u-.075,a),pos(s,u+.075,a),pos(s,u+.075,b),pos(s,u-.075,b),c)}
}
if(work&&s%32===0){
for(let [x,y,w,h,d] of [[10,3,2,6,2],[10,6,8,1.2,2.6],[10,6.7,7.5,.3,2.3]]){
let o=box(p,pierMat,0,0,0,w,h,d);o.position.copy(pos(s,x,y));o.rotation.y=-heading(s);o.castShadow=true}
}
if(s===finish-2)for(let m=0;m<18;m++)strip(m/9-1,(m+1)/9-1,.025,.025,m%2?0xffffff:0x191923)
}
for(const [a,b] of bridgeSpans)if(a-48>=start&&a-48<start+60){
 board(p,a-48,-leftWidth(a-48)-1.96,2.32,3.67,1.098,'BRIDGE   '+(b-a)+' m','#125476')
}
for(let [s,text] of [[598,"MERGE  ↗"],[50,'HASSAN  ↑'],[740,'ROAD WORK'],[1460,'SAKLESHPUR'],[2020,'SHIRADI GHAT'],[2160,'HAIRPIN  ↱'],[2640,'MANGALURU'],[2880,'VALLEY EXIT'],[3160,'GUNDYA'],[4200,'NELYADI'],[5380,'UPPINANGADY'],[6670,'MANI'],[7840,'BANTWAL'],[9240,'MANGALURU']])if(s>=start&&s<start+60)board(p,s,s===3000?0:-half(s)-2.4,s===3000?5.8:2.9,s===3000?18:4.4,1.48,text,s===598||s===2160||s===740?'#ed6b20':'#064b43')
for(let a of [road,land,cut,ground,...woods])a.end()
}
if(ghat)for(let s=-60;s<=extent+240;s+=60)makeChunk(s)
