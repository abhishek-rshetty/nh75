// Only capture completed WebGL frames. All pictures live in memory for one run.
let albumOpen=false,fromRace=false,pictureIndex=0,withCaption=!ghat,photoAngle=0
const moments=[],seenSpots=new Set()
function clearAlbum(){
 moments.length=0;seenSpots.clear()
 wreck.snap=0
}
function frameCopy(title,caption,kind){
 const input=renderer.domElement,canvas=document.createElement('canvas')
 canvas.width=min(input.width,1280);canvas.height=Math.round(canvas.width*input.height/input.width)
 canvas.getContext('2d').drawImage(input,0,0,canvas.width,canvas.height)
 return {canvas,title,caption,kind,damage:Math.round(wreck.total),d:Math.round(s)}
}
function storeMoment(title,caption,kind){
 const pic=frameCopy(title,caption,kind)
 if(kind!=='spot'){
   // Keep only the most recent impact and manual photo.
   const i=moments.findIndex(a=>a.kind===kind)
   if(i>=0)moments.splice(i,1)
 }
 moments.push(pic)
}
function collectMoments(){
 if(mode!=='race'||albumOpen||countdown)return
 if(wreck.snap&&elapsed>=wreck.snap){
   wreck.snap=0
   storeMoment('Impact',wreck.lost?'The EMI is still in one piece.':'Papa, there’s a small scratch.','impact')
 }
 if(keys.rear)return
 for(const item of sightings){
   const gap=item.d-s,range=(item.offset===0?20:item.d===256?10:12)+(bonnet?5:0)
   if(gap>range||gap<range-8||seenSpots.has(item.d))continue
   storeMoment(item.title,item.caption,'spot')
   seenSpots.add(item.d)
 }
}
function renderPrint(){
 const shot=moments[pictureIndex],c=$('print')
 const {width:w,height:h}=shot.canvas
 c.width=w;c.height=h
 const g=c.getContext('2d')
 g.drawImage(shot.canvas,0,0)
 if(withCaption){
   const grad=g.createLinearGradient(0,h*.78,0,h)
   grad.addColorStop(0,'#090b1100');grad.addColorStop(1,'#06080bf5')
   g.fillStyle=grad;g.fillRect(0,h*.78,w,h*.22)
   g.fillStyle='#fff9eb';g.font='italic 900 '+h*.058+'px Arial'
   g.shadowColor='#07090d';g.shadowBlur=6
   g.fillText(shot.caption,w*.036,h*.944,w*.928)
   g.shadowBlur=0
   g.fillStyle='#10141be6';g.fillRect(.03*w,.045*h,.257*w,.062*h)
   g.fillStyle='#ff632e';g.fillRect(.03*w,.045*h,.005*w,.062*h)
   g.font='900 '+h*.024+'px Arial';g.fillStyle='#fff3df'
   g.fillText('NH75    /    '+route.label+'    /    '+shot.damage+'% DAMAGE',w*.045,h*.084,w*.226)
 }
 $('shotLabel').textContent=(pictureIndex+1)+' / '+moments.length+'　 '+shot.title.toUpperCase()+'　 •　 '+shot.d+' M'
 $('caption').textContent=withCaption?'CAPTION ON':'CAPTION OFF'
 $('angle').hidden=!fromRace
 $('older').disabled=$('newer').disabled=moments.length===1
}
function browsePhoto(step){
 pictureIndex=(pictureIndex+step+moments.length)%moments.length
 renderPrint()
}
function openAlbum(){
 if(albumOpen||studioOpen||mode==='home')return
 fromRace=mode==='race'
 if(!fromRace&&!moments.length)return
 albumOpen=true;photoAngle=0
 if(fromRace){
   draw()
   storeMoment('Live shot','Just going out for chai.','manual')
   mode='photo';keys={};pointers={};updateAudio()
 }
 $('menu').hidden=$('hud').hidden=true;$('album').hidden=false
 pictureIndex=moments.length-1
 renderPrint()
}
function closeAlbum(){
 $('album').hidden=true;albumOpen=false;photoAngle=0
 if(fromRace){
   lastTime=performance.now();state('race')
 }else $('menu').hidden=false
}
function albumKeys(e){
 e.preventDefault()
 if(e.code==='KeyP'||e.code==='Escape')closeAlbum()
 if(e.code==='ArrowLeft'||e.code==='ArrowRight')browsePhoto(e.code==='ArrowLeft'?-1:1)
}
$('angle').onclick=()=>{
 photoAngle=(photoAngle+1)%3
 const fov=cam.fov
 draw();cam.fov=fov
 storeMoment(['Chase','Front','Rear quarter'][photoAngle],wreck.total>5?'Papa, there’s a small scratch.':'Just going out for chai.','manual')
 pictureIndex=moments.length-1;renderPrint()
}
$('photos').onclick=$('review').onclick=openAlbum
$('exitAlbum').onclick=closeAlbum
$('older').onclick=()=>browsePhoto(-1)
$('newer').onclick=()=>browsePhoto(1)
$('caption').onclick=()=>{withCaption=!withCaption;renderPrint()}
$('download').onclick=()=>{
 const a=document.createElement('a')
 a.download='NH75-'+district+'-'+moments[pictureIndex].d+'m.png'
 a.href=$('print').toDataURL('image/png')
 a.click()
}
