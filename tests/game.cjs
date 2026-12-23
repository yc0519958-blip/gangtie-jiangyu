const assert = require('node:assert/strict')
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
    if(process.env.RELAY_TEST){
      const town=JSON.parse(fs.readFileSync(path.join(__dirname,'../docs/Industrial.json')))
      town.stock.kit=2
      await page.addInitScript(t=>localStorage.setItem('ironfront.homeland.1',JSON.stringify(t)),town)
    }
    await page.goto(pathToFileURL(output).href,{timeout:120000})
    await page.locator('#load').waitFor({state: 'hidden', timeout: 100000})
    const snap=async name=>{
      if(!process.env.SNAP_DIR)return
      await page.evaluate(()=>QA.draw())
      await page.screenshot({path:path.join(process.env.SNAP_DIR,name+'.jpg'),quality:94})
    }
    await snap('City')
    await page.locator('#battleNow').click()
    if(process.env.RELAY_TEST){
      const front=await page.evaluate(()=>QA.outpost())
      await page.locator('#alarm').click()
      await snap('Defense')
      await page.locator('#defend').click()
      await page.locator('#pause').click()
      await page.locator('#logistics').click()
      assert.equal(await page.evaluate(()=>QA.paused()),true)
      assert.match(await page.locator('#rallyName').innerText(),/云谷/)
      if(process.env.SNAP_DIR){
        await page.locator('#saveCity').click()
        fs.writeFileSync(path.join(process.env.SNAP_DIR,'Relay.json'),JSON.stringify(await page.evaluate(()=>QA.saved())))
      }
      await snap('Supplies')
      const before=await page.evaluate(()=>QA.saved().stock)
      await page.locator('#sendKit').click()
      await page.locator('#sendArmor').click()
      const saved=await page.evaluate(()=>QA.saved())
      assert.equal(saved.stock.armor,before.armor-1)
      assert.equal(saved.stock.kit,before.kit-1)
      assert.equal(saved.stock.ration,before.ration-10)
      assert.equal(saved.stock.recruit,before.recruit-3)
      assert.equal(saved.battle.forts[1].hp,480)
      assert.equal(saved.battle.units.filter(u=>u.team===0&&u.order==='move').length,1)
      await page.evaluate(()=>QA.arrived(1))
      await page.locator('#rally').click()
      assert.match(await page.locator('#rallyName').innerText(),/曙光/)
      await page.locator('#sendArmor').click()
      await page.evaluate(()=>QA.arrived(0))
      assert.equal(await page.evaluate(()=>QA.saved().homeRally),true)
      await page.locator('#rally').click()
      await page.locator('#toBattle').click()
      await page.evaluate(()=>QA.cutOff())
      assert.deepEqual(errors,[])
      console.log('Relay, fallback, defense and kit passed',front)
      return
    }
    if(process.env.RESUME_TEST){
      const data=await page.evaluate(()=>QA.advance())
      const download=page.waitForEvent('download')
      await page.locator('#exportCity').click()
      const bytes=fs.readFileSync(await (await download).path())
      const saved=await page.evaluate(()=>QA.saved())
      assert.deepEqual(JSON.parse(bytes),saved)
      if(process.env.SNAP_DIR)fs.writeFileSync(path.join(process.env.SNAP_DIR,'Resume.json'),bytes)
      const {elapsed,...expected}=saved.battle
      const load=async()=>{
        await page.reload({timeout:120000})
        await page.locator('#load').waitFor({state:'hidden',timeout:120000})
      }
      const verify=async()=>{
        assert.equal(await page.evaluate(()=>QA.paused()),true)
        assert.deepEqual(await page.evaluate(()=>QA.checkpoint()),expected)
        await page.locator('#saveCity').click()
        assert.deepEqual(await page.evaluate(()=>QA.saved()),saved)
      }
      await load()
      await verify()
      await snap('Resume')
      await page.locator('#toBattle').click()
      await page.evaluate(()=>QA.resume())
      await load()
      const importSave=buffer=>page.setInputFiles('#importFile',{name:'city.json',mimeType:'application/json',buffer})
      const invalid=JSON.parse(bytes)
      invalid.battle.bombs[0].target=-1
      await importSave(Buffer.from(JSON.stringify(invalid)))
      await page.getByText('家园文件无效，当前记录已保留').waitFor({timeout:5000})
      assert(!await page.evaluate(()=>QA.saved().battle))
      page.once('dialog',d=>d.accept())
      await importSave(bytes)
      await page.waitForFunction(()=>QA.paused(),null,{polling:100,timeout:5000})
      await verify()
      assert.deepEqual(errors,[])
      console.log('Resume, payment, completion, backup and malformed import passed',data)
      return
    }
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
