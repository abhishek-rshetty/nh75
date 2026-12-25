// Coordinates in metres. Local -Z is forward, Y is up. Build the small
// components once, then batch rigid pieces by material before cloning traffic.
const rubberTyre=std(0x151619,{roughness:.9}),seal=std(0x111417,{roughness:.55}),
 alloy=std(0xc5c9cb,{roughness:.25,metalness:.76,envMapIntensity:1.55}),
 graphite=std(0x333941,{roughness:.33,metalness:.59,envMapIntensity:1.12}),
 lens=std(0x570716,{roughness:.14,metalness:.44}),
 porcelain=std(0xefebe0,{roughness:.33,metalness:.28}),
 chromeLine=flat(0xbec5c7),running=flat(0xe0f5ff)
function consolidate(group){
 const sets=new Map()
 for(const o of group.children.slice()){
   if(!o.isMesh||o.material.transparent||o.layers.mask!==1)continue
   const key=o.material
   if(!sets.has(key))sets.set(key,{pos:[],norm:[],uv:[],idx:[]})
   const a=sets.get(key),geo=o.geometry,base=a.pos.length/3
   o.updateMatrix()
   const normalMatrix=new T.Matrix3().getNormalMatrix(o.matrix)
   const vec=new V(),attrs=geo.attributes
   for(let i=0;i<attrs.position.count;i++){
     vec.fromBufferAttribute(attrs.position,i).applyMatrix4(o.matrix)
     a.pos.push(vec.x,vec.y,vec.z)
     vec.fromBufferAttribute(attrs.normal,i).applyNormalMatrix(normalMatrix)
     a.norm.push(vec.x,vec.y,vec.z)
     if(attrs.uv)a.uv.push(attrs.uv.getX(i),attrs.uv.getY(i))
     else a.uv.push(0,0)
   }
   const index=geo.index?.array
   for(let i=0;i<(index?.length??attrs.position.count);i++)a.idx.push(base+(index?index[i]:i))
   group.remove(o)
 }
 for(const [material,a] of sets){
   const geo=new T.BufferGeometry()
   for(const [name,arr,n] of [['position',a.pos,3],['normal',a.norm,3],['uv',a.uv,2]])geo.setAttribute(name,new T.Float32BufferAttribute(arr,n))
   geo.setIndex(a.idx)
   const o=mesh(group,geo,material)
   o.castShadow=!material.isMeshBasicMaterial
   o.receiveShadow=true
 }
}
function skin(p,m,rows,reverse=false){
 const geo=new T.BufferGeometry(),pts=[],indices=[],cols=rows[0].length
 for(const row of rows)for(const pt of row)pts.push(...pt)
 for(let j=0;j<rows.length-1;j++)for(let i=0;i<cols-1;i++){
   const a=j*cols+i,b=a+1,c=a+cols,d=c+1
   if(reverse)indices.push(a,b,c,b,d,c)
   else indices.push(a,c,b,b,c,d)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 geo.setIndex(indices);geo.computeVertexNormals()
 return mesh(p,geo,m)
}
function piping(p,m,r,points,n=14){
 const path=new T.CatmullRomCurve3(points.map(q=>new V(...q)))
 return mesh(p,new T.TubeGeometry(path,n,r,6,false),m)
}
function discX(p,m,x,y,z,r,thick,n=32){
 const o=mesh(p,new T.CylinderGeometry(r,r,thick,n),m)
 o.rotation.z=pi/2;o.position.set(x,y,z);return o
}
function lettering(p,text,y,z,w,h,bg,fg,x=0){
 const map=texture(512,112,g=>{
   g.fillStyle=bg;g.fillRect(0,0,512,112)
   g.lineWidth=4;g.strokeStyle=fg;g.strokeRect(5,5,502,102)
   g.fillStyle=fg;g.font='bold 75px Arial';g.textAlign='center'
   g.fillText(text,256,83,477)
 })
 const o=mesh(p,new T.PlaneGeometry(w,h),flat(0xffffff,{map}))
 o.position.set(x,y,z);if(z<0)o.rotation.y=pi
 return o
}
function contactPatch(p,w,len){
 for(const [scale,opacity] of [[1.24,.72],[1.61,.42]]){
   const m=shadow.clone();m.opacity=opacity
   const o=mesh(p,new T.PlaneGeometry(w*scale,len*scale),m)
   o.rotation.x=-pi/2;o.position.y=.024
 }
}
const rimTemplates=new Map()
function wheel(p,side,x,z,r,style){
 const heavy=style==='truck',key=style+side
 if(!rimTemplates.has(key)){
   const wheel=new T.Group(),w=heavy?.34:.32
   // Rolled shoulder, recessed bead and a tread with two circumferential grooves.
   const tyreSection=[[.63,-w],[.86,-w],[.97,-w*.84],[1,-w*.66],[1,-.105],[.978,-.09],[1,-.074],[1,.074],[.978,.09],[1,.105],[1,w*.66],[.97,w*.84],[.86,w],[.68,w],[.63,w*.91],[.63,-w]]
   const tyreMesh=mesh(wheel,new T.LatheGeometry(tyreSection.map(([r,h])=>new T.Vector2(r,h)),40),rubberTyre)
   tyreMesh.rotation.z=-pi/2
   const rimR=heavy?.55:style==='sedan'?.62:.69
   discX(wheel,seal,side*(w-.06),0,0,rimR,.075)
   discX(wheel,graphite,side*(w-.009),0,0,rimR*.77,.026)
   const lip=mesh(wheel,new T.TorusGeometry(rimR,.026,6,40),alloy)
   lip.rotation.y=pi/2;lip.position.x=side*w
   const spokes=heavy?10:style==='ev'?5:style==='y'?9:6
   for(let i=0;i<spokes;i++){
     const a=i*pi*2/spokes
     if(heavy){
       if(!i)discX(wheel,alloy,side*(w+.01),0,0,.54,.044)
       discX(wheel,seal,side*(w+.036),.405*sin(a),.405*cos(a),.081,.018,10)
       discX(wheel,graphite,side*(w+.064),.208*sin(a),.208*cos(a),.035,.08,6)
     }else{
       for(const dir of [-1,1]){
         const tip=a+.09+dir*(style==='ev'?.21:.12)
         rod(wheel,style==='y'?graphite:alloy,new V(side*(w+.04),.127*sin(a),.127*cos(a)),new V(side*(w+.012),rimR*sin(tip),rimR*cos(tip)),style==='sedan'?.054:.076)
       }
       if(style==='ev'||style==='y'){
         const fin=box(wheel,graphite,side*(w+.001),.47*sin(a),.47*cos(a),.055,.156,.34)
         fin.rotation.x=-a-.16
       }
     }
   }
   discX(wheel,heavy?graphite:alloy,side*(w+.045),0,0,heavy?.19:.163,.084,20)
   discX(wheel,seal,side*(w+.092),0,0,.1,.02,18)
   if(!heavy)for(let i=0;i<5;i++){
     const a=i*pi*.4
     discX(wheel,graphite,side*(w+.091),.129*sin(a),.129*cos(a),.023,.023,6)
   }
   consolidate(wheel);rimTemplates.set(key,wheel)
 }
 const wh=rimTemplates.get(key).clone()
 wh.scale.setScalar(r);wh.position.set(side*x,r,z);wh.name='wheel'
 wh.userData.radius=r;wh.rotation.order='YXZ'
 p.add(wh)
 return wh
}
const carSpec={
 // length, width, wheelbase, wheel radius, sill, camber and glazing profile.
 ev:{len:4.695,w:1.89,base:2.9,r:.37,sill:.185,front:.795,belt:1.02,rear:1.09,
   cabin:[[-1.25,1.016],[-.94,1.196],[-.49,1.462],[-.17,1.544],[.55,1.565],[1.16,1.52],[1.46,1.44],[2.046,1.077]],roof:[-.39,1.31],pillar:.16},
 sedan:{len:3.995,w:1.735,base:2.45,r:.303,sill:.166,front:.745,belt:.952,rear:1.004,
   cabin:[[-1.1,.946],[-.73,1.204],[-.37,1.435],[.05,1.52],[.57,1.492],[.91,1.372],[1.42,1.012]],roof:[-.39,.83],pillar:.115},
 cross:{len:3.995,w:1.765,base:2.52,r:.329,sill:.206,front:.898,belt:1.024,rear:1.105,
   cabin:[[-1.08,1.015],[-.71,1.303],[-.43,1.486],[-.11,1.551],[.57,1.536],[1.1,1.487],[1.42,1.387],[1.766,1.099]],roof:[-.41,1.34],pillar:.118},
 y:{len:4.79,w:1.92,base:2.89,r:.366,sill:.177,front:.746,belt:.995,rear:1.142,
   cabin:[[-1.39,.993],[-.94,1.296],[-.53,1.513],[-.09,1.611],[.37,1.627],[.98,1.55],[1.53,1.386],[2.12,1.123]],roof:[-.48,1.12],pillar:.13}
}
// Detachable pieces keep their own pivot. Other cars batch them normally.
function separatePart(p,start,name){
 const piece=new T.Group()
 for(const m of p.children.slice(start))piece.add(m)
 consolidate(piece)
 const center=new T.Box3().setFromObject(piece).getCenter(new V())
 piece.name=name;piece.position.copy(center)
 for(const m of piece.children)m.position.sub(center)
 p.add(piece)
}
function coachwork(p,style,color,windows,brake,plateText){
 const spec=carSpec[style],{len,w,r,base,sill,cabin,roof}=spec
 const ev=style==='ev',sedan=style==='sedan',cross=style==='cross',y=style==='y'
 const u=w/2,d=len/2,axles=[-base/2-.034,base/2-.034],ar=r+.04
 const wheelDistance=z=>min(...axles.map(a=>abs(z-a)))
 const outline=z=>u-.027*cos(z*pi/(base*.5))-.111*ease((abs(z)-d+.32)/.32)
 const belt=z=>spec.belt+(spec.rear-spec.belt)*sat((z+.65)/(d+.65))-(spec.belt-spec.front)*ease((-z-.88)/(d-.88))-.055*ease((z-d+.25)/.25)
 const arch=z=>wheelDistance(z)<ar?r+sqrt(max(0,ar*ar-wheelDistance(z)**2)):sill
 const sideX=(z,h)=>{
   const t=sat((h-sill)/(belt(z)-sill))
   return outline(z)-.037*(1-ease(t/.36))-.028*ease((t-.8)/.2)+.022*sin(2*pi*t)+.021*ease((t-.53)/.28)
 }
 const deck=[],sides=[[],[]]
 const stations=[]
 for(let i=0;i<=66;i++)stations.push(mix(-d,d,i/66))
 for(const a of axles){
   for(let j=0;j<=32;j++)stations.push(a+ar*cos(j*pi/32))
   stations.push(a-ar-.001,a+ar+.001)
 }
 stations.sort((a,b)=>a-b)
 for(const z of stations){
   const h=belt(z),rim=arch(z),edge=sideX(z,h)
   const row=[]
   for(let j=-8;j<=8;j++){
     const t=j/8
     row.push([edge*t,h+.036*(1-t*t)+.016*Math.exp(-((abs(t)-.75)**2)/.016),z])
   }
   deck.push(row)
   for(const [index,sign] of [-1,1].entries()){
     const line=[]
     for(const f of [0,.09,.28,.49,.62,.74,.79,.83,.94,1]){
       const a=mix(rim,h,f)
       line.push([sign*sideX(z,a),a,z])
     }
     sides[index].push(line)
   }
 }
 skin(p,color,deck)
 skin(p,color,sides[0]);skin(p,color,sides[1],true)
 // End panels taper in plan and carry a recessed waist and bumper.
 for(const sign of [-1,1]){
   const z=sign*d,h=belt(z)
   const rows=[]
   for(const f of [0,.06,.21,.28,.33,.48,.67,.91,1]){
     const a=mix(sill,h,f),width=sideX(z,a)
     const row=[]
     for(let j=-8;j<=8;j++){
       const t=j/8
       row.push([width*t,a+(f===1?.036*(1-t*t)+.016*Math.exp(-((abs(t)-.75)**2)/.016):0),z+sign*(1-t*t)*(.014+.064*Math.exp(-((f-.27)**2)/.029))*(1-ease((f-.82)/.18))])
     }
     rows.push(row)
   }
   skin(p,color,rows,sign>0)
 }
 box(p,seal,0,sill+.05,0,w-.32,.11,len-.11)
 for(const sign of [-1,1]){
   const flank=(z,h,off=.003)=>[sign*(sideX(z,h)+off),h,z]
   for(const a of axles){
     const path=[]
     for(let j=0;j<=32;j++){
       const angle=pi*j/32
       path.push(flank(a+ar*cos(angle),r+ar*sin(angle),.004))
     }
     path.unshift(flank(a+ar,sill));path.push(flank(a-ar,sill))
     piping(p,sedan?color:seal,cross?.036:sedan?.011:.018,path,34)
     const liner=path.map(([x,h,z])=>[[x,h,z],[sign*(u-.285),h,z]])
     skin(p,seal,liner,sign<0)
     skin(p,seal,liner,sign>0)
     discX(p,seal,sign*(u-.225),r+.029,a,r+.026,.044,32)
   }
   // Wrap lower cladding around the corners into the wheel openings.
   for(const end of [-1,1]){
     const endArch=end<0?axles[0]-ar:axles[1]+ar
     const edge=Array.from({length:14},(_,i)=>{
       const z=mix(endArch,end*d,i/13),rise=.033*ease(i/13)
       return [0,.018,.079,.103].map((dh,k)=>flank(z,sill+dh+rise,.004+[0,.01,.018,.001][k]))
     })
     for(let i=1;i<=12;i++){
       const f=i/12
       edge.push(edge[13].map(([x,h,z])=>[x*(1-f),h-.026*f,z+end*(.028*sin(f*pi/2)+.046*(1-(1-f)**4))]))
     }
     skin(p,sedan?color:graphite,edge,sign===end)
   }
   const l=axles[0]+ar,b=axles[1]-ar
   const sillStart=p.children.length
   const sillLine=Array.from({length:19},(_,i)=>flank(mix(l,b,i/18),sill+.053))
   piping(p,seal,cross?.065:.046,sillLine,20)
   piping(p,sedan?alloy:graphite,.012,sillLine.map(([x,h,z])=>[x+sign*.035,h+.036,z]),20)
   if(ev)separatePart(p,sillStart,sign<0?'left skirt':'right skirt')
   for(const z of [l+.079,spec.pillar,b-.025]){
     const seam=Array.from({length:17},(_,j)=>{
       const a=z+.017*sin(pi*j/16)+(z<0?.03:z>.4?.22:0)*(j/16)**3
       return flank(a,max(arch(a)+.002,mix(sill+.072,belt(a),j/16)),.002)
     })
     piping(p,seal,.0045,seam,18)
   }
   for(const z of [spec.pillar-.16,b-.058]){
     const h=belt(z)-.099
     piping(p,sedan?alloy:graphite,.016,[flank(z-.085,h,.013),flank(z,h+.006,.02),flank(z+.081,h,.013)],6)
   }
 }
 buildCanopy(p,style,color,windows,spec,sideX,belt)
 fascias(p,style,spec,color,brake,plateText)
 return axles
}
function buildCanopy(p,style,color,windows,spec,sideX,belt){
 const {cabin,roof,pillar,w}=spec,cross=style==='cross',ev=style==='ev',y=style==='y'
 const path=new T.CatmullRomCurve3(cabin.map(([z,h])=>new V(0,h,z))).getPoints(56)
 const low=path[0].z,high=path[path.length-1].z
 const sideSurface=(z,h,t)=>{
   const b=belt(z)-.017
   const x=sideX(z,b)-.048
   const top=min(x-.015,w*.365-.04*(z>1?z-1:0))
   return [mix(x,top,t)+.013*sin(t*pi),mix(b,h-.046,t),z]
 }
 const capAt=({y:h,z},t)=>[sideSurface(z,h,1)[0]*t,h-.046*t*t,z]
 const roofLine=path.map(pt=>Array.from({length:13},(_,i)=>capAt(pt,i/6-1)))
 skin(p,windows,roofLine)
 // Thin demister wires follow the curvature of the rear glass.
 const rearPane=path.filter(pt=>pt.z>roof[1]+.07&&pt.y>spec.rear+.09)
 for(let j=1;j<rearPane.length;j+=2){
   const pt=rearPane[j]
   piping(p,graphite,.0019,[-.89,-.45,0,.45,.89].map(t=>{
     const [x,h,z]=capAt(pt,t)
     return [x,h+.002,z+.002]
   }),10)
 }
 const paintedRoof=path.filter(pt=>pt.z>=roof[0]&&pt.z<=roof[1])
 const roofMat=cross?graphite:color
 const panel=paintedRoof.map(pt=>Array.from({length:13},(_,i)=>{
   const [x,h,z]=capAt(pt,i/6-1)
   return [x,h+.009,z]
 }))
 if(!y)skin(p,roofMat,panel)
 if(ev){
   const pano=paintedRoof.slice(3,-4).map(pt=>Array.from({length:9},(_,i)=>{
     const [x,h,z]=capAt(pt,(i/4-1)*.87)
     return [x,h+.016,z]
   }))
   skin(p,windows,pano)
 }
 for(const sign of [-1,1]){
   const sidePt=(pt,t,offset=0)=>{
     const [x,h,z]=sideSurface(pt.z,pt.y,t)
     return [sign*(x+offset),h,z]
   }
   const side=path.map(pt=>[0,.3,.6,1].map(t=>sidePt(pt,t)))
   skin(p,windows,side,sign>0)
   const rail=path.map(pt=>sidePt(pt,1,.002))
   piping(p,seal,.026,rail,44)
   piping(p,roofMat,.019,rail.map(([x,h,z])=>[x,h+.017,z]),48)
   const waist=path.map(pt=>sidePt(pt,.026,.003))
   piping(p,seal,.018,waist,40)
   piping(p,style==='sedan'?alloy:graphite,.009,waist.map(([x,h,z])=>[x+sign*.01,h+.009,z]),40)
   for(const [z,width,finish] of [[pillar,.084,seal],[high-.17,.32,roofMat],[low+.086,.176,color]]){
     const pillarRows=path.filter(pt=>abs(pt.z-z)<=width*.5+.025)
      .map(pt=>[0,.5,1].map(t=>sidePt(pt,t,.007)))
     if(pillarRows.length>=2)skin(p,finish,pillarRows,sign>0)
   }
   const quarter=path.filter(pt=>pt.z>=high-.61&&pt.z<=high-.44)
   if(style!=='sedan'&&quarter.length){
     const pt=quarter[0]
     rod(p,seal,new V(...sidePt(pt,0,.01)),new V(...sidePt(pt,1,.01)),.034)
   }
   const mid=path.find(pt=>pt.z>pillar)
   if(mid)rod(p,seal,new V(...sidePt(mid,.02,.007)),new V(...sidePt(mid,.98,.009)),.067)
   if(cross){
     piping(p,alloy,.023,paintedRoof.map(pt=>{const [x,h,z]=capAt(pt,sign*.87);return [x,h+.047,z]}),18)
   }
   const mirrorStart=p.children.length
   const x=sign*w*.546,z=low+.4,h=belt(z)+.109
   rod(p,seal,new V(sign*w*.456,h-.09,z+.07),new V(x,h,z),.059)
   const mirror=mesh(p,new T.SphereGeometry(1,16,9),cross?seal:color)
   mirror.scale.set(.149,.067,.092);mirror.position.set(x,h,z)
   const face=mesh(p,new T.SphereGeometry(1,16,8),glass)
   face.scale.set(.134,.051,.016);face.position.set(x,h,z+.064)
   box(p,running,x+sign*.067,h-.016,z-.062,.089,.012,.012)
   if(ev)separatePart(p,mirrorStart,sign<0?'left mirror':'right mirror')
 }
 if(ev||cross){
   const wingStart=p.children.length
   const pt=paintedRoof.at(-1)
   const z=pt.z+.126,h=pt.y+.004
   for(const side of [-1,1])rod(p,seal,new V(side*.61,h-.074,z-.09),new V(side*.68,h,z+.092),.065)
   box(p,seal,0,h,z,1.545,.053,.328).rotation.x=.07
   box(p,roofMat,0,h+.026,z,1.51,.031,.32).rotation.x=.07
   box(p,red,0,h-.031,z+.165,.485,.024,.019)
   if(ev)separatePart(p,wingStart,'spoiler')
 }
}
function fascias(p,style,spec,color,brake,plateText){
 const d=spec.len/2,u=spec.w/2,ev=style==='ev',y=style==='y',cross=style==='cross',sedan=style==='sedan'
 const h=spec.front-.047,t=spec.rear-.089
 // Broad black textured air intakes and a low splitter. The EVs have
 // flush upper noses while the compact petrol cars have a taller grille.
 const bumper=(end,rows,m)=>{
   const section=rows.map(([h,mid,back,width])=>{
     const row=[]
     for(let j=-12;j<=12;j++){
       const t=j/12
       row.push([width*t,h+.032*t*t,end*(d+mid-(mid+back)*Math.pow(Math.abs(t),4))])
     }
     return row
   })
   skin(p,m,section,end>0)
 }
 const width=u-.056
 const rearStart=p.children.length
 bumper(1,[[.178,-.055,.24,width-.12],[.192,.038,.205,width-.04],[.238,.067,.18,width-.018],[.31,.082,.172,width],[.393,.079,.178,width],[.427,.054,.19,width-.006],[.453,.015,.19,width-.023],[.472,-.022,.21,width-.07]],sedan?color:graphite)
 bumper(1,[[.413,.066,.195,width-.045],[.438,.075,.193,width],[.49,.045,.182,width],[.53,.018,.192,width-.035],[.545,-.02,.212,width-.075]],color)
 if(ev)separatePart(p,rearStart,'valance')
 const frontStart=p.children.length
 bumper(-1,[[.184,-.01,.232,width-.047],[.207,.058,.191,width],[.259,.079,.17,width],[.294,.074,.17,width-.015],[.33,-.005,.24,width-.078]],graphite)
 bumper(-1,[[.265,.066,.2,width-.02],[.303,.081,.18,width],[.381,.073,.18,width],[.49,.038,.169,width-.005],[.582,-.002,.174,width-.045]],color)
 const intakeH=cross?.388:sedan?.317:.145,iw=cross?1.05:sedan?1.08:1.22
 box(p,seal,0,.293+intakeH/2,-d-.083,iw,intakeH,.037)
 for(let j=0;j<(cross||sedan?6:3);j++)box(p,graphite,0,.317+j*(cross?.061:sedan?.051:.043),-d-.105,iw-.048,.015,.021)
 if(sedan||cross)piping(p,alloy,.014,[[-iw*.51,.317,-d-.101],[-iw*.51,.285+intakeH,-d-.106],[0,.302+intakeH,-d-.11],[iw*.51,.285+intakeH,-d-.106],[iw*.51,.317,-d-.101]])
 piping(p,graphite,.009,[[-u*.81,h-.06,-d-.02],[-.33,h-.018,-d-.025],[0,h-.032,-d-.025],[.33,h-.018,-d-.025],[u*.81,h-.06,-d-.02]])
 if(ev)separatePart(p,frontStart,'front bumper')
 const rearH=sedan?.58:.568
 const plateStart=p.children.length
 box(p,graphite,0,rearH,d+.021,.66,.201,.058)
 box(p,seal,0,rearH,d+.043,.617,.165,.024)
 lettering(p,plateText,rearH,d+.058,.555,.134,ev||y?'#006441':'#eeeade',ev||y?'#f6fff2':'#171820')
 if(ev)separatePart(p,plateStart,'plate')
 for(const side of [-1,1]){
   const q=side*(u-.2)
   piping(p,seal,.006,[[q*.66,.462,d+.061],[q*.99,.523,d+.027],[q,.701,d+.025],[q*1.11,t-.038,d+.026]])
 }
 piping(p,graphite,.011,[[-.464,.474,d+.051],[0,.464,d+.065],[.464,.474,d+.051]])
 lettering(p,plateText,.404,-d-.127,.51,.12,ev||y?'#006441':'#eeeade',ev||y?'#ffffff':'#171820')
 if(!sedan){
   box(p,seal,0,.269,d+.067,1.042,.107,.052)
   for(let i=-4;i<=4;i++)box(p,graphite,i*.115,.232,d+.06,.019,.078,.087)
 }
 for(const side of [-1,1]){
   const point=(x,a,z)=>[x*side,a,z]
   // Lamp housings wrap from the front panel onto the front wing.
   const head=[point(y?.29:.32,h-.056,-d-.028),point(.57,h-.021,-d-.03),point(u*.852,h-.012,-d-.026),point(u*.934,h+.022,-d+.092),point(u*.982,h+.058,-d+.219)]
   const housing=head.map(([x,a,z],i)=>[[x,a-.07,z+.009],[x,a-.048,z-.019],[x,a+.008,z-.031],[x,a+.036,z+.014]])
   skin(p,seal,housing,side>0);skin(p,seal,housing,side<0)
   piping(p,running,cross?.011:.014,head.map(([x,a,z])=>[x+side*.004,a+.007,z-.034]))
   if(!cross)for(const x of [.49,.56,.63]){
     box(p,running,side*x,h-.051,-d-.058,.047,.025,.014)
   }
   if(sedan||y){
     const x=side*(u-.207)
     box(p,seal,x,.37,-d-.045,.158,.134,.054)
     box(p,graphite,x,.356,-d-.079,.132,.052,.019)
     box(p,sedan?alloy:seal,x,.413,-d-.076,.163,.017,.019)
   }
   if(cross||ev){
     box(p,seal,side*u*.735,.471,-d-.016,.154,.211,.084)
     for(let i=0;i<3;i++)box(p,cross?running:graphite,side*u*.734,.412+i*.059,-d-.063,.122,.021,.018)
   }
   if(!ev){
     const tail=[point(y?.29:.4,t-.055,d+.034),point(.59,t-.016,d+.033),point(u*.858,t-.03,d+.006),point(u*.939,t-.023,d-.095),point(u*.965,t+.006,d-.232)]
     piping(p,lens,.061,tail)
     piping(p,brake,.019,tail.map(([x,a,z])=>[x+side*.007,a+.009,z+.061]))
     piping(p,brake,.015,[point(.56,t-.085,d+.068),point(.695,t-.085,d+.063),point(.73,t-.052,d+.05)])
     box(p,chromeLine,side*.605,t-.052,d+.086,.152,.015,.014)
   }
   piping(p,red,.017,[point(u*.565,.367,d+.059),point(u*.7,.388,d+.027),point(u*.79,.404,d+.016)],7)
 }
 if(ev){
   // A swept rail with individually divided LED elements and dark lower mask.
   const rail=[[-.906,1.069,1.78],[-.911,1.041,2.07],[-.829,.956,d-.014],[-.619,.969,d+.032],[0,1.018,d+.042],[.619,.969,d+.032],[.829,.956,d-.014],[.911,1.041,2.07],[.906,1.069,1.78]]
   const base=rail.map(([x,a,z])=>[x*.979,a-.058,z-.031])
   piping(p,seal,.077,base,64)
   piping(p,lens,.052,rail,64)
   piping(p,brake,.021,rail.map(([x,a,z])=>[x*1.013,a+.028,z+.041]),64)
   for(const side of [-1,1]){
     for(let j=0;j<12;j++){
       const x=.534+j*.024
       const o=box(p,brake,side*x,.91+j*.001,d+.087-.045*(j/11)**2,.013,.047,.012)
       o.rotation.z=-side*.4
     }
   }
   lettering(p,'E V 6',.856,d+.059,.245,.056,'#17191d','#ecefea')
 }else if(cross){
   box(p,lens,0,t-.04,d+.028,.96,.077,.047)
   box(p,red,0,t-.025,d+.058,.956,.019,.021)
 }else if(sedan){
   box(p,alloy,0,t-.097,d+.034,1.06,.026,.026)
 }
}
