const path=require('node:path'),fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright-core')
const os=require('node:os')
const build=require('../build.cjs')
async function check(){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'forest-')),file=path.join(dir,'game.html')
 build(file,`
 window.takeView=key=>{
 if(key==='Home')$('residenceView').click()
 if(key==='Skylight'){$('residenceView').click();$('residenceView').click()}
 if(key==='Gable')$('residenceView').click()
 if(key==='Street')$('street').click()
 if(['Trees','Grove','North'].includes(key))$('forestView').click()
 if(key==='Return')$('cityCenter').click()
 if(key==='Pass')resetCamera(-2720,960,685,.34,.88)
 if(!!(cx>-3000)!==['Trees','Grove','Pass','North'].includes(key))throw Error('Incorrect view '+key)
 render()
 console.log(key,cx,cz,scale,gpu.info.render.triangles,gpu.info.render.calls)
 return cv.toDataURL('image/jpeg',.96)
 }`)
 const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1460,height:810}})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 page.on('console',m=>{if(m.type()==='log')console.log(m.text().slice(0,500));if(m.type()==='error')errors.push(m.text())})
 await page.addInitScript(()=>window.requestAnimationFrame=()=>0)
 await page.goto(pathToFileURL(file).href,{timeout:120000})
 await page.waitForSelector('#load',{state:'hidden',timeout:120000})
 for(const key of ['Home','Street','Skylight','Gable','Trees','Grove','North','Pass','Return']){
 const str=await page.evaluate(k=>window.takeView(k),key)
 if(str.length<48000)throw Error('Empty render '+key)
 if(process.env.SNAP_DIR)fs.writeFileSync(path.join(process.env.SNAP_DIR,key+'.jpg'),Buffer.from(str.split(',')[1],'base64'))
 if(errors.length)throw Error(errors[0])
 }
 }finally{await browser.close();fs.rmSync(dir,{recursive:true,force:true})}
}
check().catch(e=>{console.error(e);process.exitCode=1})
