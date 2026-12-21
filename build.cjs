const tiles={"__TILE_turfD__":"grass_ground_Diffuse.jpg","__TILE_turfN__":"grass_ground_nor_gl.jpg","__TILE_cragD__":"rock_face_03_Diffuse.jpg","__TILE_cragN__":"rock_face_03_nor_gl.jpg","__TILE_snowpackD__":"snow_02_Diffuse.jpg","__TILE_snowpackN__":"snow_02_nor_gl.jpg","__TILE_screeD__":"river_small_rocks_Diffuse.jpg","__TILE_screeN__":"river_small_rocks_nor_gl.jpg","__TILE_dunesD__":"aerial_sand_Diffuse.jpg","__TILE_dunesN__":"aerial_sand_nor_gl.jpg","__TILE_earthD__":"aerial_ground_rock_Diffuse.jpg","__TILE_tarD__":"aerial_asphalt_01_Diffuse.jpg","__TILE_tarN__":"aerial_asphalt_01_nor_gl.jpg"}
const fs = require('node:fs')
const path = require('node:path')
const {buildSync} = require('esbuild')
const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8')
function asset(name, raw = false) {
  const data = fs.readFileSync(path.join(__dirname, 'assets', name)).toString('base64')
  if (raw) return data
  return 'data:image/' + (name.endsWith('.jpg') ? 'jpeg' : 'png') + ';base64,' + data
}

function build(output = 'index.html', testHooks = '') {
  const dir = path.join(__dirname, 'src')
  const entry = testHooks
    ? {stdin: {contents: read('src/rts.js') + testHooks, resolveDir: dir}}
    : {entryPoints: ['rts.js']}
  const code = buildSync({
    absWorkingDir: dir, ...entry, bundle: true, minify: true, write: false
  }).outputFiles[0].text
  const cards = Array.from({length: 12}, (_, i) => asset('icon' + i + '.jpg'))
  let html = read('src/page').replace('COMMAND_STYLE', () => read('src/command.css')) + 'const thumbs=' + JSON.stringify(cards) + ';' +
    code.replace(/<\/script/gi, '<\\/script') + '</script></body></html>'
  const files = {
    ...tiles, NEEDLES: 'grove.png', AO_CACHE: 'occlusion.gz', MODELS_DATA: 'models.gz',
    GRASS_DATA: 'grass.png', TANK_DATA: 'Titan.png', TITAN_CARD: 'Titan-v3.jpg',
    CITY_CARD: 'HQ.png', HQ_TEXTURE: 'HQ.png'
  }
  for (const [token, filename] of Object.entries(files)) {
    html = html.replace(token, () => asset(filename, filename.endsWith('.gz')))
  }
  fs.writeFileSync(path.resolve(__dirname, output), html)
}
if (require.main === module) build()
module.exports = build
