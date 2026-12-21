const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright-core')
const build=require('../build.cjs')

async function test(){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'homeland-')),file=path.join(dir,'home.html')
 let browser
 try{
  build(file,`
  window.QA={draw:render,tick:n=>{while(n-->0)city.tick(1);city.draw()},state:()=>[mine().length,gold,mode,city.active]}
  `)
  browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
  const p=await browser.newPage({viewport:{width:1440,height:900}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
  const ready=()=>p.waitForSelector('#load',{state:'hidden',timeout:120000})
  await p.goto(pathToFileURL(file).href);await ready()
  async function snap(name){
   if(!process.env.SNAP_DIR)return
   await p.evaluate(()=>QA.draw())
   await p.screenshot({path:path.join(process.env.SNAP_DIR,name+'.jpg'),quality:94})
  }
  await snap('start')
  const press=id=>p.evaluate(id=>document.getElementById(id).click(),id)
  const recorded=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('ironfront.homeland.1')))
  function check(value,msg){if(!value)throw Error(msg)}
  await press('guideCity')
  await snap('placing')
  const box=await p.locator('#field').boundingBox()
  await p.mouse.click(box.width/2,box.height/2)
  let saved=await recorded()
  check(saved.stage===1,'click to build')
  await press('upgradeLot')
  check((await recorded()).plots.at(-1).lv===2,'upgrade')
  await p.evaluate(()=>QA.tick(100))
  for(let n=1;n<8;n++){
   await press('guideCity');await press('recommended')
   const t=await recorded()
   check(t.stage===n+1,'stage '+n+' failed '+await p.locator('#selectionInfo').innerText())
  }
  await p.evaluate(()=>QA.tick(100))
  await press('cityCenter');await press('tab5')
  await snap('army')
  const before=await recorded()
  const download=p.waitForEvent('download')
  await press('exportCity')
  const backup=await download,bytes=fs.readFileSync(await backup.path())
  check(JSON.stringify(JSON.parse(bytes))===JSON.stringify(before),'export')
  if(process.env.SNAP_DIR)fs.writeFileSync(path.join(process.env.SNAP_DIR,'Industrial.json'),bytes)
  check(before.stock.armor>0&&before.stock.recruit>=3&&before.stock.fund>0,'military supply')
  await press('sendArmor');await press('sendFund')
  const after=await recorded(),[n,gold]=await p.evaluate(()=>QA.state())
  check(n===8&&gold===900+before.stock.fund&&after.stock.armor===before.stock.armor-1&&after.stock.fund===0,'dispatch cost')
  await press('toBattle');await press('start')
  check((await p.evaluate(()=>QA.state()))[2]==='fight','battle')
  await press('townSwitch')
  check((await p.evaluate(()=>QA.state()))[3],'back home')
  await p.reload();await ready()
  check(await p.locator('#saveState').innerText()==='已读取家园','load')
  await press('saveCity')
  check(JSON.stringify(await recorded())===JSON.stringify(after),'save roundtrip')
  p.once('dialog',dialog=>dialog.accept())
  await p.setInputFiles('#importFile',{name:'Industrial.json',mimeType:'application/json',buffer:bytes})
  await p.waitForFunction(n=>JSON.parse(localStorage.getItem('ironfront.homeland.1')).stock.fund===n,before.stock.fund,{polling:100,timeout:3000})
  check(JSON.stringify(await recorded())===JSON.stringify(before),'import')
  check(!errors.length,errors.join('\n'))
  console.log('Home, construction, 8 objectives, supplies, deployment and reload passed.',{n,gold,pop:after.pop,plots:after.plots.length})
 }finally{
  if(browser)await browser.close()
  if(fs.existsSync(file))fs.unlinkSync(file)
  fs.rmdirSync(dir)
 }
}
test().catch(e=>{console.error(e);process.exitCode=1})
