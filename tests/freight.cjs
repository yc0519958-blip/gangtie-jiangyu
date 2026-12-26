const assert=require('node:assert/strict')
const path=require('node:path'),fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright-core')
const build=require('../build.cjs')
async function check(){
 const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'haul-')),file=path.join(dir,'game.html')
 build(file,`
 window.haul={
  ids:haulIds,
  selectSupply(){city.place({x:-3792+16,z:1152+48},false);city.draw();render()},
  model(id){showFreight(id);drawStudio(0);return cv.toDataURL('image/jpeg',.95)},
  street(){
   const group=world.getObjectByName('City freight')
   for(let i=0;i<15;i++)city.tick(.2)
   const actor=group.children.find(c=>c.name==='silo')||group.children[0]
   const p=actor.position
   resetCamera(p.x,p.z,14,actor.rotation.y+.91,.47);render()
   return {cars:group.children.map(c=>c.name),image:cv.toDataURL('image/jpeg',.96)}
  }
 }`)
 const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:1360,height:768}})
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,850))}})
  await page.addInitScript(()=>window.requestAnimationFrame=()=>0)
  await page.goto(pathToFileURL(file).href+'#freight',{timeout:120000})
  await page.waitForSelector('#load',{state:'hidden',timeout:120000})
  const save=(name,str)=>{
   assert(str.length>14000,name)
   if(process.env.SNAP_DIR)fs.writeFileSync(path.join(process.env.SNAP_DIR,name+'.jpg'),Buffer.from(str.split(',')[1],'base64'))
  }
  const ids=await page.evaluate(()=>haul.ids)
  assert.equal(await page.locator('#haulList button').count(),ids.length)
  for(const id of process.env.FULL_FLEET?ids:['wood','mine','wheat','tank','veg','water','mill','air','turret','bakery','engine','college','heavy','repair','camp']){
   const data=await page.evaluate(id=>haul.model(id),id)
   assert.deepEqual(errors,[])
   save(id,data)
   if(process.env.SNAP_DIR&&id==='wood')await page.screenshot({path:path.join(process.env.SNAP_DIR,'Gallery.jpg'),quality:94})
  }
  await page.click('#haulList button:first-child')
  await page.click('#cargoView')
  assert.equal(await page.innerText('#cargoView'),'查看载货')
  await page.click('#next')
  assert.equal(await page.innerText('#designation'),'玉米运粮车')
  await page.keyboard.press('Escape')
  await page.waitForSelector('#openFleet',{timeout:4000})
  for(let i=0;i<6;i++){
   const shot=await page.evaluate(()=>haul.street())
   console.log(i,shot.cars);assert(shot.cars.length)
   save('Street'+i,shot.image)
  }
  await page.evaluate(()=>haul.selectSupply())
  assert.match(await page.innerText('#selectionInfo'),/供水站/)
  await page.click('#vehicleView')
  assert.equal(await page.innerText('#designation'),'市政供水车')
  await page.click('#exit')
  await page.click('#openFleet')
  await page.click('#exit')
  assert.deepEqual(errors,[])
 }finally{await browser.close();fs.rmSync(dir,{recursive:true,force:true})}
}
check().catch(e=>{console.error(e);process.exitCode=1})
