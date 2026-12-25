// Road fleet. Keep rolling assemblies separate from the batched bodywork.
const enamel=std(0xd32622,{metalness:.22,roughness:.32}),ivory=std(0xe9e5d8,{metalness:.24,roughness:.36})
const fleetGlass=std(0x1c3341,{roughness:.16,metalness:.55,envMapIntensity:1.2})
const tankSteel=std(0xd5dde2,{metalness:.64,roughness:.32,envMapIntensity:1.02})
const safety=std(0xe76218,{metalness:.16,roughness:.43})
function bevel(p,m,x,y,z,w,h,l,r=.06){
 const g=new T.BoxGeometry(w,h,l,6,6,6),v=g.attributes.position
 const a=new V(w/2-r,h/2-r,l/2-r),b=a.clone().negate(),pt=new V(),core=new V()
 for(let i=0;i<v.count;i++){
   pt.fromBufferAttribute(v,i);core.copy(pt).clamp(b,a)
   pt.sub(core).setLength(r).add(core)
   v.setXYZ(i,pt.x,pt.y,pt.z)
 }
 g.computeVertexNormals()
 const o=mesh(p,g,m);o.position.set(x,y,z);return o
}
function heavyAxles(root,p,axles,r){
 for(const z of axles){
   discX(p,seal,0,r,z,.13,2.15,12)
   for(const k of [-1,1]){
     wheel(root,k,1.099,z,r,'truck')
     discX(p,seal,k*1.19,r+.03,z,r+.026,.019)
     const guard=mesh(p,new T.TorusGeometry(r+.071,.051,6,28,pi),seal)
     guard.rotation.y=pi/2;guard.position.set(k*1.223,r,z)
     box(p,seal,k*1.052,.392,z+r+.068,.37,.53,.047)
   }
 }
}
function fleetFront(p,d,base,roof,finish,bus){
 const h=(base+roof)/2
 bevel(p,seal,0,h,-d-.015,2.34,roof-base+.118,.124,.058)
 for(const k of [-1,1]){
   bevel(p,fleetGlass,k*.565,h,-d-.068,1.102,roof-base,.079,.038)
   rod(p,seal,new V(k*.32,base+.012,-d-.136),new V(k*.66,h-.046,-d-.136),.031)
   rod(p,seal,new V(k*.41,h-.285,-d-.147),new V(k*.922,h+.202,-d-.147),.032)
   rod(p,graphite,new V(k*1.095,roof-.146,-d),new V(k*1.395,roof-.141,-d-.16),.06)
   rod(p,graphite,new V(k*1.395,roof-.141,-d-.16),new V(k*1.395,h,-d-.166),.044)
   bevel(p,seal,k*1.391,h,-d-.153,.192,.501,.155,.065)
   box(p,alloy,k*1.39,h,-d-.068,.151,.436,.019)
   bevel(p,graphite,k*.928,.843,-d-.039,.462,.352,.158,.064)
   for(const j of [-1,1]){
     const lamp=mesh(p,new T.CylinderGeometry(.079,.079,.052,18),j===1?led:running)
     lamp.rotation.x=pi/2;lamp.position.set(k*(.92+j*.095),.869,-d-.115)
   }
   box(p,amber,k*.929,.731,-d-.133,.319,.049,.027)
   box(p,amber,k*1.043,roof+.117,-d-.071,.161,.048,.043)
 }
 bevel(p,seal,0,1.014,-d-.041,1.32,.59,.123)
 for(let j=0;j<6;j++)box(p,bus?alloy:graphite,0,.799+j*.083,-d-.106,1.25,.025,.032)
 bevel(p,finish,0,.545,-d-.011,2.48,.242,.255,.086)
 box(p,seal,0,.372,-d-.043,2.27,.095,.147)
 lettering(p,bus?'KA 19 F 1075':'KA 52 T 4183',.568,-d-.15,.554,.13,'#ffbb19','#21180e')
}
function fleetBack(p,d){
 for(const k of [-1,1]){
   bevel(p,seal,k*.972,.776,d+.015,.419,.31,.118,.054)
   for(const j of [-1,0,1])box(p,j===0?amber:red,k*(.97+.122*j),.787,d+.076,.092,.139,.028)
   box(p,red,k*1.069,1.174,d+.021,.147,.08,.023)
 }
}
function sideMark(p,side,x,y,z,w,h,draw){
 const map=texture(1024,144,draw)
 const panel=mesh(p,new T.PlaneGeometry(w,h),flat(0xffffff,{map}))
 panel.position.set(side*x,y,z);panel.rotation.y=side*pi/2
}
function buildCoach(root,p){
 const d=types[2].len/2
 // Red lower apron, warm aluminium window frames and a rounded roof cap.
 bevel(p,enamel,0,1.421,0,2.49,.807,d*2,.114)
 bevel(p,enamel,0,.811,0,2.024,.436,d*2,.095)
 // The lower skirt and pinstripe stop at the wheel openings.
 for(const [z0,z1] of [[-d,-3.83],[-2.71,2.52],[3.64,d]]){
   bevel(p,enamel,0,.861,(z0+z1)/2,2.488,.517,z1-z0,.062)
   for(const sign of [-1,1])box(p,ivory,sign*1.247,.669,(z0+z1)/2,.028,.047,z1-z0)
 }
 bevel(p,ivory,0,2.43,0,2.476,1.76,d*2,.153)
 bevel(p,ivory,0,3.285,0,2.49,.284,d*2-.038,.136)
 for(const z of [-3.04,-.43,2.63])bevel(p,graphite,0,3.45,z,1.014,.13,.71,.05)
 for(const k of [-1,1]){
   const X=k*1.247
   for(let i=0;i<10;i++){
     const z=-4.707+1.043*i
     if(k<0&&(i===0||i===9)){
       box(p,seal,X,1.713,z,.039,2.268,1.012)
       for(const j of [-1,1]){
         box(p,fleetGlass,X+k*.026,2.176,z+j*.232,.026,1.194,.398)
         box(p,graphite,X+k*.028,1.074,z+j*.232,.021,.827,.407)
       }
       box(p,alloy,X+k*.055,.564,z,.19,.083,.982)
       continue
     }
     bevel(p,seal,X,2.24,z,.074,1.065,1.006,.036)
     box(p,fleetGlass,X+k*.04,2.24,z,.023,.977,.919)
     box(p,graphite,X+k*.059,2.591,z,.026,.046,.964)
     box(p,graphite,X+k*.06,2.142,z,.026,.854,.038)
     for(let a=0;a<2;a++)box(p,alloy,X+k*.063,1.903+a*.139,z,.024,.019,.956)
   }
   for(const [y,h,m] of [[3.073,.061,enamel],[2.857,.046,graphite],[1.686,.07,enamel],[1.566,.031,amber]])box(p,m,X,y,0,.032,h,10.58)
   for(const z of [-1.59,-.53,.53,1.59]){
     box(p,graphite,X,1.057,z,.034,.682,.018)
     box(p,alloy,X+k*.019,1.29,z+.245,.017,.041,.152)
   }
   for(const z of [-4.82,-1.87,1.91,4.77])box(p,amber,1.261*k,.816,z,.048,.079,.174)
   sideMark(p,k,1.275,1.359,.065,3.61,.419,g=>{
     g.fillStyle='#af201c';g.fillRect(0,0,1024,144)
     g.fillStyle='#fff6db';g.font='italic 900 99px Arial';g.fillText('K S R T C',35,108)
     g.font='bold 66px Arial';g.fillText('KARNATAKA',570,98,427)
   })
   for(let i=0;i<9;i++)box(p,graphite,X+k*.011,.895+i*.05,4.57,.024,.024,.764)
 }
 fleetFront(p,d,1.665,2.795,ivory,true)
 lettering(p,'75    MANGALURU',3.021,-d-.092,2.094,.324,'#161a17','#ffb52a')
 lettering(p,'K S R T C',1.458,-d-.094,1.057,.196,'#b9231d','#fff1c6')
 bevel(p,seal,0,2.287,d+.018,2.15,1.073,.141)
 bevel(p,fleetGlass,0,2.291,d+.079,2.033,.959,.056,.025)
 for(let j=0;j<4;j++)box(p,graphite,0,1.964+j*.131,d+.119,2.08,.023,.025)
 lettering(p,'KARNATAKA   •   75',3.023,d+.044,1.878,.282,'#192222','#ffd27b')
 lettering(p,'K S R T C',1.46,d+.056,1.337,.229,'#c32621','#fff4d4')
 for(let j=0;j<6;j++)box(p,graphite,0,.821+.063*j,d+.047,1.24,.031,.026)
 bevel(p,graphite,0,.529,d-.002,2.49,.249,.246)
 lettering(p,'KA 19 F 1075',.553,d+.129,.567,.139,'#ffc32a','#201609')
 fleetBack(p,d)
 heavyAxles(root,p,[-3.27,3.08],.487)
}
function buildFuelRig(root,p){
 const d=types[5].len/2,cab=std(0x117c89,{metalness:.32,roughness:.3})
 bevel(p,cab,0,2.158,-d+1.334,2.47,2.262,2.688,.15)
 bevel(p,cab,0,.83,-d+1.334,2.02,.514,2.688,.078)
 for(const [a,b] of [[-7.2,-6.58],[-5.44,-4.522]])bevel(p,cab,0,.882,(a+b)/2,2.466,.523,b-a,.067)
 bevel(p,ivory,0,3.314,-d+1.344,2.493,.204,2.69,.101)
 bevel(p,ivory,0,3.438,-d+.16,2.43,.116,.469,.049)
 fleetFront(p,d,1.924,2.975,ivory,false)
 lettering(p,'COASTAL   FREIGHT',1.585,-d-.059,1.774,.223,'#07565b','#fff6d8')
 for(const k of [-1,1]){
   bevel(p,seal,k*1.235,2.424,-6.022,.086,1.104,1.924,.041)
   box(p,fleetGlass,k*1.278,2.428,-6.023,.021,1.015,1.794)
   box(p,graphite,k*1.296,2.428,-6.412,.017,1.035,.052)
   box(p,graphite,k*1.242,2.044,-4.928,.019,2.106,.021)
   box(p,ivory,k*1.245,1.709,-5.867,.027,.15,2.359)
   box(p,seal,k*1.257,1.592,-5.273,.031,.069,.26)
   for(const h of [.491,.752])box(p,alloy,k*1.164,h,-4.976,.292,.062,.652)
   for(const z of [-1.6,1.05])bevel(p,graphite,k*.949,.724,z,.489,.575,1.898)
   for(const h of [.569,.862])box(p,silver,k*1.241,h,.072,.074,.088,5.422)
   for(const z of [-2.57,-.88,.83,2.541])box(p,steel,k*1.22,.895,z,.063,.692,.101)
 }
 box(p,graphite,0,.877,0,1.796,.271,14.07)
 // Revolve a stepped cross-section. Slightly flattened ends, rolled seams,
 // alternating bands and braces give the tank a separate chassis.
 const drum=mesh(p,new T.LatheGeometry([[.001,-4.13],[.46,-4.106],[.875,-4.046],[1.131,-3.918],[1.195,-3.751],[1.195,6.628],[1.149,6.782],[.91,6.927],[.53,6.987],[.001,7.014]].map(([r,z])=>new T.Vector2(r,z)),48),tankSteel)
 drum.rotation.x=pi/2;drum.position.y=2.292
 for(const z of [-3.695,-1.196,1.425,4.047,6.594]){
   const ring=mesh(p,new T.TorusGeometry(1.204,.031,6,40),alloy)
   ring.position.set(0,2.292,z)
   box(p,graphite,0,1.142,z,1.79,.262,.137)
 }
 for(const k of [-1,1]){
   for(const [h,m,thick] of [[2.305,safety,.211],[2.118,cab,.085]])box(p,m,k*1.195,h,1.424,.017,thick,10.444)
   sideMark(p,k,1.209,2.587,1.478,3.17,.433,g=>{
     g.fillStyle='#07565b';g.fillRect(0,0,1024,144)
     g.fillStyle='#fff7df';g.font='italic 900 96px Arial';g.textAlign='center';g.fillText('COASTAL   FUELS',512,107,965)
   })
   for(const z of [-3.24,-.846,1.548,3.942,6.336])box(p,steel,k*.465,3.605,z,.037,.593,.039)
   box(p,alloy,k*.465,3.895,1.55,.044,.049,9.687)
   box(p,steel,k*.453,3.497,1.512,.116,.06,10.114)
 }
 for(let j=0;j<4;j++){
   const hatch=mesh(p,new T.CylinderGeometry(.31,.34,.144,18),graphite)
   hatch.position.set(0,3.519,-2.428+j*2.529)
 }
 for(const x of [-.29,.29])box(p,alloy,x,2.279,7.113,.056,2.884,.069)
 for(let i=0;i<11;i++)box(p,graphite,0,.96+i*.259,7.145,.59,.041,.068)
 for(const side of [-1,1]){
   box(p,seal,side*.9,.588,6.88,.514,.694,.068)
   box(p,graphite,side*.943,.904,7.04,.461,.756,.158)
   box(p,steel,side*.29,3.091,6.971,.068,.067,.348)
   box(p,steel,side*.29,1.541,6.97,.068,.067,.356)
 }
 box(p,graphite,0,.783,7.083,2.381,.42,.139)
 lettering(p,'FLAMMABLE',2.278,6.963,.705,.198,'#bd221a','#fff6d8',-.716).rotation.y=-.191
 lettering(p,'NO SMOKING',2.278,6.963,.705,.198,'#bd221a','#fff6d8',.713).rotation.y=.191
 lettering(p,'HORN     OK     PLEASE',1.164,7.157,1.907,.263,'#07565b','#ffedab')
 bevel(p,safety,0,.495,7.083,2.456,.238,.185,.056)
 const hazard=texture(512,64,g=>{
   g.fillStyle='#ffbb21';g.fillRect(0,0,512,64);g.fillStyle='#16191b'
   for(let i=-1;i<10;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64+31,0);g.lineTo(i*64+67,64);g.lineTo(i*64+36,64);g.fill()}
 })
 mesh(p,new T.PlaneGeometry(2.38,.176),flat(0xffffff,{map:hazard})).position.set(0,.489,7.18)
 lettering(p,'KA 52 T 4183',.786,7.19,.584,.137,'#ffbb19','#24180e')
 fleetBack(p,7.11)
 heavyAxles(root,p,[-6.01,-3.42,3.37,4.787,6.203],.49)
}
function heavyVehicle(i){
 const root=new T.Group(),p=new T.Group()
 root.add(p)
 box(p,seal,0,.674,0,1.547,.33,types[i].len-.349)
 if(i===2)buildCoach(root,p)
 else buildFuelRig(root,p)
 consolidate(p);contactPatch(root,types[i].w,types[i].len)
 return root
}
