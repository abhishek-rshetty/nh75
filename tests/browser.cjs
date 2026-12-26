// Optional developer check. Uses an installed Chrome and Playwright Core.
// The distributed HTML never imports either of these modules.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const game=pathToFileURL(path.resolve(__dirname,'../index.html')).href

async function run(browser,touch){
 const page=await browser.newPage({viewport:touch?{width:844,height:390}:{width:1280,height:720},hasTouch:touch,isMobile:touch,offline:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(String(e)))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
 page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 await page.addInitScript(()=>{
   localStorage.nh75detail='0'
   // Drive the fixed-step simulation explicitly for deterministic checks.
   window.requestAnimationFrame=()=>0
 })
 await page.goto(game)
 await page.waitForFunction(()=>document.getElementById('loading').hidden,null,{polling:100,timeout:25000})
 const ev=js=>page.evaluate(js)
 const snap=async name=>{
   await ev('draw()')
   if(process.env.NH75_SHOTS)await page.screenshot({path:path.join(process.env.NH75_SHOTS,'nh-'+name+'.jpg'),quality:90})
 }
 await snap(touch?'phone':'keyboard')
 // Exercise the actual menu, orbit controls, wheel placement and return to play.
 await page.locator('#garageBtn').dispatchEvent('click')
 assert(await page.isVisible('#garage'))
 assert.equal(await page.locator('#fleet button').count(),9)
 if(!touch){
   for(let i=0;i<9;i++){
     await page.locator('#fleet button').nth(i).dispatchEvent('click')
     assert.equal(await ev('studioIndex'),i)
     assert.equal(await ev("displayCar.children.filter(o=>o.name==='wheel'&&Math.abs(o.position.y-o.userData.radius)<1e-5).length"),[4,4,4,4,4,10,2,2,3][i])
     await snap('vehicle-'+i)
     assert.equal(await ev('renderer.getContext().getError()'),0)
   }
   await page.keyboard.press('ArrowRight')
   assert.equal(await ev('studioIndex'),0)
   const before=await ev('orbitAngle')
   await page.mouse.move(560,350);await page.mouse.down()
   await page.mouse.move(680,325);await page.mouse.up()
   assert.notEqual(await ev('orbitAngle'),before)
   await page.locator('#zoomIn').dispatchEvent('click')
   assert(await ev('zoom>1'))
   await page.keyboard.press('Escape')
 }else{
   await page.locator('#fleet button').last().tap({force:true})
   assert.equal(await ev('studioIndex'),8)
   await snap('touch-garage')
   await page.locator('#exitGarage').dispatchEvent('click')
 }
 assert(await ev("!studioOpen&&mode==='home'&&[1,2,3,5,6].every(id=>traffic.some(o=>o.id===id))"))
 await page.locator('#go').dispatchEvent('click')
 if(touch){
   assert(await page.isVisible('#gas'))
   assert(await page.isVisible('#rear'))
   const gas=await page.locator('#gas').boundingBox()
   const session=await page.context().newCDPSession(page)
   await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:gas.x+12,y:gas.y+12}]})
   assert(await ev('keys.gas'))
   await ev('for(let i=0;i<640;i++)advance(.01)')
   assert(await ev('s>30'))
   await snap('touch')
   await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
   assert.equal(await ev('keys.gas'),false)
 }else{
   assert(await page.isVisible('#dial'))
   await page.keyboard.press('c')
   assert(await ev('bonnet'))
   await snap('bonnet')
   await page.keyboard.press('c')
   assert(await ev('!bonnet'))
   const samples=await ev(`[1,5].map(id=>{
     begin(false);countdown=0;s=42;v=38;x=-3;elapsed=2
     traffic=[{x:-2.6,s:s+types[id].len/2+2.39,id,dir:1,v:10,cool:0}]
     for(let i=0;i<42;i++)advance(.01)
     return [v,wreck.total,loose.length]
   })`)
   assert(samples[0][0]>samples[1][0]&&samples[0][1]<samples[1][1]&&samples[1][2]>=2)
   assert(await ev('draw();moments.some(m=>m.kind==="impact")'))
   await page.keyboard.press('p')
   assert(await ev("albumOpen&&mode==='photo'&&!withCaption"))
   await page.locator('#caption').dispatchEvent('click')
   assert(await ev("withCaption"))
   await page.locator('#caption').dispatchEvent('click')
   await page.keyboard.press('ArrowLeft')
   const download=page.waitForEvent('download')
   await page.locator('#download').dispatchEvent('click')
   assert.match((await download).suggestedFilename(),/NH75-.*png/)
   await page.keyboard.press('Escape')
   assert(await ev("mode==='race'&&wreck.total>0"))
   assert(await ev("hurt('rear',-1,19);fractures.some(f=>f.cracks.visible)&&!player.body.getObjectByName('plate').visible"))
   assert(await ev("s=repairAt;v=15;x=-3;pitStop();wreck.total===0&&bolted.every(o=>o.visible)&&loose.length===0"))
   assert(await ev("choose('escape');begin(false);countdown=0;s=569;v=30;x=-3;blockade();blocks[0].broken&&loose.length>=6"))
   assert(await ev("choose('duel');begin(false);!wreck.total&&!loose.length&&!moments.length&&sightings.length===5"))

   assert.deepEqual(await ev('sightings.map(item=>item.d)'),[256,741,1650,1803,2724])
   assert(await ev('sightings.every(item=>item.offset!==0)'))
   assert.equal(await ev('advance(.01);elapsed'),0)
   await page.keyboard.down('w')
   await ev('for(let i=0;i<640;i++)advance(.01)')
   await page.keyboard.up('w')
   assert(await ev('v>20&&rival.s>30'))
   await page.keyboard.press('Escape')
   assert.equal(await ev('mode'),'pause')
   await ev("$('go').click()")
   assert(await ev('s>30&&!countdown'))
   await ev("halt();$('restart').click()")
   assert(await ev('s===0&&countdown>0'))
   assert.deepEqual(await ev(`Object.keys(events).map(id=>{
     choose(id);begin(false);keys.gas=true
     if(id==='escape')traffic=[]
     for(let i=0;i<24000&&mode==='race';i++){
       keys.left=x>-.3;keys.right=x< -2.6
       advance(.01)
     }
     return [id,mode,Math.round(s),readings.length,verdict]
   })`).then(results=>{console.log(results);return results.map(a=>a.slice(0,4))}),[
     ['tour','end',3000,0],['duel','end',3000,0],['escape','end',3000,0],['radar','end',3000,5],['trial','end',3000,0],['short','end',2500,0]
   ])
   assert(await ev("choose('escape');begin(false);countdown=0;for(let i=0;i<800&&mode==='race';i++)advance(.01);verdict==='BUSTED'"))
   await ev("begin(false);countdown=0;v=28;keys.focus=true;for(let i=0;i<100;i++)advance(.01)")
   assert(await ev('Math.abs(elapsed-.43)<.001&&Math.round(focusCharge)===68'))
   await ev("keys={rear:true};chase.s=s-14;chase.x=x+2.3;focusing=false;draw()")
   await snap('rear')
   await ev("state('home');choose('radar')")
   assert(await ev('trapBest>0'))
   await ev("$('quality').click();$('weather').click();choose('duel');begin(false);countdown=0;v=37;s=110;x=-5.95;rival.s=119;rival.x=-2;elapsed=5")
   await snap('rain')
   await ev("$('weather').click()")
   await snap('fog')
   await ev("$('weather').click()")
   await snap('sunset')
   await ev("$('quality').click();draw()")
   assert(await ev("detail===1&&renderer.getContext().getError()===0"))
   await ev("choose('trial');begin(false);countdown=0;s=1890;x=-2;v=28;elapsed=55")
   await snap('tunnel')
   // Complete a controlled Tour, including the persistent unlock and real
   // navigation between offline map fragments.
   assert(await ev("choose('tour');begin(false);countdown=0;v=26;traffic=[];keys.slide=keys.right=true;for(let i=0;i<50;i++)advance(.01);keys.slide=false;advance(.01);driftTotal>=6"))
   assert(await ev("driftTotal=24;s=2999.99;advance(.01);tourClear&&tourWon.size===1"))
   for(const id of ['port','city']){
     await Promise.all([page.waitForEvent('load'),ev("$('go').click()")])
     await page.waitForFunction(()=>document.getElementById('loading').hidden,null,{polling:100,timeout:25000})
     assert.equal(await ev('district'),id)
     assert.equal(await ev('eventId'),'tour')
     assert(await ev("tourWon.size>=1&&!$('kit').hidden"))
     await ev("begin(false);countdown=0;v=36;elapsed=5;s=city?99:925;x=-5.6;detail=2;quality=true;resize()")
     await snap(id+'-tour')
     if(id==='port'){
       await ev('s=45');await snap('dock')
     }
     // Exercise each event using live traffic and steering except for
     // Escape, where a clear road isolates the patrol logic.
     const results=await ev(`Object.keys(events).map(id=>{
       choose(id);begin(false);keys.gas=true
       if(id==='escape')traffic=[]
       for(let i=0;i<24000&&mode==='race';i++){
         keys.left=x>-.3;keys.right=x< -2.6
         advance(.01)
       }
       return [id,mode,Math.round(s),verdict]
     })`)
     console.log(id,results)
     for(const [event,mode,distance] of results){
       assert.equal(mode,'end')
       if(event!=='tour')assert.equal(distance,event==='short'?(id==='port'?1400:1150):3000)
     }
     assert(await ev("choose('tour');begin(false);traffic=[];countdown=0;v=36;if(!city){for(const d of cameras){s=d;stepEvent(.01)}}s=2999.99;advance(.01);tourClear"))
   }
   assert(await ev("tourWon.size===3&&verdict==='TOUR CHAMPION'"))

 }
 assert.deepEqual(errors,[])
 await page.close()
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{await run(browser,false);await run(browser,true);console.log('Offline desktop and touch checks passed')}
 finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
