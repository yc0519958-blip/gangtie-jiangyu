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
    await page.goto(pathToFileURL(output).href)
    await page.locator('#load').waitFor({state: 'hidden', timeout: 100000})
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
