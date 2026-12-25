const desktopControls=matchMedia('(hover:hover) and (pointer:fine)')
function drawDial(){
 const g=$('dial').getContext('2d')
 g.clearRect(0,0,400,400)
 const r=g.createRadialGradient(200,200,15,200,200,186)
 r.addColorStop(0,'#0b1014b0');r.addColorStop(.85,'#101217c9');r.addColorStop(1,'#10121700')
 g.fillStyle=r;g.fillRect(0,0,400,400)
 function arc(radius,from,to,width,colour){
   g.beginPath();g.arc(200,200,radius,from*pi,to*pi)
   g.strokeStyle=colour;g.lineWidth=width;g.stroke()
 }
 arc(164,.77,2.23,9,'#fff4df55')
 arc(164,.77,.77+1.46*sat(v/57),9,boost?'#ffde79':'#ff6532')
 for(let i=0;i<=40;i++){
   const a=.77+1.46*i/40
   arc(i%4?147:141,a,a+.004,i%4?9:20,i>34?'#ff5624':'#fff5da')
 }
 for(const [index,value,colour,label] of [[0,energy,'#ff884f','BOOST'],[1,focusCharge,'#70efff','FOCUS']]){
   const y=306+index*30
   g.fillStyle='#ffffff36';g.fillRect(188,y,103,8)
   g.fillStyle=colour;g.fillRect(188,y,1.03*value,8)
   g.font='bold 18px Arial';g.textAlign='right';g.fillText(label,176,y+10)
 }
}
function drawRadar(){
 const g=$('map').getContext('2d'),center=pos(s),a=heading(s)
 g.clearRect(0,0,200,200)
 function point(d,l=0){
   const p=pos(d,l).sub(center)
   return [100+(p.x*cos(a)+p.z*sin(a))*.84,127+(p.z*cos(a)-p.x*sin(a))*.84]
 }
 function dot(d,l,r,c){
   if(d<s-82||d>s+165)return
   const [u,w]=point(d,l*1.6)
   g.beginPath();g.arc(u,w,r,0,2*pi);g.fillStyle=c;g.fill()
   g.lineWidth=1.8;g.strokeStyle='#151827';g.stroke()
 }
 const path=new Path2D()
 for(let d=-90;d<190;d+=3)path.lineTo(...point(s+d))
 for(const [w,c] of [[23,'#fff4daaf'],[18,'#474950'],[3,'#ffb479']]){
   g.strokeStyle=c;g.lineWidth=w;g.stroke(path)
 }
 for(const o of traffic)dot(o.s,o.x,3.8,o.dir<0?'#ffb998':'#fff4e6')
 if(rival)dot(rival.s,rival.x,7.5,'#48f4fe')
 if(chase&&!chase.escaped)dot(chase.s,chase.x,8,elapsed%1<.5?'#ff485c':'#479bff')
 if(chase)for(const b of blocks)if(!b.cleared)dot(b.d,b.side*3,6,'#ff572c')
 if(eventId==='radar')for(const d of cameras)dot(d,0,6,'#ffce33')
 g.save()
 g.translate(...point(s,x*1.6));g.rotate(yaw)
 g.beginPath();g.moveTo(0,-15);g.lineTo(-9,10);g.lineTo(0,6);g.lineTo(9,10);g.closePath()
 g.fillStyle='#ff692b';g.fill();g.strokeStyle='#fff2dd';g.lineWidth=2.4;g.stroke();g.restore()
}
