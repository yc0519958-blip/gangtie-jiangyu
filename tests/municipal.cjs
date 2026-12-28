const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright-core')
const build=require('../build.cjs')
async function check(){
 const folder=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'city-'))
 const file=path.join(folder,'index.html')
 build(file,`
 window.advanceCity=n=>{while(n-->0)city.tick(1);city.draw();render()}
 window.positionCamera=(x,z,s,a,t)=>{resetCamera(-3792+x*16,1152+z*16,s,a,t);render()}
 `)
 const browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'msedge'}),args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:1560,height:920}})
  page.setDefaultTimeout(220000)
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,400))}})
  await page.addInitScript(()=>window.requestAnimationFrame=()=>0)
  await page.goto(pathToFileURL(file).href+'#utilities')
  await page.locator('#load').waitFor({state:'hidden'})
  const press=id=>page.evaluate(id=>document.getElementById(id).click(),id)
  const advance=n=>page.evaluate(n=>advanceCity(n),n)
  const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ironfront.utilities.1')))
  const shot=async name=>{
   if(process.env.SNAP_DIR)await page.screenshot({path:path.join(process.env.SNAP_DIR,name+'.jpg'),quality:94})
  }
  assert.equal(await page.locator('#shop .lotCard').count(),9)
  await advance(1);await shot('overview')
  await press('zone-fire');await advance(1);await shot('coverage')
  await press('zone-fire')
  await advance(9)
  const t=await saved()
  assert.equal(t.incident.age,1)
  assert.equal(t.plots.find(b=>b.id==='turbine').load.qty,12)
  assert.equal(t.stock.fuel,14)
  await press('trackLoad');await advance(3);await shot('delivery')
  await advance(17)
  const next=await saved()
  assert(!next.incident)
  assert.equal(next.plots.find(b=>b.id==='turbine').fuel,12)
  await press('lot-fire');await advance(1);await shot('station')
  if(process.env.SNAP_DIR){
   await page.evaluate(()=>positionCamera(3.46,5.57,42,3.54,.56))
   const dl=page.waitForEvent('download')
   await press('photo4K');await (await dl).saveAs(path.join(process.env.SNAP_DIR,'civic.png'))
  }
  await press('stopWork')
  assert((await saved()).plots.find(b=>b.id==='fire').paused)
  await press('stopWork');await press('addCopy')
  assert(await page.locator('#recommended').isVisible())
  await press('recommended')
  assert.equal((await saved()).plots.filter(b=>b.id==='fire').length,2)
  assert.equal(await page.evaluate(()=>localStorage.getItem('ironfront.homeland.1')),null)
  assert.deepEqual(errors,[])
  console.log('Municipal demo, tanker, response, building, pause and separate save passed')
 }finally{await browser.close();fs.rmSync(folder,{recursive:true,force:true})}
}
check().catch(e=>{console.error(e);process.exitCode=1})
