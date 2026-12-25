// Run with the same optional Playwright Core setup as browser.cjs.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const game=pathToFileURL(path.resolve(__dirname,'../index.html')).href
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
   const p=await browser.newPage({viewport:{width:1280,height:720},offline:true})
   const errors=[]
   p.on('pageerror',e=>errors.push(String(e)))
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-700))})
   await p.addInitScript(()=>{localStorage.nh75detail='0';window.requestAnimationFrame=()=>0})
   const ready=()=>p.waitForFunction(()=>document.getElementById('loading').hidden,null,{polling:100,timeout:40000})
   await p.goto(game);await ready()
   for(const km of [1,6,10,3]){
     await Promise.all([p.waitForEvent('load'),p.getByRole('button',{name:km+' KM',exact:true}).dispatchEvent('click')])
     await ready()
     assert.equal(await p.evaluate('finish'),km*1000)
     assert.equal(await p.evaluate('document.querySelector("#lengths [aria-pressed=true]").textContent'),km+' KM')
     const results=await p.evaluate(`['trial','radar','duel','escape'].map(id=>{
       choose(id);begin(false);keys.gas=true
       if(id==='escape')traffic=[]
       for(let i=0;i<finish*9&&mode==='race';i++){
         keys.left=x> -half(s)*.29;keys.right=x< -half(s)*.54
         advance(.01)
       }
       return [id,mode,Math.round(s),Math.round(elapsed),hits,readings.length,recordKey]
     })`)
     console.log(km,results)
     for(const [event,mode,distance,time,hits,count,key] of results){
       assert.equal(mode,'end');assert.equal(distance,1000*km)
       if(event==='radar')assert.equal(count,5)
       if(km!==3)assert(key.endsWith('.'+km*1000))
     }
     assert(await p.evaluate('draw();renderer.getContext().getError()===0'))
     assert.deepEqual(errors,[])
     await p.locator('#home').dispatchEvent('click')
   }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
