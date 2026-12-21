# 钢铁疆域 · 赤河群山战区 · 地形增强版

一款基于 Three.js 的单人即时战略游戏。战区尺寸为 10080 × 6048，包含 13 个据点和 5 座渡河桥梁。通过采矿建立经济，生产装甲与空中部队，攻克天枢主城。

## 开始游戏

1. 在 GitHub 选择 **Code → Download ZIP**，解压后用支持 WebGL 2 的 Edge 或 Chrome 打开根目录的 **index.html**。游戏资源已内嵌，单独复制这个文件也能离线运行。
2. 点击右侧 **立即开战**，部队会自动进攻。点击 **回主城** 查看基地，使用资金建造设施和生产单位。
3. 左键选择或框选部队，右键点击地面移动或点击敌人攻击。滚轮缩放，WASD 平移，Q / E 旋转视角。点击右侧雷达可以跳转到目标区域。

默认从曙光主城开场。点击右侧 **战区定位**，可以直接前往中桥、雾松湿地、北境雪岭或钟楼村。选择 **基地生产** 可回到生产面板。点击 **全图** 查看整个战区。

![曙光主城](docs/home.jpg)

![赤河战区全景](docs/map.jpg)

## 开发与测试

使用 Node.js 和 npm，在仓库根目录运行以下命令。已在 Node.js 26 上验证。

```sh
npm ci
npm run build
npm test
```

构建命令会重新生成根目录的 `index.html`。`npm test` 检查地图尺寸、寻路、桥梁通行和地形点击。可运行 `npm run test:game` 做加速对局测试，需要本机安装 Edge，或将环境变量 `BROWSER_CHANNEL` 设为 `chrome` 使用 Chrome。

- `src/rts.js` 负责渲染、战斗、经济和操作。`src/page` 为界面模板。
- `src/region.mjs` 定义地形、河流、道路和据点。
- `src/fleet.mjs`、`src/twins.mjs`、`src/capital.mjs` 生成单位和建筑。
- `src/escarpment.mjs`、`src/reflection.mjs` 与 `src/fieldwork.mjs` 负责立体岩层、水面倒影和道路周边模型。
- `src/finish.mjs` 负责装备涂装、反射光照、基地标线和图鉴展台。`src/command.mjs` 与 `src/command.css` 负责指挥界面与战斗特效。
- `assets/` 包含模型数据、材质、遮蔽数据和装备图标。
- `build.cjs` 打包单文件游戏。静态服务器只需提供 `index.html`，当前版本没有多人联机后端。

如需从当前版本的游戏模型重新生成 12 张卡图，可在构建后运行 `node tests/artwork.cjs assets 540`，然后再次运行 `npm run build`。该脚本使用与对局测试相同的浏览器设置。

![中桥近景](docs/bridge.jpg)

![雾松湿地](docs/wetland.jpg)

![装备图鉴](docs/garage.jpg)

## 第三方资源

[Three.js](https://threejs.org/) 使用 [MIT 许可证](licenses/three.txt)。部分地表材质来自 [Poly Haven](https://polyhaven.com/license)，采用 CC0。使用的材质有 grass_ground、rock_face_03、snow_02、river_small_rocks、aerial_sand、aerial_ground_rock 和 aerial_asphalt_01。
