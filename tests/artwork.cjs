// Export the real in-game models with the same paint and lights as the gallery.
const fs = require('node:fs')
const path = require('node:path')
const {pathToFileURL} = require('node:url')
const {chromium} = require('playwright-core')

async function render() {
  const out = path.resolve(process.argv[2] || 'assets')
  const w = Number(process.argv[3] || 480)
  const browser = await chromium.launch({channel: process.env.BROWSER_CHANNEL || 'msedge',
    args: ['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
  try {
    const page = await browser.newPage({viewport:{width:w,height:Math.round(w/1.5)}})
    const errors = []
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    await page.goto(pathToFileURL(path.resolve('index.html')).href+'#cards')
    await page.locator('#load').waitFor({state:'hidden',timeout:110000})
    const renders = []
    for(let i=0;i<12;i++){
      await page.evaluate(async index=>{
        document.getElementById('g'+index).click()
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
      },i)
      renders.push(await page.screenshot({type:'jpeg',quality:96}))
      console.log(i, renders[i].length)
    }
    if(errors.length)throw Error(errors.join('\n'))
    fs.mkdirSync(out,{recursive:true})
    renders.forEach((image,i)=>fs.writeFileSync(path.join(out,'icon'+i+'.jpg'),image))
  } finally { await browser.close() }
}
render().catch(error=>{console.error(error);process.exitCode=1})
