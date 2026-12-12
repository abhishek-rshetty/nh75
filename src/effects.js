cam.layers.enable(1)
let sprint=false,recordKey='ghat4',prevQuality,frameIndex=0
function setRoute(short){sprint=short;recordKey=short?'ghat4short':'ghat4';try{best=+localStorage[recordKey]||0}catch{best=0}}
const focusStart=2000,focusEnd=2500
const mountains=new T.Group;scene.add(mountains)
const ridgeTex=texture(1024,512,(g,w,h)=>{
g.fillStyle='rgb(140,140,140)';g.fillRect(0,0,w,h)
for(let j=0;j<7;j++){
let n=12<<j,m=5<<j,c=document.createElement('canvas');c.width=n;c.height=m;let t=c.getContext('2d'),p=t.createImageData(n,m)
for(let i=0;i<n*m;i++){let v=Math.random()*245;p.data.set([v,v,v,255],4*i)}
t.putImageData(p,0,0);g.globalAlpha=.31-j*.026;g.drawImage(c,0,0,w,h)}
})
ridgeTex.wrapS=ridgeTex.wrapT=T.RepeatWrapping
for(let j=0;j<4;j++){
let geo=new T.BufferGeometry(),pts=[],uv=[],ix=[],col=[],N=464,L=8
for(let n=0;n<=N;n++){
let a=2*pi*n/N
for(let k=0;k<=L;k++){
let f=k/L,angle=a+.06*f*sin(a*7+j)
let rough=sin(angle*23+j)*3+sin(angle*48+f*6)*1.3+sin(a*130)*.9+rnd(n%N+f*21)*1.6
let rad=326-62*j-f*45+rough*.8+sin(9*angle)*7
let peak=34-14*j+16*sin(angle*6+j*1.9)+8*sin(angle*13-j*.7)+rough
let y=peak-f*84-f*f*68
pts.push(cos(a)*rad,y,sin(a)*rad);uv.push(n/N*8+.15*f,f*1.75)
let lit=sat(.5+.27*cos(6*angle+j*1.9)+.19*sin(angle*19+2*f)+.13*cos(angle*53+f*8)+.15*(rnd(n%N)-.5))
let c=new T.Color([0xad8380,0x766376,0x354865,0x102e35][j]).lerp(new T.Color([0xffce97,0xd69176,0x899299,0x516950][j]),lit*.67)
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
const crowns=trees.slice(0,4).map(m=>{
let crown=m.clone()
crown.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <alphatest_fragment>',`
vec2 leaf=(vMapUv-vec2(.5,.65))*vec2(2.14,3.08);
float island=length(leaf)+.042*sin(leaf.x*28.)+.037*cos(leaf.y*23.);
if(island>.986) discard;
#include <alphatest_fragment>`)}
return crown})
const grove=[],bark=std(0x514136),stem=new T.CylinderGeometry(.065,.18,1,6)
for(let base=1980;base<2520;base+=60){
let p=new T.Group;scene.add(p);grove.push({p,base})
let foliage=crowns.map(t=>batch(p,t)),limbs=[]
function branch(a,b,scale){let d=b.clone().sub(a),m=new T.Matrix4().compose(a.clone().lerp(b,.5),new T.Quaternion().setFromUnitVectors(new V(0,1,0),d.clone().normalize()),new V(scale,d.length(),scale));limbs.push(m)}
for(let k=0;k<12;k++){
let z=base+5*k,w=half(z),seed=rnd(z+34),X=w+1.36+seed*2.5,H=8+6*rnd(z+112)
let root=pos(z,X,-.38),top=pos(z,X-.52,H*.79)
branch(root,top,1.25)
for(let n=0;n<5;n++){
let a=2*pi*n/5+z,mid=root.clone().lerp(top,.49+.08*n),tip=pos(z+2*sin(a),X+cos(a)*2.7,H*(.63+.104*n))
branch(mid,tip,.63)
for(let i=0;i<2;i++){
let right=new V(cos(a+i*pi*.5),.01,sin(a+i*pi*.5)).multiplyScalar(2.6+seed),lo=tip.clone().add(new V(0,-2.25,0)),hi=tip.clone().add(new V(.4,4.45,0))
foliage[(n+k)%4].q(lo.clone().sub(right),lo.clone().add(right),hi.clone().add(right),hi.clone().sub(right),n<2?0x94b797:0xfff3bc)
}}
}
let trunks=new T.InstancedMesh(stem,bark,limbs.length);limbs.forEach((v,i)=>trunks.setMatrixAt(i,v));p.add(trunks);trunks.castShadow=true
for(let f of foliage){f.end();let obj=p.children[p.children.length-1],attr=obj.geometry.attributes.uv;obj.castShadow=true;for(let n=0;n<attr.count;n++)attr.setY(n,.32+attr.getY(n)*.66)}
}
const sprayData=new Float32Array(3*132),sprayGeo=new T.BufferGeometry
sprayGeo.setAttribute('position',new T.BufferAttribute(sprayData,3))
const sprayMap=texture(32,32,g=>{let r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'#e9f3ffb0');r.addColorStop(1,'#ffffff00');g.fillStyle=r;g.fillRect(0,0,32,32)})
const spray=new T.Points(sprayGeo,new T.PointsMaterial({color:0xe3f4ff,map:sprayMap,transparent:true,size:.385,opacity:.29,depthWrite:false}))
player.p.add(spray);spray.frustumCulled=false
function renderWet(d,l,home){
let center=pos(d,l),up=new V(-bank(d)*cos(heading(d))+grade(d)*-sin(heading(d)),1,grade(d)*cos(heading(d))-bank(d)*sin(heading(d))).normalize()
let amount=ease((d-1500)/500)*(1-ease((d-2500)/300))
mountains.position.copy(cam.position);mountains.position.y-=12+amount*5
for(let q of grove)q.p.visible=q.base>d-94&&q.base<d+(quality?185:85)
scene.fog.density=.0044+amount*.0055
player.tails.opacity=keys.brake?.91:.32;player.halo.opacity=keys.brake?1:.58
sun.target.position.copy(pos(d+9));sun.position.copy(sun.target.position).add(new V(-25,36,-43))
sun.target.updateMatrixWorld()
if(prevQuality!==quality){
renderer.shadowMap.enabled=quality;sun.castShadow=quality
prevQuality=quality;scene.traverse(o=>{if(o.material)o.material.needsUpdate=true})
}
spray.visible=!home&&quality&&v>7
if(spray.visible){
spray.material.opacity=min(.35,v*.008)
for(let i=0;i<132;i++){let u=(elapsed*2.55+rnd(i+6))%1
sprayData[i*3]=(i%2?1:-1)*(.94+u*(rnd(i+41)-.2)*1.2);sprayData[i*3+1]=.08+u*rnd(i)*.51;sprayData[i*3+2]=1.89+u*2.54}
sprayGeo.attributes.position.needsUpdate=true}
wetUniforms.uQuality.value=quality?1:0
if(quality){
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
renderer.render(scene,cam)
}
// end of environment module
