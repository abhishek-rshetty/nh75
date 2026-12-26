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
// Splendor Plus commuter and Classic 350 roadster proportions, in metres.
const roadsterPaint=std(0x40533e,{metalness:.41,roughness:.32})
const isBike=id=>id===7||id===9
function motorcycle(id){
 const classic=id===9,axle=types[id].base/2,paint=classic?roadsterPaint:black
 const coat=classic?graphite:riderCoat
 const g=new T.Group()
 for(const z of [-axle,axle])commuterWheel(g,0,z,classic?.325:.31,classic?.063:.045)
 for(const k of [-1,1]){
   rod(g,alloy,new V(k*.098,.32,-axle),new V(k*.098,.975,-.461),.047)
   rod(g,graphite,new V(k*.081,.32,axle),new V(k*.106,.49,.055),.064)
   rod(g,alloy,new V(k*.085,.35,axle-.09),new V(k*.112,.756,.325),.037)
   rod(g,black,new V(k*.31,1,-.491),new V(k*.404,1.204,-.544),.018)
   ovalPart(g,seal,k*.406,1.21,-.544,.076,.049,.034)
   box(g,amber,k*.187,.786,.883,.058,.036,.042)
 }
 rod(g,graphite,new V(0,.41,.15),new V(0,.95,-.45),.12)
 discX(g,graphite,0,.464,-.088,.205,.328,16)
 for(let i=0;i<5;i++)box(g,alloy,0,.512+i*.032,-.14,.353,.011,.212)
 limb(g,alloy,new V(.197,.264,.13),new V(.197,.451,.875),.05,.079)
 limb(g,black,new V(.197,.452,.875),new V(.197,.46,.91),.057)
 ovalPart(g,paint,0,.783,-.247,classic?.221:.188,classic?.186:.146,.342)
 for(const k of [-1,1]){
   // Tank pinstripe, rear grab rail and indicators.
   ovalPart(g,classic?taxi:enamel,k*(classic?.211:.177),.793,-.245,.012,.026,.186)
   rod(g,alloy,new V(.144*k,.827,.478),new V(.151*k,.852,.824),.021)
   box(g,amber,k*.181,.877,-.724,.067,.052,.054)
 }
 rod(g,alloy,new V(-.151,.852,.824),new V(.151,.852,.824),.021)
 if(classic){
   bevel(g,seal,0,.858,.54,.346,.113,.336,.055)
   for(const z of [-axle,axle]){
     const guard=mesh(g,new T.TorusGeometry(.33,.069,8,16,pi*.86),paint)
     guard.position.set(0,.32,z);guard.rotation.set(0,pi/2,.22,'YXZ')
   }
   ovalPart(g,alloy,0,.48,.01,.186,.138,.18)
 }
 ovalPart(g,seal,0,.792,.279,.184,.093,.483)
 bevel(g,paint,0,.774,.63,.317,.129,.549,.06)
 box(g,seal,0,.626,.89,.233,.227,.044)
 box(g,red,0,.796,.919,.205,.073,.047)
 lettering(g,'KA 19  7521',.629,.916,.243,.072,'#f6f5ed','#191919')
 if(classic){
   ovalPart(g,paint,0,.906,-.646,.151,.14,.137)
   ovalPart(g,alloy,0,.908,-.747,.127,.124,.057)
   ovalPart(g,led,0,.908,-.763,.111,.107,.053)
 }else{
   bevel(g,paint,0,.927,-.656,.309,.252,.202,.052)
   bevel(g,led,0,.902,-.759,.235,.133,.047,.019)
   box(g,glass,0,1.026,-.748,.278,.063,.028)
 }
 rod(g,graphite,new V(-.38,1,-.477),new V(.38,1,-.477),.032)
 // Helmet, visor, reflective jacket stripe, backpack and booted rider.
 ovalPart(g,denim,0,.889,.132,.199,.124,.184)
 const jacket=ovalPart(g,coat,0,1.164,.03,.224,.367,.161)
 jacket.rotation.x=-.229
 bevel(g,denim,0,1.216,.18,.352,.431,.175,.078).rotation.x=-.208
 box(g,ivory,0,1.242,.271,.327,.033,.025)
 bevel(g,graphite,0,1.116,.287,.292,.136,.058,.026)
 box(g,alloy,0,1.166,.321,.251,.008,.006)
 ovalPart(g,classic?black:helmet,0,1.61,-.104,.164,.184,.189)
 ovalPart(g,glass,0,1.625,-.184,.17,.096,.148)
 for(const k of [-1,1])discX(g,graphite,k*.163,1.602,-.127,.037,.012,12)
 ovalPart(g,seal,0,1.485,-.078,.132,.074,.113)
 for(const k of [-1,1]){
   const knee=new V(k*.213,.639,-.178),boot=new V(.225*k,.34,.13)
   limb(g,denim,new V(.111*k,.911,.159),knee,.118,.089)
   limb(g,denim,knee,boot,.083,.052)
   ovalPart(g,seal,.222*k,.336,.057,.069,.068,.154)
   const elbow=new V(.302*k,1.129,-.177),hand=new V(.326*k,1,-.479)
   limb(g,coat,new V(.155*k,1.353,-.025),elbow,.091,.067)
   limb(g,graphite,elbow,hand,.067,.043)
   ovalPart(g,seal,hand.x,hand.y,hand.z,.072,.054,.07)
 }
 consolidate(g);contactPatch(g,.78,types[id].len)
 return g
}
function simpleBike(p,id){
 const a=types[id].base/2
 for(const z of [-a,a])discX(p,tire,0,.32,z,.32,.155,10)
 box(p,enamel,0,.623,.017,.356,.382,1.58)
 box(p,id===9?graphite:riderCoat,0,1.115,.02,.41,.635,.348)
 box(p,id===9?black:helmet,0,1.598,-.1,.311,.344,.327)
}

// Passenger auto. A 2 m wheelbase, exposed front wheel, fabric hood and
// rear engine cover give the RE its character even beside a full-size bus.
const khaki=mat(0xb88a51),skinTone=mat(0x914f31)
function passengerAuto(){
 const g=new T.Group()
 for(const k of [-1,1])commuterWheel(g,k*.608,.906,.216,.055)
 commuterWheel(g,0,-1.094,.216,.055)
 bevel(g,mint,0,.34,.159,1.25,.21,2.263,.081)
 bevel(g,mint,0,.609,.908,1.28,.58,.795,.094)
 bevel(g,seal,0,.708,.637,1.11,.137,.434,.066)
 bevel(g,seal,0,.882,.913,1.074,.365,.129,.058)
 bevel(g,mint,0,.498,-.344,.574,.22,.326,.043)
 bevel(g,seal,0,.638,-.37,.64,.128,.391,.06)
 bevel(g,seal,0,.807,-.216,.56,.323,.096,.047)
 bevel(g,mint,0,.678,-.921,1.088,.491,.462,.115)
 bevel(g,taxi,0,.459,-1.055,.211,.149,.517,.071)
 bevel(g,taxi,0,1.585,.128,1.302,.219,2.32,.104)
 bevel(g,taxi,0,1.14,1.15,1.272,.821,.269,.091)
 bevel(g,seal,0,1.258,1.291,1.021,.428,.037,.018)
 bevel(g,glass,0,1.26,1.312,.946,.351,.025,.011)
 box(g,seal,0,1.483,.13,1.318,.047,2.289)
 box(g,seal,0,.309,1.31,1.298,.068,.058)
 for(let i=0;i<4;i++)box(g,graphite,0,.78-.047*i,1.313,.702,.019,.021)
 lettering(g,'KA 02  6214',.499,1.321,.472,.111,'#ffcb23','#141610')
 for(const k of [-1,1]){
   rod(g,taxi,new V(k*.508,.84,-1.103),new V(k*.564,1.516,-.94),.053)
   rod(g,graphite,new V(k*.604,.409,-.087),new V(k*.608,1.49,-.087),.038)
   rod(g,seal,new V(k*.507,1.177,-1.02),new V(k*.69,1.265,-1.033),.023)
   ovalPart(g,seal,k*.684,1.27,-1.05,.067,.094,.042)
   box(g,red,k*.499,.62,1.316,.125,.17,.037)
   box(g,amber,k*.499,.752,1.316,.119,.071,.038)
   ovalPart(g,led,k*.384,.693,-1.152,.102,.078,.033)
   box(g,amber,k*.422,.816,-1.143,.081,.043,.039)
   const hand=new V(k*.236,.965,-.669),elbow=new V(k*.231,.985,-.489)
   limb(g,khaki,new V(k*.147,1.126,-.4),elbow,.067,.054)
   limb(g,skinTone,elbow,hand,.046,.035)
   ovalPart(g,skinTone,hand.x,hand.y,hand.z,.053,.05,.061)
   const knee=new V(k*.168,.701,-.645)
   limb(g,denim,new V(k*.108,.765,-.389),knee,.092,.078)
   limb(g,denim,knee,new V(k*.187,.484,-.593),.071,.053)
   ovalPart(g,black,k*.187,.478,-.634,.066,.044,.112)
   box(g,graphite,k*.594,.24,1.161,.137,.292,.035)
   box(g,graphite,k*.604,.396,.04,.068,.052,.868)
 }
 ovalPart(g,khaki,0,.949,-.398,.233,.304,.139)
 ovalPart(g,skinTone,0,1.307,-.423,.111,.14,.122)
 ovalPart(g,seal,0,1.388,-.404,.119,.081,.137)
 rod(g,graphite,new V(-.304,.962,-.678),new V(.304,.962,-.678),.032)
 box(g,seal,.349,.969,-.878,.212,.135,.116)
 const screen=glass.clone();screen.transparent=true;screen.opacity=.4;screen.depthWrite=false
 box(g,screen,0,1.193,-1.026,1.073,.627,.018).rotation.x=.231
 rod(g,seal,new V(.057,.887,-1.116),new V(-.384,1.279,-1.035),.016)
 consolidate(g);contactPatch(g,1.33,2.58)
 return g
}
function simpleAuto(g){
 box(g,mint,0,.621,.05,1.28,.56,2.393)
 box(g,glass,0,1.179,.113,1.19,.661,2.16)
 box(g,taxi,0,1.587,.13,1.306,.231,2.334)
 box(g,taxi,0,1.178,1.21,1.261,.641,.18)
 discX(g,tire,0,.216,.906,.216,1.161,10)
 discX(g,tire,0,.216,-1.094,.216,.142,10)
}
