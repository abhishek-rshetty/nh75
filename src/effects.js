cam.layers.enable(1)
let sprint=false,recordKey='ghat7',prevQuality,frameIndex=0
function setRoute(id){sprint=id==='short';recordKey='nh75.v8.'+(ghat?'':district+'.')+id+(finish===3000?'':'.'+finish);try{best=+localStorage[recordKey]||0}catch{best=0}}
const focusStart=city?650:ghat?2000:900,focusEnd=focusStart+500
const mountains=new T.Group;scene.add(mountains)
const ridgeTex=texture(1024,512,(g,w,h)=>{
g.fillStyle='rgb(140,140,140)';g.fillRect(0,0,w,h)
for(let j=0;j<7;j++){
let n=12<<j,m=5<<j,c=document.createElement('canvas');c.width=n;c.height=m;let t=c.getContext('2d'),p=t.createImageData(n,m)
for(let i=0;i<n*m;i++){let v=Math.random()*245;p.data.set([v,v,v,255],4*i)}
t.putImageData(p,0,0);g.globalAlpha=.31-j*.026;g.drawImage(c,0,0,w,h)}
})
ridgeTex.wrapS=ridgeTex.wrapT=T.RepeatWrapping
// Compress local elevation bands for the fictional course. North points along -Z.
function buildRidges(dem){
const height=(a,r)=>dem[4*(clamp(Math.round(146+r*sin(a)),0,255)*256+clamp(Math.round(122+r*cos(a)),0,255))]*8
for(let j=0;j<4;j++){
let geo=new T.BufferGeometry(),pts=[],uv=[],ix=[],col=[],N=464,L=8
for(let n=0;n<=N;n++){
let a=2*pi*n/N
for(let k=0;k<=L;k++){
let f=k/L,angle=a+.06*f*sin(a*7+j)
let rough=sin(angle*23+j)*3+sin(angle*48+f*6)*1.3+sin(a*130)*.9+rnd(n%N+f*21)*1.6
let rad=326-62*j-f*45+rough*.8+sin(9*angle)*7
let r0=[59,33,16,5][j],r1=[90,59,33,16][j],summit=0
for(let r=r0;r<r1;r++)summit=max(summit,height(angle,r))
let peak=16-12*j+.04*(summit-440)+rough*.53
let y=peak-f*84-f*f*68
pts.push(cos(a)*rad,y,sin(a)*rad);uv.push(n/N*8+.15*f,f*1.75)
let lit=sat(.5+.27*cos(6*angle+j*1.9)+.19*sin(angle*19+2*f)+.13*cos(angle*53+f*8)+.15*(rnd(n%N)-.5))
let c=new T.Color([0x978583,0x536873,0x234952,0x0e3330][j]).lerp(new T.Color([0xf4cda6,0xacaa8c,0x678677,0x547143][j]),lit*.47)
c.lerp(new T.Color([0xf4c7b0,0xe7b99c,0xb4acaa,0x96aaa9][j]),.11+.61*ease(f*2.4))
col.push(c.r,c.g,c.b)
if(k<L&&n<N){let l=n*(L+1)+k,t=l+L+1;ix.push(l,t,l+1,t,t+1,l+1)}
}}
for(let [name,array,num] of [['position',pts,3],['color',col,3],['uv',uv,2]])geo.setAttribute(name,new T.Float32BufferAttribute(array,num))
geo.setIndex(ix)
let m=flat(0xffffff,{vertexColors:true,side:T.DoubleSide,fog:false,map:ridgeTex})
m.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <map_fragment>',`float mottled=texture2D(map,vMapUv).r;
diffuseColor.rgb *= clamp(0.79 + .83*mottled,.79,1.18);`)}
mesh(mountains,geo,m)}
}
const terrainImg=new Image()
pending.push(new Promise((ok,fail)=>{terrainImg.onload=()=>{
const c=document.createElement('canvas');c.width=c.height=256;let ctx=c.getContext('2d')
ctx.drawImage(terrainImg,0,0);buildRidges(ctx.getImageData(0,0,256,256).data);ok()}
terrainImg.onerror=fail;terrainImg.src=images[14]}))
const crowns=trees.slice(0,4).map(m=>{
let crown=m.clone()
crown.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <alphatest_fragment>',`
vec2 leaf=(vMapUv-vec2(.5,.65))*vec2(2.14,3.08);
float island=length(leaf)+.042*sin(leaf.x*28.)+.037*cos(leaf.y*23.);
if(island>.986) discard;
#include <alphatest_fragment>`)}
return crown})
const grove=[],bark=std(0x514136),stem=new T.CylinderGeometry(.065,.18,1,6)
if(ghat)for(let base=1500;base<extent;base+=60){
if(base>=2640&&!(base>=3300&&base<4320||base>=6060&&base<7120))continue
let p=new T.Group;scene.add(p);grove.push({p,base})
let foliage=crowns.map(t=>batch(p,t)),limbs=[]
function branch(a,b,scale){let d=b.clone().sub(a),m=new T.Matrix4().compose(a.clone().lerp(b,.5),new T.Quaternion().setFromUnitVectors(new V(0,1,0),d.clone().normalize()),new V(scale,d.length(),scale));limbs.push(m)}
for(let k=0;k<12;k++){
if(base>=1860&&base<1980||base>=1980&&base<2520&&k%3)continue
let z=base+5*k+2*rnd(k+base),w=half(z),seed=rnd(z+34),X=w+1.26+seed*3.4,H=6+8*rnd(z+112)
const flank=z>=1850&&z<2620?1:k%2?1:-1
if(clearVerge(z,flank)||isCrossing(z))continue
if(flank<0)X=-X-bayWidth(z)
H=max(9,H)
let root=pos(z,X,-.38),top=pos(z,X-flank*(1.4+seed),H*.79)
branch(root,top,1.25)
for(let n=0;n<5;n++){
let a=2*pi*n/5+z,mid=root.clone().lerp(top,.49+.08*n),tip=pos(z+2*sin(a),X-flank*2.11+cos(a)*3.73,H*(.73+.094*n))
branch(mid,tip,.63)
for(let i=0;i<2;i++){
let right=new V(cos(a+i*pi*.5),.01,sin(a+i*pi*.5)).multiplyScalar(2.9+seed*1.41),lo=tip.clone().add(new V(0,-2.25,0)),hi=tip.clone().add(new V(.4,4.45,0))
foliage[(n+k)%4].q(lo.clone().sub(right),lo.clone().add(right),hi.clone().add(right),hi.clone().sub(right),n<2?0x94b797:0xfff3bc)
}}
}
if(!limbs.length)continue
let trunks=new T.InstancedMesh(stem,bark,limbs.length);limbs.forEach((v,i)=>trunks.setMatrixAt(i,v));p.add(trunks);trunks.castShadow=true
for(let f of foliage){f.end();let obj=p.children[p.children.length-1],attr=obj.geometry.attributes.uv;obj.castShadow=true;for(let n=0;n<attr.count;n++)attr.setY(n,.32+attr.getY(n)*.66)}
}
const sprayData=new Float32Array(3*132),sprayGeo=new T.BufferGeometry
sprayGeo.setAttribute('position',new T.BufferAttribute(sprayData,3))
const sprayMap=texture(32,32,g=>{let r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'#e9f3ffb0');r.addColorStop(1,'#ffffff00');g.fillStyle=r;g.fillRect(0,0,32,32)})
const spray=new T.Points(sprayGeo,new T.PointsMaterial({color:0xe3f4ff,map:sprayMap,transparent:true,size:.385,opacity:.29,depthWrite:false}))
player.p.add(spray);spray.frustumCulled=false
// Reflect actual roadside geometry on the EV. Update a single face at a
// time in motion and keep the cheaper HDR environment on lower settings.
const probeTarget=new T.WebGLCubeRenderTarget(128,{generateMipmaps:false,minFilter:T.LinearFilter})
const probe=new T.CubeCamera(.25,145,probeTarget)
probe.layers.enable(1)
probe.coordinateSystem=renderer.coordinateSystem
probe.updateCoordinateSystem()
let texturesReady=false,probeFace=0,probeReady=false,probeHome=false
const reflectionAmount={value:0}
for(const material of [paint,player.tint]){
 const windowGlass=material===player.tint
 material.customProgramCacheKey=()=>windowGlass?'ev-glass':'ev-paint'
 material.onBeforeCompile=shader=>{
   shader.uniforms.localReflection={value:probeTarget.texture}
   shader.uniforms.reflectionAmount=reflectionAmount
   shader.fragmentShader='uniform samplerCube localReflection;uniform float reflectionAmount;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 eye=normalize(vViewPosition);
   vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
   float fresnel=pow(1.0-clamp(dot(normal,eye),0.,1.),3.);
   vec3 environment=textureCube(localReflection,ray).rgb;
   outgoingLight=outgoingLight*(1.0-.18*reflectionAmount)+environment*reflectionAmount*
      (${windowGlass?'.33':'.105'}+.46*fresnel);
   #include <opaque_fragment>`)
 }
}
function updateProbe(d,l,home){
 reflectionAmount.value=detail===2&&texturesReady?1:0
 if(!reflectionAmount.value){probeReady=false;return}
 const refresh=!probeReady||home!==probeHome
 if(!refresh&&(keys.rear||frameIndex++%2))return
 probe.position.copy(pos(d,l,1.16));probe.updateMatrixWorld(true)
 const shadows=renderer.shadowMap.autoUpdate
 renderer.shadowMap.autoUpdate=false
 player.p.visible=false
 for(let n=0;n<(refresh?6:1);n++){
   renderer.setRenderTarget(probeTarget,probeFace)
   renderer.render(scene,probe.children[probeFace])
   probeFace=(probeFace+1)%6
 }
 player.p.visible=true;renderer.setRenderTarget(null)
 renderer.shadowMap.autoUpdate=shadows
 probeReady=true;probeHome=home
}
// Short world-space streaks move past the car. The camera and streaks share
// the same road basis, including when the route doubles back on itself.
const drops=new Float32Array(6*820),rainGeometry=new T.BufferGeometry()
rainGeometry.setAttribute('position',new T.BufferAttribute(drops,3))
const showers=new T.LineSegments(rainGeometry,new T.LineBasicMaterial({
 color:0xcfe5fc,transparent:true,opacity:.22,depthWrite:false
}))
showers.frustumCulled=false;showers.layers.set(1);scene.add(showers)
const seeds=Array.from({length:820},(_,i)=>[rnd(i+51),rnd(i+21),rnd(i+147)])
// A high, hazy blue sky with overlapping cloud layers. Generate once and
// keep the low-resolution lighting probe out of the visible background.
const clearSky=ghat?texture(2048,1024,(c,w,h)=>{
 const sky=c.createLinearGradient(0,0,0,h)
 for(const [a,col] of [[0,'#255691'],[.32,'#5599d6'],[.437,'#a7cfe9'],[.502,'#e8e8db'],[.61,'#c1cbbb'],[1,'#827e74']])sky.addColorStop(a,col)
 c.fillStyle=sky;c.fillRect(0,0,w,h)
 const field=document.createElement('canvas');field.width=w;field.height=512
 const f=field.getContext('2d')
 for(let j=0;j<7;j++){
   const small=document.createElement('canvas'),n=16<<j
   small.width=n;small.height=n/2
   const g=small.getContext('2d'),p=g.createImageData(n,n/2)
   for(let i=0;i<p.data.length;i+=4){
     const k=rnd(i+871*j)*255
     p.data[i]=p.data[i+1]=p.data[i+2]=k;p.data[i+3]=255
   }
   g.putImageData(p,0,0)
   f.globalAlpha=j?.48*Math.pow(.77,j):1
   f.drawImage(small,0,0,w,512)
 }
 const px=f.getImageData(0,0,w,512)
 for(let i=0;i<px.data.length;i+=4){
   const y=i/(4*w),a=ease((px.data[i]-133)/48)*ease((512-y)/72)*ease(y/260)
   px.data[i]=251;px.data[i+1]=249;px.data[i+2]=244;px.data[i+3]=204*a
 }
 f.putImageData(px,0,0);c.drawImage(field,0,0)
}):null
if(clearSky)clearSky.mapping=T.EquirectangularReflectionMapping
const mistSky=new T.Color(0xb3c1ca)
function weather(d,l,home){
 wetUniforms.uRain.value=rain?1:0
 sun.intensity=rain?.88:2.9;sun.color.setHex(rain?0xe3efff:0xffd1a3)
 skylight.color.setHex(rain?0xc9daf4:0xffecd8)
 scene.fog.color.setHex(rain?0x8796a2:0xe3cbb8)
 scene.backgroundIntensity=rain?.41:1
 if(ghat){
   const fog=skyMode===2,day=skyMode===0
   scene.background=fog?mistSky:day?clearSky:skyTex
   mountains.visible=!fog
   for(const ridge of mountains.children)ridge.material.color.setHex(day?0xa5d6ff:0xffffff)
   if(day||fog){
     skylight.color.setHex(fog?0xc7d5dd:0xe0efff)
     skylight.groundColor.setHex(0x998675)
     sun.color.setHex(0xfff3de);sun.intensity=fog?.67:2.64
     scene.fog.color.setHex(fog?0xb3c1ca:0xc8d9e7)
     scene.fog.density=fog?.022+.009*(.5+.5*sin(d/122)):.0045+.003*ease((d-1440)/460)*(1-ease((d-2630)/400))
     scene.backgroundIntensity=1.09
   }else skylight.groundColor.setHex(0x7c8aa3)
 }
 showers.visible=rain&&!(ghat&&d>1856&&d<1992)
 if(!rain)return
 scene.fog.density+=.009
 showers.position.copy(pos(d,l));showers.rotation.y=-heading(d)
 const count=detail===0?320:820
 rainGeometry.setDrawRange(0,count*2)
 for(let i=0;i<count;i++){
   const [a,b,c]=seeds[i],j=i*6
   const height=12*((b+10000-elapsed*1.52)%1)
   const z=8-39*((c+10000-d/39)%1)
   drops[j]=(a-.5)*32+height*.17
   drops[j+1]=height;drops[j+2]=z
   drops[j+3]=drops[j]-.056;drops[j+4]=height-.32;drops[j+5]=z+(home?0:v*.012)
 }
 rainGeometry.attributes.position.needsUpdate=true
}
// Reuse one strip buffer for both rear tyres. Sample by distance to keep
// marks continuous at different frame rates and across the banked hairpin.
const scuffs=new Float32Array(2*6*3*120),surfaceGeometry=new T.BufferGeometry()
surfaceGeometry.setAttribute('position',new T.BufferAttribute(scuffs,3))
const skidMarks=mesh(scene,surfaceGeometry,flat(0x171617,{
 transparent:true,opacity:.57,depthWrite:false,side:T.DoubleSide
}))
skidMarks.frustumCulled=false;skidMarks.layers.set(1)
let lastAxle=null,markIndex=0
function tyreMarks(home){
 if(home||countdown>0){
   if(markIndex){scuffs.fill(0);surfaceGeometry.attributes.position.needsUpdate=true}
   markIndex=0;lastAxle=null;skidMarks.visible=false
   return
 }
 skidMarks.visible=markIndex>0
 if(rain||v<9||!(sliding||slip>.58||keys.brake&&v>32)){lastAxle=null;return}
 if(lastAxle&&s-lastAxle.d<.32)return
 const axle={d:s,l:x-yaw*1.45}
 if(lastAxle&&s-lastAxle.d<6){
   let index=(markIndex++%120)*36
   for(const side of [-1,1]){
     const point=(at,w)=>pos(at.d-1.45,at.l+side*.88+w,.035)
     const a=point(lastAxle,-.102),b=point(lastAxle,.102),c=point(axle,.102),e=point(axle,-.102)
     for(const p of [a,b,c,a,c,e]){p.toArray(scuffs,index);index+=3}
   }
   surfaceGeometry.attributes.position.needsUpdate=true
 }
 lastAxle=axle
}
function renderWet(d,l,home){
tyreMarks(home)
let center=pos(d,l),up=new V(-bank(d)*cos(heading(d))+grade(d)*-sin(heading(d)),1,grade(d)*cos(heading(d))-bank(d)*sin(heading(d))).normalize()
let amount=ease((d-1500)/500)*(1-ease((d-2500)/300))
mountains.position.copy(cam.position);mountains.position.y-=12+amount*5
for(let q of grove)q.p.visible=q.base>d-94&&q.base<d+(quality?185:85)
scene.fog.density=.0056+amount*.0051
weather(d,l,home)
districtLighting(d,l,home)
let wet=rain?.89:city?.46:max(surfaceWet(d-1.45,l-.94),surfaceWet(d-1.45,l+.94))
player.tails.opacity=wet*(keys.brake?.79:.29);player.halo.opacity=keys.brake?1:.72
sun.target.position.copy(pos(d+9));sun.position.copy(sun.target.position).add(ghat&&skyMode===0?new V(-24,49,-21):new V(-31,22,-47))
sun.target.updateMatrixWorld()
if(prevQuality!==quality){
renderer.shadowMap.enabled=quality;sun.castShadow=quality
prevQuality=quality;scene.traverse(o=>{if(o.material)o.material.needsUpdate=true})
}
const smoke=sliding&&!rain&&wet<=.18
spray.visible=!home&&quality&&v>7&&(wet>.18||smoke)
if(spray.visible){
spray.material.opacity=smoke?.23:wet*min(.38,v*.012)
spray.material.size=smoke?.69:.36
for(let i=0;i<132;i++){let u=(elapsed*2.55+rnd(i+6))%1
sprayData[i*3]=(i%2?1:-1)*(.94+u*(rnd(i+41)-.2)*1.2);sprayData[i*3+1]=.08+u*rnd(i)*.51;sprayData[i*3+2]=1.89+u*2.54}
sprayGeo.attributes.position.needsUpdate=true}
updateProbe(d,l,home)
let puddles=detail===2&&(city||rain||d>1380&&d<2860)
wetUniforms.uQuality.value=puddles?1:0
if(puddles){
mirrorCam.copy(cam);mirrorCam.layers.set(0)
mirrorCam.position.copy(cam.position).sub(center).reflect(up).add(center)
mirrorCam.up.set(0,1,0).applyQuaternion(cam.quaternion).reflect(up).negate()
mirrorCam.lookAt(mirrorCam.position.clone().add(cam.getWorldDirection(new V).reflect(up)))
mirrorCam.updateMatrixWorld()
mirrorMatrix.multiplyMatrices(mirrorCam.projectionMatrix,mirrorCam.matrixWorldInverse)

renderer.shadowMap.autoUpdate=false
renderer.setRenderTarget(mirror);renderer.render(scene,mirrorCam);renderer.setRenderTarget(null)
renderer.shadowMap.autoUpdate=true
}
presentFrame(home)
}
// end of environment module

// One full-screen pass. Keep the car and the vanishing point crisp and
// only stretch the outer scenery. Performance mode stays on the direct path.
const filmTarget=new T.WebGLRenderTarget(1,1,{
 samples:renderer.capabilities.isWebGL2?2:0,
 colorSpace:T.SRGBColorSpace,depthBuffer:true
})
const screenScene=new T.Scene(),screenCam=new T.OrthographicCamera(-1,1,1,-1,0,1)
const film={
 frame:{value:filmTarget.texture},speedMix:{value:0},storm:{value:0},
 texel:{value:new T.Vector2()},focusMix:{value:0}
}
const filmMaterial=new T.ShaderMaterial({
 uniforms:film,depthTest:false,depthWrite:false,
 vertexShader:`
 varying vec2 coord;
 void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`
 varying vec2 coord;
 uniform sampler2D frame;
 uniform float speedMix,storm,focusMix;
 uniform vec2 texel;
 void main(){
   vec2 uv=coord,ray=uv-vec2(.5,.55);
   float edge=smoothstep(.16,.62,length(ray));
   float mask=smoothstep(.12,.29,abs(ray.x))+.45*smoothstep(.38,.55,abs(ray.y));
   vec2 delta=ray*edge*mask*speedMix*.009;
   vec3 col=texture2D(frame,uv).rgb;
   if(speedMix>.02){
     for(int i=1;i<=5;i++) col+=texture2D(frame,uv-delta*float(i)).rgb;
     col/=6.;
   }
   vec3 bloom=vec3(0.);
   for(int i=0;i<8;i++){
     float t=float(i)*2.39996;
     vec2 offset=texel*vec2(cos(t),sin(t))*(3.+float(i)*1.5);
     vec3 src=texture2D(frame,uv+offset).rgb;
     bloom+=max(vec3(0.),src-.57);
   }
   col+=bloom*.059;
   float luma=dot(col,vec3(.2126,.7152,.0722));
   vec3 tint=mix(vec3(1.07,1.01,.88),vec3(.8,.99,1.09),storm);
   col=mix(vec3(luma),col,mix(.90,.74,storm))*tint;
   col+=vec3(.003,.006,.01)*(1.-smoothstep(.0,.13,luma));
   col*=1.-.27*edge;
   col=mix(col,vec3(luma)*vec3(.64,1.11,1.26),.32*focusMix);
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
 }`
})
mesh(screenScene,new T.PlaneGeometry(2,2),filmMaterial).frustumCulled=false
function presentFrame(home){
 if(detail!==2){renderer.render(scene,cam);return}
 const {width,height}=renderer.domElement
 filmTarget.setSize(width,height)
 film.texel.value.set(1/width,1/height)
 film.speedMix.value=home||focusing||keys.rear?0:sat((v-18)/41)+(boost?.52:0)
 film.focusMix.value=!home&&focusing?1:0
 film.storm.value=city?.83:rain?1:0
 renderer.setRenderTarget(filmTarget)
 renderer.render(scene,cam)
 renderer.setRenderTarget(null)
 renderer.render(screenScene,screenCam)
}
