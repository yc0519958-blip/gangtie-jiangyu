const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const path=require('node:path')
const fs=require('node:fs')
const os=require('node:os')
async function test(){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'animals-')),file=path.join(dir,'game.html')
 require('../build.cjs')(file,`
 window.livestockQA=(name,dt)=>{
  city.tick(dt);city.draw()
  const group=world.getObjectByName(name)
  return {animals:Array.from(group.children[0].instanceMatrix.array),feed:group.children.at(-1).visible}
 }
 window.drawQA=()=>render()
 `)
 const browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'msedge'}),args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:1560,height:900}})
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
  p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,500))}})
  p.setDefaultTimeout(180000)
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
  await p.goto(pathToFileURL(file).href+'#flock')
  await p.locator('#load').waitFor({state:'hidden'})
  const press=id=>p.evaluate(id=>document.getElementById(id).click(),id)
  for(const [name,caption] of [['Poultry run','养鸡场'],['Grazing herd','牧牛场']]){
   const state=dt=>p.evaluate(([name,dt])=>livestockQA(name,dt),[name,dt])
   assert.equal(await p.locator('#stockName').textContent(),caption)
   const initial=await state(.1)
   await press('callStock')
   const next=await state(.8)
   assert(next.feed)
   assert.notDeepEqual(initial.animals,next.animals)
   await press('freeze')
   assert.deepEqual(next,await state(1))
   await press('freeze')
   await p.evaluate(()=>drawQA())
   if(process.env.SNAP_DIR)await p.screenshot({path:path.join(process.env.SNAP_DIR,caption+'.jpg'),quality:94})
   console.log(caption,'walking, feeding and pause OK')
   await press('nextStock')
  }
  await press('closeStock')
  assert(await p.locator('#stockView').isHidden())
  assert.deepEqual(errors,[])
 }finally{await browser.close();fs.rmSync(dir,{recursive:true,force:true})}
}
test().catch(e=>{console.error(e);process.exitCode=1})
