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
     align(spot,z,side*5.5);spot.rotation.x-=pi/2;spot.position.y+=.035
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
const cityBeams=new T.Group()
scene.add(cityBeams)
const lampGlow=flat(0xe1f3ff,{transparent:true,map:shadow.map,opacity:.23,blending:T.AdditiveBlending,depthWrite:false})
if(city){
 for(const side of [-1,1]){
   const lamp=mesh(cityBeams,new T.PlaneGeometry(4.4,17),lampGlow)
   lamp.rotation.x=-pi/2;lamp.position.set(side*.84,.088,-8)
 }
 cityBeams.layers.set(1)
}
if(!ghat)for(let d=-60;d<3240;d+=60)districtChunk(d)
function districtZone(d){
 return d<680?'CENTRAL':d<1320?'METRO FLYOVER':d<2080?'NIGHT MARKET':'EAST RING'
}
function districtHint(){
 return abs(curv(s+70))>.008?(curv(s+70)>0?'RIGHT BEND　›':'‹　 LEFT BEND'):boost?'BOOST':''
}
function districtLighting(d,l,home){
 if(ghat)return
 mountains.visible=false
 if(city){
   cityBeams.visible=!home
   align(cityBeams,d,l)
   scene.backgroundIntensity=.055;scene.fog.color.setHex(0x283459)
   scene.fog.density=rain?.011:.0075
   sun.intensity=.68;sun.color.setHex(0x9cbfff)
   skylight.color.setHex(0x87a4ed);skylight.intensity=1.18
 }
}
