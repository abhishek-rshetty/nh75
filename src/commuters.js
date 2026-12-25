// Roadside people and rider poses. All dimensions are in local metres.
const denim=mat(0x253855),riderCoat=mat(0xb8481b),helmet=std(0xdde5ea,{roughness:.19,metalness:.31})
function ovalPart(g,m,x,y,z,w,h,d){
 const q=mesh(g,new T.SphereGeometry(1,14,10),m)
 q.position.set(x,y,z);q.scale.set(w,h,d);return q
}
function limb(g,m,a,b,top,bottom=top){
 const axis=b.clone().sub(a)
 const piece=mesh(g,new T.CylinderGeometry(bottom,top,axis.length(),10),m)
 piece.position.copy(a).lerp(b,.5)
 piece.quaternion.setFromUnitVectors(new V(0,1,0),axis.normalize())
 return piece
}
function commuterWheel(g,x,z,r,fat){
 const w=new T.Group()
 const hoop=mesh(w,new T.TorusGeometry(r-fat,fat,8,24),rubberTyre)
 hoop.rotation.y=pi/2
 discX(w,graphite,0,0,0,r-fat*1.72,.069,20)
 discX(w,alloy,0,0,0,.058,.13,16)
 for(let i=0;i<6;i++){
   const a=i*pi/3
   for(const k of [-1,1])rod(w,alloy,new V(k*.037,0,0),new V(k*.037,(r-fat*1.8)*sin(a),(r-fat*1.8)*cos(a)),.017)
 }
 consolidate(w);w.position.set(x,r,z);w.name='wheel';w.userData.radius=r;g.add(w)
}
function motorcycle(){
 const g=new T.Group()
 for(const z of [-.695,.695])commuterWheel(g,0,z,.318,z>0?.071:.057)
 for(const k of [-1,1]){
   rod(g,alloy,new V(k*.098,.327,-.699),new V(k*.098,.975,-.461),.047)
   rod(g,graphite,new V(k*.081,.32,.695),new V(k*.106,.49,.055),.064)
   rod(g,alloy,new V(k*.085,.35,.59),new V(k*.112,.756,.325),.037)
   rod(g,black,new V(k*.31,1,-.491),new V(k*.404,1.204,-.544),.018)
   ovalPart(g,seal,k*.406,1.21,-.544,.076,.049,.034)
   box(g,amber,k*.187,.786,.883,.058,.036,.042)
 }
 rod(g,graphite,new V(0,.41,.15),new V(0,.95,-.45),.12)
 discX(g,graphite,0,.464,-.088,.205,.328,16)
 for(let i=0;i<5;i++)box(g,alloy,0,.512+i*.032,-.14,.353,.011,.212)
 limb(g,alloy,new V(.197,.264,.13),new V(.197,.451,.875),.05,.079)
 limb(g,black,new V(.197,.452,.875),new V(.197,.46,.91),.057)
 ovalPart(g,enamel,0,.783,-.247,.218,.185,.348)
 ovalPart(g,seal,0,.792,.279,.184,.093,.483)
 bevel(g,enamel,0,.774,.63,.317,.129,.549,.06)
 box(g,seal,0,.626,.89,.233,.227,.044)
 box(g,red,0,.796,.919,.205,.073,.047)
 lettering(g,'KA 19  7521',.629,.916,.243,.072,'#f6f5ed','#191919')
 ovalPart(g,black,0,.906,-.646,.147,.14,.137)
 ovalPart(g,led,0,.908,-.749,.115,.11,.055)
 rod(g,graphite,new V(-.38,1,-.477),new V(.38,1,-.477),.032)
 // Helmet, visor, reflective jacket stripe, backpack and booted rider.
 ovalPart(g,denim,0,.889,.132,.199,.124,.184)
 const jacket=ovalPart(g,riderCoat,0,1.164,.03,.224,.367,.161)
 jacket.rotation.x=-.229
 bevel(g,denim,0,1.216,.18,.352,.431,.175,.078).rotation.x=-.208
 box(g,ivory,0,1.242,.271,.327,.033,.025)
 ovalPart(g,helmet,0,1.61,-.104,.164,.184,.189)
 ovalPart(g,glass,0,1.625,-.184,.163,.096,.148)
 ovalPart(g,seal,0,1.485,-.078,.132,.074,.113)
 for(const k of [-1,1]){
   const knee=new V(k*.213,.639,-.178),boot=new V(.225*k,.34,.13)
   limb(g,denim,new V(.111*k,.911,.159),knee,.118,.089)
   limb(g,denim,knee,boot,.083,.052)
   ovalPart(g,seal,.222*k,.336,.057,.069,.068,.154)
   const elbow=new V(.302*k,1.129,-.177),hand=new V(.326*k,1,-.479)
   limb(g,riderCoat,new V(.155*k,1.353,-.025),elbow,.091,.067)
   limb(g,graphite,elbow,hand,.067,.043)
   ovalPart(g,seal,hand.x,hand.y,hand.z,.072,.054,.07)
 }
 consolidate(g);contactPatch(g,.73,2.19)
 return g
}
function simpleBike(p){
 for(const z of [-.695,.695])discX(p,tire,0,.32,z,.32,.155,10)
 box(p,enamel,0,.623,.017,.356,.382,1.58)
 box(p,riderCoat,0,1.115,.02,.41,.635,.348)
 box(p,helmet,0,1.598,-.1,.311,.344,.327)
}
