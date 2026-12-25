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
     ['duel','end',3000,0],['escape','end',3000,0],['radar','end',3000,5],['trial','end',3000,0],['short','end',2500,0]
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
   await snap('sunset')
   await ev("$('quality').click();draw()")
   assert(await ev("detail===1&&renderer.getContext().getError()===0"))
 }
 assert.deepEqual(errors,[])
 await page.close()
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{await run(browser,false);await run(browser,true);console.log('Offline desktop and touch checks passed')}
 finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
