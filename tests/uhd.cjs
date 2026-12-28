// Smoke test the shipped HTML, with no debug hooks or artificial game state.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright-core')

async function run(){
 const browser=await chromium.launch({
  ...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:process.env.BROWSER_CHANNEL||'msedge'}),
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']
 })
 try{
  const p=await browser.newPage({viewport:{width:1540,height:820}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
  p.setDefaultTimeout(180000)
  await p.goto(pathToFileURL('index.html').href)
  await p.locator('#load').waitFor({state:'hidden'})
  const press=id=>p.evaluate(id=>document.getElementById(id).click(),id)
  const dims=()=>p.locator('#field').evaluate(c=>[c.width,c.height])
  const original=await dims()
  await press('ultra')
  const large=await dims()
  assert(large[0]*large[1]>8280000)
  await press('saveCity')
  const save=()=>p.evaluate(()=>localStorage.getItem('ironfront.homeland.1'))
  const before=await save()
  assert(before)
  await press('yard')
  for(const id of ['stop10','stop9']){
   await press(id)
   const result=p.waitForEvent('download')
   await press('yardPhoto')
   const download=await result
   const buffer=fs.readFileSync(await download.path())
   assert.equal(buffer.toString('ascii',1,4),'PNG')
   assert.deepEqual([buffer.readUInt32BE(16),buffer.readUInt32BE(20)],[3840,2160])
   assert(buffer.length>100000)
   assert.deepEqual(await dims(),large)
   if(process.env.SNAP_DIR)await download.saveAs(process.env.SNAP_DIR+'/'+id+'.png')
  }
  await press('leaveYard')
  await press('ultra')
  assert.deepEqual(await dims(),original)
  assert.equal(await save(),before)
  assert.deepEqual(errors,[])
  console.log('UHD toggle, street and farm PNG exports, viewport and save restoration passed',large)
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
