const fs = require('node:fs')
const path = require('node:path')
const {pathToFileURL} = require('node:url')
const {chromium} = require('playwright-core')
const build = require('../build.cjs')

async function run() {
  const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'iron-front-'))
  const output = path.join(dir, 'game.html')
  let browser
  try {
    build(output, fs.readFileSync(path.join(__dirname, 'campaign.txt'), 'utf8'))
    browser = await chromium.launch({channel: process.env.BROWSER_CHANNEL || 'msedge',
      args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader']})
    const page = await browser.newPage({viewport: {width: 1440, height: 900}})
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.addInitScript(() => { window.requestAnimationFrame = () => 0 })
    await page.goto(pathToFileURL(output).href,{timeout:120000})
    await page.locator('#load').waitFor({state: 'hidden', timeout: 100000})
    const snap=async name=>{
      if(!process.env.SNAP_DIR)return
      await page.evaluate(()=>QA.draw())
      await page.screenshot({path:path.join(process.env.SNAP_DIR,name+'.jpg'),quality:94})
    }
    await snap('City')
    await page.locator('#battleNow').click()
    if(process.env.RECOVERY){
      const before=await page.evaluate(()=>QA.exhaust())
      await snap('Relief')
      await page.locator('#relief').click()
      const recovered=await page.evaluate(before=>QA.recover(before),before)
      if(errors.length)throw Error(errors.join('\n'))
      console.log('Recovery passed',recovered)
      return
    }
    await snap('Front')
    if(process.env.SNAP_DIR){
      for(const [width,height] of [[1440,900],[1280,720]]){
        await page.setViewportSize({width,height})
        await page.evaluate(()=>window.dispatchEvent(new Event('resize')))
        console.log('Battle controls',width,await page.evaluate(()=>[rail.clientHeight,rail.scrollHeight,standby.getBoundingClientRect().bottom]))
        if(width===1280)await snap('Compact')
      }
      await page.setViewportSize({width:1440,height:900})
    }
    const result = await page.evaluate(() => window.QA.test())
    if (errors.length) throw Error(errors.join('\n'))
    if (result.mode !== 'end' || result.hp > 0) throw Error('Campaign failed')
    console.log(result)
  } finally {
    if (browser) await browser.close()
    if (fs.existsSync(output)) fs.unlinkSync(output)
    fs.rmdirSync(dir)
  }
}
run().catch(error => { console.error(error); process.exitCode = 1 })
