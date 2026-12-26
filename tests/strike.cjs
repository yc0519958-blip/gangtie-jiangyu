const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright-core')
const build=require('../build.cjs')
async function run(){
 const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'strike-'))
 const file=path.join(dir,'range.html')
 let browser
 try{
  build(file,`
window.battleShot=()=>{
 city.exit()
 begin()
 while(mode==='fight'&&clock<100&&!bombs.some(p=>p.id===0||p.id===5))fight(.02)
 const p=bombs.find(p=>p.id===0||p.id===5)
 if(!p)throw Error('No shots fired')
 for(let i=0;i<3;i++)fight(.02)
 resetCamera(p.x,p.z,71,.61,.69);camera();render()
 return cv.toDataURL('image/jpeg',.93)
}
window.salvo=(id,air,t)=>{
 const save=JSON.stringify(checkpoint())
 range.select(id,air)
 for(let i=0;i<t;i++)range.step(.01)
 range.draw(0)
 if(JSON.stringify(checkpoint())!==save)throw Error('Range changed campaign')
 return cv.toDataURL('image/jpeg',.94)
}`)
  browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
  const page=await browser.newPage({viewport:{width:1360,height:768}})
  const errors=[]
  page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
  await page.addInitScript(()=>{window.requestAnimationFrame=()=>0})
  await page.goto(pathToFileURL(file).href+'#range',{timeout:120000})
  await page.locator('#load').waitFor({state:'hidden',timeout:120000})
  for(const [id,air,t] of [[0,false,36],[4,false,64],[6,true,55],[0,false,56],[5,false,39],[2,false,49],[1,true,48],[3,false,43],[1,false,40],[6,false,42],[2,true,43],[4,false,105]]){
   const data=await page.evaluate(a=>window.salvo(...a),[id,air,t])
   assert(data.length>10000)
   if(process.env.SNAP_DIR)fs.writeFileSync(path.join(process.env.SNAP_DIR,id+'-'+t+'.jpg'),Buffer.from(data.split(',')[1],'base64'))
   if(process.env.SNAP_DIR&&t===64)await page.screenshot({path:path.join(process.env.SNAP_DIR,'Live.jpg'),quality:94})
   console.log('Rendered',id,air,t)
   assert.deepEqual(errors,[])
  }
  await page.click('#rangePause')
  await page.click('#rangeSpeed')
  await page.click('#rangePicks button:last-child');await page.click('#rangeTarget')
  await page.keyboard.press('Escape')
  await page.waitForSelector('#openRange',{timeout:5000})
  await page.click('#openRange')
  await page.click('#rangeExit')
  const game=await page.evaluate(()=>window.battleShot())
  assert(game.length>10000)
  if(process.env.SNAP_DIR)fs.writeFileSync(path.join(process.env.SNAP_DIR,'Frontline.jpg'),Buffer.from(game.split(',')[1],'base64'))
  assert.deepEqual(errors,[])
 }finally{
  await browser?.close()
  fs.rmSync(dir,{recursive:true,force:true})
 }
}
run().catch(e=>{console.error(e);process.exitCode=1})
