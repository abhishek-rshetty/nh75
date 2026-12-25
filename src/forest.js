// Mobile meshes from Poly Haven. Each record holds counts, positions,
// normals, UVs and indices in little-endian 32-bit arrays.
const updateForest=!ghat?()=>{}:(()=>{
 const buffer=Uint8Array.from(atob(forestBytes),c=>c.charCodeAt(0)).buffer
 let offset=0
 function take(type,n){
   const data=new type(buffer,offset,n)
   offset+=n*4
   return data
 }
 const models=Array.from({length:6},(_,i)=>{
   const [vertices,indices]=take(Uint32Array,2)
   const geo=new T.BufferGeometry()
   for(const [key,size] of [['position',3],['normal',3],['uv',2]])
     geo.setAttribute(key,new T.BufferAttribute(take(Float32Array,vertices*size),size))
   geo.setIndex(new T.BufferAttribute(take(Uint32Array,indices),1))
   const material=new T.MeshLambertMaterial({
     map:loadTex(15+i),side:T.DoubleSide,alphaTest:i>=3?.36:0,
     color:[0xb9b6a5,0xbfc7af,0xc9b99a,0xb3d695,0xc6cf91,0xd4e9a6][i]
   })
   return {geo,material}
 })
 const patches=[]
 // Extend the ghat ground cover onto the sunlit highway verges.
 for(let base=0;base<extent;base+=60){
   if(base>=1980&&base<2520||base>=780&&base<1500)continue
   const list=[]
   for(let i=0;i<80;i++){
     const d=base+i*.75,side=i%2?1:-1
     if(isCrossing(d)||dryCountry(d)&&rnd(d)<.86||clearVerge(d,side)||side<0&&d>1850&&d<2620)continue
     const x=side*((side<0?leftWidth(d):half(d))+.63+rnd(d)*.98)
     list.push(new T.Matrix4().compose(pos(d,x,-.08),new T.Quaternion().setFromAxisAngle(new V(0,1,0),d),
       new V(3.6,1.35+rnd(d+19),3.6)))
   }
   const mesh=new T.InstancedMesh(models[4].geo,models[4].material,list.length)
   list.forEach((m,i)=>mesh.setMatrixAt(i,m))
   mesh.receiveShadow=true;mesh.layers.set(1);scene.add(mesh)
   patches.push({mesh,base,id:4})
 }
 for(let base=1980;base<2520;base+=30){
   const matrices=models.map(()=>[])
   function plant(id,d,x,y,width,height,angle=d){
     const transform=new T.Matrix4().compose(pos(d,x,y),
       new T.Quaternion().setFromAxisAngle(new V(0,1,0),angle-heading(d)),
       new V(width,height,width))
     matrices[id].push(transform)
     if(id===2)matrices[5].push(transform)
   }
   for(let i=0;i<5;i++){
     const d=base+i*6,w=half(d),r=rnd(d+321)
     plant(0,d,w+5.6,-.54,2.1,2.5+r,pi*.5+r*.62)
     plant(2,d+2,w+3+r,-.35,1.8+r*.76,2.4+r)
     if(i===1)plant(2,d,-w-4.6,-5.35,1.88,2.36+r*.72)
   }
   for(let i=0;i<16;i++){
     const d=base+i*1.86,w=half(d),r=rnd(d+17)
     plant(1,d,w+2.9+r,-.18,1+r*.65,1.25+r*1.4)
     plant(3,d,w+1.32+r,-.14,2.8+r*2,3+r*2)
     for(let j=0;j<3;j++){
       const t=d+j*.6
       plant(4,t,w+.94+rnd(t)*.66,-.12,3+r,1.2+r)
     }
   }
   matrices.forEach((list,id)=>{
     const {geo,material}=models[id]
     const mesh=new T.InstancedMesh(geo,material,list.length)
     list.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix))
     mesh.receiveShadow=true
     mesh.layers.set(1)
     scene.add(mesh)
     patches.push({mesh,base,id})
   })
 }
 return d=>{
   for(const {mesh,base,id} of patches){
     const distance=base-d
     mesh.visible=distance>-80&&distance<(id===3||id===4?65:135)*(quality?1:.6)
     mesh.castShadow=quality&&distance<42&&id!==4
   }
 }
})()
