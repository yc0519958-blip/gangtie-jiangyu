import {countryTown} from './countryside.mjs'
import {services,civicExample,stations,keyOf} from './utilities.mjs'
import {panelHTML,updatePanel,deliveryText} from './council.mjs'
import {shopHTML,marketPanel} from './commerce.mjs'
import {shortage} from './guidance.mjs'
import {siteFor,expansion,startTown,readTown,inspect,network,key,lot,point,catalog,cycle,each,inside,afford,pay,bill,goals,progress,goods,groups,size,promote} from './town.mjs'
import {freightId} from './freight.mjs'
import {township,thumbnails} from './borough.mjs'

import arsenalExample from '../docs/Arsenal.json'
import {models,rawCost,landPlants,armorTask} from './armor.mjs'
import example from '../docs/Academy.json'
import tradeExample from '../docs/Commerce.json'
import {flightLine,flightReport,flightTask,extra} from './aviation.mjs'
import {crops,training} from './economy.mjs'

const views=[
 ['tank','装甲工业区','总装厂与四座配套车间',8.5,13.69,97,3.55,.63,arsenalExample],
 ['tank','总装大厅','双跨钢顶与门式起重机',6,13.95,51,3.54,.54,arsenalExample],
 ['turret','零件车间','炮塔、履带、发动机与轧钢',9.73,13.29,55,3.48,.59,arsenalExample],
 ['army','军需库','装卸棚与转运货场',5,11,29,.55,.62],
 ['air','航空基地','双机库与机场塔台',10,10.5,54,3.65,.68],
 ['college','工科大学','学院与机械技校',6.52,13.14,39,3.56,.62],
 ['wheat','田野与牧场','麦田、玉米与牧牛场',8.42,3.8,67,.59,.71],
 ['flat','石街公寓','层叠阳台与转角塔楼',2.12,.4,39,-.44,.58],
 ['mill','冶炼区','熔炉、管廊与矿场',2.1,10,52,3.54,.61],
 ['wheat','丰收农庄','谷仓、拖拉机与粮塔',7.93,3.52,20,-2.74,.61],
 ['home','林荫街角','居民与配送车',2.28,3.83,13,.31,.48],
 ['cow','田园新城','牧场、麦田与林荫住宅区',5.2,7.47,204,.162,1.007,countryTown()]
]
const demo=location.hash==='#academy'
const arsenal=location.hash==='#arsenal'
const merchant=location.hash==='#trade'
const utilities=location.hash==='#utilities'
const saveKey=utilities?'ironfront.utilities.1':merchant?'ironfront.merchant.1':arsenal?'ironfront.arsenal.1':demo?'ironfront.academy.1':'ironfront.homeland.1'
const $=id=>document.getElementById(id)
const fmt=n=>Math.floor(n).toLocaleString('zh-CN')
const cash=n=>(n>=0?'+':'')+fmt(n)
const names={...goods,armor:'泰坦',heavy:'破晓',jet:'隼影',recruit:'预备兵',kit:'维修包',fund:'战备金'}
const costText=c=>Object.entries(c).filter(([,v])=>v).map(([k,v])=>(goods[k]||'₵')+' '+fmt(v)).join(' · ')
const title=b=>catalog[b.id].name+(b.id==='road'?'':'  Lv.'+b.lv)
const html=`
<div id="views"><button id="residenceView">住宅近景</button><button id="street">步行街</button><button id="forestView" title="再次点击切换林区，点回城返回家园">林海巡览</button><button id="bazaar">钟楼市集</button><button id="windView">风车磨坊</button><button id="farmView">农场</button><button id="animals">动物近景</button><button id="yard">街区预览</button><button id="ultra" title="提高游戏渲染分辨率，显卡负载会增加" aria-pressed="false">4K 画质</button><button id="photo4K" title="导出 3840 × 2160 无界面照片">4K 拍照</button><button id="aerial">全城</button><button id="openFleet">运输图鉴</button><button id="openRange">实弹试射</button><button id="armorDemo">装甲示范城 ↗</button><button id="flightDemo">航空示范城 ↗</button></div>
<div id="stockView" hidden><b id="stockName"></b><button id="callStock">投喂</button><button id="nextStock">下一处</button><button id="closeStock">退出近景</button></div>
<aside id="yardPanel">
 <div class="council"><strong>曙光街区</strong></div>
 <p>参观示范城期间，家园和战斗暂停。退出后继续原进度。</p>
 <div id="stops"></div>
 <p>滚轮缩放　Q / E 旋转<br>WASD 移动　Esc 退出参观</p>
 <button id="yardPhoto">4K 拍照</button> <button class="accent" id="leaveYard">返回家园</button>
</aside>
<div id="ledger"><div class="empire"><svg width="37" height="43" viewBox="0 0 40 46" aria-hidden="true"><path fill="none" stroke="#e6bc74" stroke-width="1.8" d="M20 2 36 10 34 30 20 43 6 30 4 10ZM9 23 20 16 31 23M9 30 20 23 31 30"/><path fill="#ffe1a0" d="M20 5 24 12 20 15 16 12Z"/></svg>现代纪元征服</div><div id="sum"></div><button id="tempo">▷ 1×</button><button id="freeze">暂停</button></div>
<aside id="townPanel">
 <div class="council"><strong id="cityName">曙光新城</strong><button id="saveCity">保存</button></div>
 <div class="townRow"><span id="saveState"></span><button id="exportCity" title="下载家园与战役存档">导出</button><button id="importCity">导入</button><input type="file" id="importFile" hidden accept=".json"><button id="restartCity">新家园</button></div>
 <div class="task"><div id="stage"></div><button id="guideCity"></button><button id="recommended" hidden></button><button id="getSupplies" hidden>打开物资采购</button></div>
 <div id="civic"></div>
 <div id="incidentBar" hidden><button id="locateEvent"></button><button id="relief">紧急处置 ₵ 360</button></div>
 <button id="wellbeing"></button><div id="townHeading"></div>
 <div id="armorPlan" hidden>
 <div id="orders"></div>
 <div id="armorReport"></div>
 <details id="tankRecipe"><summary>查看原料配方与用工要求</summary><div id="tankBill"></div>
 铁矿井 → 炼钢厂，每 6 铁矿炼 4 钢铁。履带另耗 2 铁矿。<br>
 四座零件厂与战车工厂各一座，一级共用工 45 人，含 13 名技工、4 名工程师。机械技校和工科大学消耗面包培养人才。<br>
 每次派遣另需 3 名预备兵和 10 军粮。
 </details>
 <button id="priority" title="切换专业工人、原料和发动机的供应顺序"></button>
 <button class="accent" id="armorNext"></button></div>
 <div id="airPlan" hidden><div id="airReport"></div>
 <details id="jetRecipe"><summary>单机原料与工人要求</summary>
 <b>钢铁 8 · 木材 4 · 布料 3 · 军粮 4</b><br>
 机体 1 件　钢铁 3、木材 4、布料 2<br>
 发动机 2 台　每台需钢铁 2<br>
 仪表组 1 套　钢铁 1、布料 1<br>
 总装另需 4 军粮。一级零件厂和机场同时运转共需 44 人，其中 14 名技工、6 名工程师。两所学校共需 13 名教职工，毕业消耗面包。派遣另需 3 名预备兵、10 军粮。
 </details><button class="accent" id="airNext"></button></div>
 <div id="shop"></div>
 <div id="selectionInfo"></div><div class="farmActions"><button id="vehicleView" hidden>查看车型</button><button id="locateVehicle" hidden>定位车辆</button></div>
 <div class="farmActions"><button id="fertilize" hidden></button><button id="addCopy" hidden>增建</button><button id="stopWork" hidden></button></div>
 <button id="expandFactory" hidden>原址扩建为双跨总装厂 · 3 × 2</button>
 <div id="actions"><button id="rotateLot">旋转 R</button><button id="cancelLot">取消 Esc</button><button id="upgradeLot">升级</button><button id="sellLot">拆除</button></div>
 <div id="advice"></div>
</aside>
<div id="townBar"><div id="frontBrief"></div><div id="townTip"></div><div id="townTabs">
 <button id="cityCenter" title="返回曙光新城">⌖ 回城</button>
 <button id="road">铺路</button>
 `+groups.map((name,i)=>'<button id="tab'+i+'">'+name+'</button>').join('')+`
 <button id="tab10">市政</button><button id="tab8">装甲</button><button id="tab7">航空</button><button id="tab6">民生</button><button id="tab4">物资</button><button id="tab9">商会</button><button id="tab5">军团</button>
 <button id="toBattle">查看战区</button><button id="battleNow">立即开战 ▶</button>
</div></div>`
const storeHTML=`<div class="pane">
 <div id="stocks"></div>
 <div class="trade"><button id="buywood">木材 +40<br>₵ 400</button><button id="buystone">石料 +40<br>₵ 480</button><button id="buyfood">粮食 +80<br>₵ 400</button></div>
 <div id="budget"></div><div class="trade"><button id="pol0">均衡</button><button id="pol1">民生</button><button id="pol2">动员</button></div>
 <small id="polDesc"></small></div>`
const civicHTML='<div class="supply" id="goodsDetail"></div>'
const armyHTML=`<div class="pane"><div id="reserves"></div>
 <div id="transfer"><div><b id="rallyName"></b><button id="rally"></button></div><small id="supplyNote"></small></div>
 <p>每队消耗 1 台装备、3 名预备兵和 10 军粮。</p>
 <div class="trade"><button id="sendArmor">增援泰坦</button><button id="sendHeavy">增援破晓</button><button id="sendJet">增援隼影</button></div>
 <div class="trade"><button id="sendFund">拨付战备金</button><button id="sendKit">全军维修</button></div>
 <p>维修包可恢复全军和我方据点耐久。返回家园后战斗继续，点顶部「暂停」可同时暂停经营和战斗。</p>
 <button id="attackNow" class="accent">查看前线 ›</button></div>`

export function homeland({showFreight,quality,photo,thumbs,vehicle,footprint,world,gpu,canopy,close,reset,refresh,notify,conflict,launch,controls,tradeSite,checkpoint,checkBattle,restoreBattle,dispatch,obstruct,remap,field}){
 const panel=document.createElement('div')
 panel.id='townUI';panel.innerHTML=html;document.body.append(panel)
 const art=township(world,canopy,close,vehicle,footprint),images=thumbnails(gpu)
 const fresh=()=>utilities?civicExample(startTown()):merchant?readTown(JSON.stringify(tradeExample)):arsenal?readTown(JSON.stringify(arsenalExample)):demo?readTown(JSON.stringify(example)):startTown()
 if(utilities){
  $('cityName').textContent='市政示范城'
  $('restartCity').textContent='重置示范城'
 }
 let zone='',plantIndex=0
 if(demo||arsenal){
  $('cityName').textContent=arsenal?'装甲示范城':'航空示范城'
  $(arsenal?'armorDemo':'flightDemo').textContent='返回家园 ↗'
  $('restartCity').textContent='重置示范城'
 }
 if(merchant){
  $('cityName').textContent='贸易示范城'
  $('restartCity').textContent='重置示范城'
 }
 $('armorDemo').onclick=()=>window.open(location.href.split('#')[0]+(arsenal?'':'#arsenal'),'_blank','noopener')
 $('flightDemo').onclick=()=>window.open(location.href.split('#')[0]+(demo?'':'#academy'),'_blank','noopener')
 let town=fresh(),net,a,last,focus,tool,hover,tab=0,rot=0,elapsed=0,speed=1,stopped=false,visible=false,failed=false
 let board=null
 let pendingBattle=null,discarding=false
 function getBattle(record){
  if(record.battle==null)return null
  const b=checkBattle(record.battle)
  if(!(Number.isFinite(b.elapsed)&&b.elapsed>=0&&b.elapsed<10))throw Error('结算时间异常')
  return b
 }
 function partialTurn(record){
  const value=record.progressSeconds??0
  if(!Number.isFinite(value)||value<0||value>=10)throw Error('结算进度异常')
  return value
 }
 function loadBattle(){
  if(!pendingBattle)return
  const b=pendingBattle;pendingBattle=null
  elapsed=b.elapsed;restoreBattle(b)
  stopped=b.started;$('freeze').textContent=stopped?'继续':'暂停'
  $('saveState').textContent=stopped?'战役已恢复 · 暂停中':'已恢复战前部署'
 }
 function serialize(){
  const battle=discarding?null:checkpoint()
  return JSON.stringify(battle?{...town,battle:{...battle,elapsed}}:elapsed?{...town,progressSeconds:elapsed}:town)
 }
 let viewedHome,viewedStock
 let visiting=false,visitTime=0
 let recommended=null,civicText=""
 let disconnected=false,selection='',hint='',pointed=null,seconds=0
 try{
  const saved=localStorage.getItem(saveKey)
  if(saved){
   town=readTown(saved);$('saveState').textContent='已读取家园'
   try{const record=JSON.parse(saved);elapsed=partialTurn(record);pendingBattle=getBattle(record)}
   catch{failed=true;$('saveState').textContent='战役损坏 · 仅载入家园，手动保存可重建'}
  }
  else $('saveState').textContent='新家园 · 自动保存'
 }catch{
  failed=true;$('saveState').textContent='存档不可用 · 手动保存重试'
 }
 function save(manual=false){
  if(failed&&!manual)return
  if(failed&&manual&&!confirm('用当前家园重新写入本地记录？'))return
  try{
   localStorage.setItem(saveKey,serialize());failed=false
   $('saveState').textContent='已保存 · '+new Date().toLocaleTimeString('zh-CN',{hour12:false})
   if(manual)notify(conflict().staged||conflict().started?'家园与战役已保存到本机':'家园已保存到本机')
  }catch{failed=true;$('saveState').textContent='本地存档失败，请导出';notify('保存失败，请回家园导出存档')}
 }
 function rebuild(persist=true){
  net=network(town);a=inspect(town,net);art.rebuild(town,net,a);art.animate(seconds,elapsed/10)
  const prev=town.stage;progress(town,a)
  if(persist){
   if(town.stage>prev)notify('建设目标完成　资金 +'+500*(town.stage-prev))
   if(conflict().started)remap()
   save();draw();refresh()
  }
 }
 function center(){
  const p=point(3.82,4.05)
  reset(p.x,p.z,93,.36,.73)
 }
 function enter(){
  visible=true;document.body.classList.add('building')
  if(location.hash==="#flock"){$("animals").click()}else if(utilities){list(10);const p=point(4.76,7.42);reset(p.x,p.z,76,.53,.67)}else if(merchant){list(9);center()}else if(arsenal){
   list(8)
   const hall=town.plots.find(b=>b.id==='tank')
   if(hall)focusFactory(hall)
   else center()
  }else if(demo){
   list(7);const p=point(6.56,13.14);reset(p.x,p.z,44,3.56,.62)
  }else center()
  draw();refresh()
 }
 function exit(){
  stopped=false;$('freeze').textContent='暂停'
  cancel();visible=false;document.body.classList.remove('building')
  field()
 }
 function mark(){
  art.hint(tool?hover:focus,!!hint,!!tool);refresh()
 }
 function hideAnimals(){
  viewedStock=null;$('stockView').hidden=true
 }
 function cancel(){
  hideAnimals()
  if(visiting){
   visiting=false;panel.classList.remove('visiting')
   art.rebuild(town,net,a);art.animate(seconds,elapsed/10);center()
  }
  recommended=null
  tool=null;hover=null;focus=null;hint='';pointed=null;mark();draw()
 }
 function selectTool(id){
  hideAnimals()
  recommended=null
  tool=id;rot=0;focus=null;hover=null;hint='';pointed=null
  mark();draw()
 }
 function list(i){
  board=null;tab=i;cancel()
  zone='';art.dispatch.zones('')
  const items=i===7||i===8?(i===8?landPlants:flightLine).map(id=>catalog[id]):Object.values(catalog).filter(c=>c.category===(i===6?4:i))
  $('armorPlan').hidden=i!==8
  $('airPlan').hidden=i!==7
  $('shop').classList.toggle('planes',i===7||i===8)
  $('shop').innerHTML=i===9?shopHTML:i===4?storeHTML:i===5?armyHTML:(i===10?panelHTML:i===6?civicHTML:'')+items.map(c=>
   '<button class="lotCard" id="lot-'+c.id+'" title="'+c.info+'"><img src="'+images[c.id]+'"><span>'+c.name+'<em>₵ '+fmt(c.cost)+'</em></span></button>').join('')
  if(i===10){
   $('townPanel').scrollTop=0
   $('utilityDemo').textContent=utilities?'返回家园 ↗':'体验市政示范城 ↗'
   $('utilityDemo').onclick=()=>window.open(location.href.split('#')[0]+(utilities?'':'#utilities'),'_blank','noopener')
   for(const id of Object.keys(services))$('zone-'+id).onclick=()=>{
    cancel()
    zone=zone===id?'':id;art.dispatch.zones(zone)
    if(zone){
     const p=point(4,5);reset(p.x,p.z,193,.05,1.14)
     if(!a.count(id))notify('请先建造并启动'+catalog[id].name)
    }
    draw();refresh()
   }
   $('trackLoad').onclick=()=>{
    const choices=a.city.deliveries
    if(!choices.length)return
    const d=choices[plantIndex++%choices.length];showPlot(d.b)
    if(d.route.length){
     const lo=d.route.map(r=>r.x),hi=d.route.map(r=>r.z)
     const p=point((Math.min(...lo)+Math.max(...lo))/2,(Math.min(...hi)+Math.max(...hi))/2)
     reset(p.x,p.z,Math.max(63,22*(Math.max(...hi)-Math.min(...hi)+2),17*(Math.max(...lo)-Math.min(...lo)+2)),.1,.91)
    }
   }
  }
  if(i===9){
   $('townPanel').scrollTop=0
   $('tradeDemo').textContent=merchant?'返回家园 ↗':'体验贸易示范城 ↗'
   $('tradeDemo').onclick=()=>window.open(location.href.split('#')[0]+(merchant?'':'#trade'),'_blank','noopener')
   board=marketPanel($('exchange'),{
    images,controls,notify,current:()=>a,
    visit:i=>{const paused=stopped;exit();tradeSite(i,paused)},
    changed:()=>{a=inspect(town,net);save();draw();refresh()},
    army:()=>{list(5);$('townPanel').scrollTop=0},
    guide:id=>{
     const built=town.plots.find(b=>b.id===id&&!a.reason.has(b))||town.plots.find(b=>b.id===id)
     if(!built)return recommend(id)
     list([0,1,2,3,6][catalog[id].category]);showPlot(built)
     $('selectionInfo').scrollIntoView({block:'nearest'})
    }
   })
  }else if(i===4){
   for(const [k,q,cost] of [['food',80,400],['wood',40,400],['stone',40,480]])$('buy'+k).onclick=()=>{
    if(town.money<cost)return notify('资金不足')
    if(town.stock[k]+q>a.limits[k])return notify('仓储空间不足')
    town.money-=cost;town.stock[k]+=q;a=inspect(town,net);save();draw()
   }
   for(let j=0;j<3;j++)$('pol'+j).onclick=()=>{town.policy=j;save();draw()}
  }else if(i===5){
   for(const [id,k] of [['sendArmor','armor'],['sendHeavy','heavy'],['sendJet','jet'],['sendFund','fund']])$(id).onclick=()=>ship(k)
   $('sendKit').onclick=()=>{
    if(town.stock.kit)return ship('kit')
    const station=town.plots.find(b=>b.id==='repair'&&!a.reason.has(b))||town.plots.find(b=>b.id==='repair')
    if(station)return showPlot(station)
    recommend('repair')
   }
   $('attackNow').onclick=exit
   $('rally').onclick=()=>{
    if(!a.count('army')){
     const depot=town.plots.find(b=>b.id==='army')
     return depot?showPlot(depot):recommend('army')
    }
    if(town.homeRally)delete town.homeRally
    else town.homeRally=true
    save();draw();notify('家园增援将在'+conflict().rally+'集结')
   }
  }else for(const c of items)$('lot-'+c.id).onclick=e=>{
   if(i===10){
    const b=town.plots.find(b=>b.id===c.id)
    if(b&&!e.shiftKey)return showPlot(b)
    return recommend(c.id)
   }
   if(i!==7&&i!==8)return selectTool(c.id)
   const existing=town.plots.find(b=>b.id===c.id)
   if(existing&&!e.shiftKey)return showPlot(existing)
   recommend(c.id)
  }
  draw()
 }
 function ship(k){
    const s=town.stock,unit=k in models||k==='jet'
    if(unit){
     const gap=shortage(s,k)
     if(gap)return notify(names[k]+' · '+gap)
    }else if(!s[k])return notify(names[k]+'库存不足')
    const error=dispatch(k,s[k])
    if(error)return notify(error)
    if(unit){s.recruit-=3;s.ration-=10}
    s[k]-=k==='fund'?s[k]:1;save();draw();refresh()
    notify(unit?names[k]+'已在'+conflict().rally+'集结'+(conflict().started?'':' · 点「立即开战」出发'):
     k==='kit'?'已维修我方部队和据点':'已拨付战备金')
 }
 function test(b){
  let error=''
  each(b,(x,z)=>{
   if(!inside(x,z))error='超出家园范围，点「回城」'
   else if(net.tiles.has(key(x,z)))error='此处已占用'
   else if(obstruct(point(x,z)))error='有部队在此停留'
  })
  return error||afford(town,bill(b))
 }
 function move(p){
  if(!tool)return
  const [x,z]=lot(p);pointed=p
  if(hover&&x===hover.x&&z===hover.z&&rot===hover.rot)return
  hover={id:tool,x,z,rot,lv:1}
  hint=test(hover)
  disconnected=tool!=='road'
  each(hover,(i,j)=>{for(const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1]])if(net.roads.has(net.tiles.get(key(i+dx,j+dz))))disconnected=false})
  mark();draw()
 }
 function place(p,right){
  if(visiting)return
  if(right){cancel();return}
  if(!tool){
   hideAnimals();focus=net.tiles.get(key(...lot(p)));mark();draw();return
  }
  move(p)
  const error=test(hover)
  if(error)return notify(error)
  const b=hover;recommended=null
  if(crops[b.id])b.phase=0
  pay(town,bill(b));town.plots.push(b)
  if(tool!=='road'){tool=null;focus=b}
  hover=null;hint='';rebuild();mark()
  if((tab===7||tab===8)&&!tool)$('townPanel').scrollTop=0
  if(!net.links.has(b))notify('请铺设道路连接城门')
 }
 function nextTank(){
  const task=armorTask(town,a,catalog,last)
  if(task.dispatch)return ship(town.order)
  if(task.id)return recommend(task.id)
  if(task.target)showPlot(task.target)
 }
 $('armorNext').onclick=nextTank
 $('priority').onclick=()=>{
  town.priority=town.priority==='land'?'air':'land'
  for(const b of town.plots)if(b.id==='tank')last?.notices.delete(b)
  rebuild()
 }
 for(const [key,model] of Object.entries(models)){
  const btn=document.createElement('button')
  btn.id='order-'+key
  btn.title='全城战车工厂改产'+model.name+model.type
  btn.innerHTML='<img src="'+thumbs[model.id]+'"><span>'+model.name+'<small></small></span>'
  btn.onclick=()=>{
   town.order=key
   art.transport.rebuild(town,net,a)
   for(const b of town.plots)if(b.id==='tank')last?.notices.delete(b)
   save();draw()
  }
  $('orders').append(btn)
 }
 function armorReport(s){
  const model=models[town.order]
  for(const key of Object.keys(models)){
   const btn=$('order-'+key)
   btn.classList.toggle('active',key===town.order)
   btn.querySelector('small').textContent='库存 '+s[key]+' 辆'
  }
  const parts=Object.entries(model.use).map(([id,n])=>
   '<span>'+goods[id]+' <b class="'+(s[id]<n?'unmet':'met')+'">'+s[id]+' / '+n+'</b></span>').join('')
  $('armorReport').innerHTML='<b>'+model.name+model.type+'</b>　库存 / 单车需求<div class="jetParts">'+parts+'</div>'+
   '铁矿 '+s.ore+'　钢铁 '+s.steel+'　煤炭 '+s.coal+'　木材 '+s.wood+
   '<br>技工 '+town.staff.tech+'　工程师 '+town.staff.eng+'　军粮 '+s.ration+'　预备兵 '+s.recruit
  const bill=rawCost(model,catalog)
  $('tankBill').innerHTML='<b>单车合计　'+costText(bill)+'</b><br>'+
   '按连续生产折合 '+(bill.ore+bill.steel*catalog.mill.use.ore/catalog.mill.make.steel)+' 铁矿，另需煤炭与木材。<br>'+
   Object.keys(model.use).map(id=>catalog[id].info).join('<br>')+'<br>'
  $('priority').textContent='优先供应　'+(town.priority==='land'?'装甲工厂':'航空工厂')+'　⇄'
  const task=armorTask(town,a,catalog,last)
  $('armorNext').disabled=!!task.dispatch&&conflict().full
  $('armorNext').textContent=$('armorNext').disabled?'前线编制已满 · 20 / 20':task.text+'　›'
 }
 function guide(){
  if(town.stage===6){list(8);return nextTank()}
  const g=goals[town.stage]
  if(g&&town.plots.some(b=>b.id===g[0]&&a.reason.has(b))){
   const b=town.plots.find(b=>b.id===g[0]&&a.reason.has(b))
   cancel();focus=b;const p=point(b.x,b.z);reset(p.x,p.z,104,.4,.8);mark();draw()
   const why=a.reason.get(b)
   if(why.includes('电力'))return recommend('power')
   if(why.includes('工人')){
    const cap=Math.min(a.water,a.housing)
    if(town.pop>=cap)return recommend(a.water<a.housing?'water':'home')
    return notify('工人不足，居民正迁入 · 可以切换 3× 加速')
   }
   return notify(why)
  }
  if(!g)return list(5)
  recommend(g[0])
 }
 function recommend(id){
  list(stations[id]?10:tab===8?8:tab===7||flightLine.includes(id)?7:[0,1,2,3,6][catalog[id].category]);selectTool(id)
  $('townPanel').scrollTop=0
  const cost=afford(town,bill({id:tool,lv:1}))
  if(cost){hint=cost;draw();return notify(cost)}
  const pick=siteFor(tool,net,obstruct)
  if(!pick){hint='没有足够的临路空地，请延伸道路';draw();return notify(hint)}
  rot=pick.rot
  const p=point(pick.x,pick.z)
  recommended={p,rot};reset(p.x,p.z,122,.44,.84);move(p)
  notify('已选'+catalog[tool].name+'，左键在绿色位置建造')
 }
 function draw(){
  if(visiting)return
  if(!visible)return
  const s=town.stock,g=goals[town.stage],b=focus,c=catalog[tool||b?.id]
  const front=conflict(),dry=town.plots.filter(b=>crops[b.id]&&!a.reason.has(b)&&!a.irrigated.has(b))
  const low=s.food<Math.ceil(town.pop/24)*3
  const stat=(name,v)=>'<span>'+name+'<b>'+v+'</b></span>'
  $('sum').innerHTML=stat('资金',fmt(town.money))+stat('居民',fmt(town.pop))+['food','wood','stone','steel'].map(k=>stat(goods[k],fmt(s[k]))).join('')+stat('电力',a.used+'/'+a.energy)
  $('stage').textContent=g?'建设任务　'+(town.stage+1)+' / '+goals.length+'　　奖励 ₵ 500':'建设完成 · 自由发展'
  $('guideCity').textContent=(town.stage===6?armorTask(town,a,catalog,last).text:g?g[2]:'查看军团库存')+'　›'
  const problems=[...a.reason.keys()].filter(b=>b.id!=='road'&&!b.paused)
  const civic='<div>每 10 秒结算 <em>'+Math.ceil(10-elapsed)+'s</em>　净收入 <b>'+cash(last?.profit||0)+'</b></div><div>住房 '+a.housing+'　供水 '+a.water+'　用工 '+a.jobs+'/'+town.pop+'</div>'+
    (low?'<button id="foodAlarm">口粮不足 3 期 · 采购粮食 ›</button>':'')+
    (dry.length?'<button id="irrigate">'+dry.length+' 块田缺水减产 · 增建供水站 ›</button>':'')+
    (problems.length?'<button id="trouble">'+problems.length+' 处停工 · '+a.reason.get(problems[0])+' ›</button>':'')
  if(civic!==civicText){$('civic').innerHTML=civic;civicText=civic}
  if(low)$('foodAlarm').onclick=()=>list(4)
  if(dry.length)$('irrigate').onclick=()=>recommend('water')
  const short=tool&&afford(town,bill({id:tool,lv:1}))
  $('getSupplies').hidden=!short||short.startsWith('资金')
  if(short)$('getSupplies').textContent=short.split('，')[0]+' · 去采购 ›'
  $('recommended').hidden=!recommended||!!short
  if(recommended)$('recommended').textContent='确认建造'+c.name+' · ₵ '+fmt(c.cost)
  if(problems.length)$('trouble').onclick=()=>{
   cancel();focus=problems[0];const p=point(focus.x,focus.z);reset(p.x,p.z,88,.35,.8);mark();draw()
  }
  $('townHeading').textContent=['城镇建设','农业生产','工业生产','军事设施','物资与政策','第一军团','生活用品','航空制造','装甲制造','商会订单','市政与能源'][tab]
  if(tab===10&&$('municipal'))updatePanel(town,a,zone)
  $('incidentBar').hidden=!town.incident
  if(town.incident){
   const info=a.city.response?'救援途中':'缺少覆盖'
   $('locateEvent').textContent=services[town.incident.kind]+' · '+catalog[a.city.target.id].name+' · '+info+' ›'
   $('relief').disabled=town.money<360
  }
  if(board)board(town,a,elapsed,speed,stopped)
  $('wellbeing').textContent='幸福度 '+a.life.mood+'%　税收 +'+a.life.bonus+'%　民生 ›'
  if($('goodsDetail'))$('goodsDetail').innerHTML='粮食 → 面粉 '+s.flour+' → 面包 '+s.bread+'<br>亚麻 '+s.flax+' → 布料 '+s.cloth+' → 成衣 '+s.clothes+'<br>每期需求　面包 '+a.life.demand.bread+' · 成衣 '+a.life.demand.clothes
  const rows=ks=>ks.map(k=>'<div>'+names[k]+'<b>'+s[k]+' / '+a.limits[k]+'</b></div>').join('')
  if(tab===4&&$('stocks')){
   $('stocks').innerHTML=rows(Object.keys(goods))
   $('budget').innerHTML='上一期　税收 '+(last?.tax||0)+'　贸易 '+(last?.trade||0)+'<br>维护 −'+(last?.maintenance||0)+'　居民口粮 −'+Math.ceil(town.pop/24)
   for(let j=0;j<3;j++)$('pol'+j).classList.toggle('active',town.policy===j)
   $('polDesc').textContent=['均衡发展 · 每期新增 6 人','民生优先 · 每期新增 9 人，税收 +30%','战时动员 · 军工平均产能 +50%，税收 −20%，每期新增 3 人'][town.policy]
  }
  if(tab===5&&$('reserves')){
   const depot=town.plots.find(b=>b.id==='army'),active=a.count('army')
   $('rallyName').textContent='集结 · '+front.rally
   $('rally').textContent=active?(town.homeRally?'前线集结':'改回主城'):depot?'查看军需库':'建军需库'
   $('supplyNote').textContent=active?(town.homeRally?'当前固定在主城集结。':'沿主线连续占领可向前派兵。中途失守时集结点自动后撤。'):
    depot?'军需库'+a.reason.get(depot)+'，恢复运营可前线派兵。':'军需库投产后，援军可直达连续占领的主线据点。'
   $('reserves').innerHTML=rows(['armor','heavy','jet','kit','ration','recruit','fund'])+'<div>在役 '+front.units+' · 排队 '+front.queue+'<b>编制 '+(front.units+front.queue)+' / 20</b></div>'
   for(const [id,k] of [['sendArmor','armor'],['sendHeavy','heavy'],['sendJet','jet']]){
    const gap=front.full?'编制已满':shortage(s,k)
    $(id).disabled=!!gap
    $(id).title=gap||'派遣消耗 3 名预备兵、10 军粮'
    $(id).innerHTML=names[k]+'<small>'+(gap||'立即增援')+'</small>'
   }
   $('sendFund').disabled=!s.fund
   $('sendKit').disabled=!front.damaged
   $('sendKit').textContent=front.damaged?(s.kit?'维修全军与据点':town.plots.some(b=>b.id==='repair')?'查看维修站 ›':'建维修站 ›'):'耐久已满'
  }
  if(tab===7){
   const task=flightTask(town,a,last)
   $('airReport').innerHTML=flightReport(town,a,last)
   $('airNext').disabled=!!task.dispatch&&front.full
   $('airNext').textContent=$('airNext').disabled?'前线编制已满 · 20 / 20':task.text+'　›'
   $('airNext').onclick=()=>{
    if(task.dispatch)return ship('jet')
    if(task.id)return recommend(task.id)
    if(task.target)showPlot(task.target)
   }
  }
  if(tab===10&&$('municipal'))for(const id of Object.keys(stations)){
   const built=town.plots.filter(b=>b.id===id)
   const btn=$('lot-'+id)
   if(built.length){
    btn.querySelector('em').textContent=built.every(b=>a.reason.has(b))?'停工':'× '+built.length
    btn.title=catalog[id].info+' · 点击定位，Shift 点击增建'
   }else btn.querySelector('em').textContent='₵ '+fmt(catalog[id].cost)
  }
  if(tab===8)armorReport(s)
  if(tab===7||tab===8){
   for(const id of tab===8?landPlants:flightLine){
    const btn=$('lot-'+id)
    if(!btn)continue
    const built=town.plots.filter(b=>b.id===id)
    const active=built.find(b=>!a.reason.has(b)&&!last?.notices.has(b))
    const status=active?'运行中':built.every(b=>a.reason.has(b))?'停工':last?.notices.get(built.find(b=>last.notices.has(b)))||'待机'
    btn.querySelector('em').textContent=built.length?(status.includes('仓储')?'满仓':status.slice(0,4)):'₵ '+fmt(catalog[id].cost)
    btn.title=catalog[id].info+(built.length?' · 点击定位，按住 Shift 点击增建':'')
   }
  }
  for(let j=0;j<=10;j++)$('tab'+j).classList.toggle('active',j===tab)
  $('road').classList.toggle('active',tool==='road')
  for(const btn of document.querySelectorAll('.lotCard'))btn.classList.toggle('active',btn.id==='lot-'+tool)
  const desc=c?(b&&b.lv>1?'每级 ':'')+(crops[c.id]?'每 4 期收获 '+crops[c.id]*4+' '+goods[Object.keys(c.make)[0]]:c.id==='tank'?'总装 '+models[town.order].name+' 1 辆 / 期':c.info+(c.make||c.cash?' / 期':''))+
    (c.jobs?' · 用工 '+c.jobs+' · 用电 '+c.power:'')+extra(b||{id:tool,lv:1,phase:0},town,a):''
  const needs=a.life.homes.get(b)
  const delivery=a.city.deliveries.find(d=>d.b===b)
  const detail=delivery?'<br>存油 '+(b.fuel||0)+' / '+18*b.lv+' · '+deliveryText(delivery):needs?'<br>'+Object.entries(needs.needs).map(([k,v])=>'<span class="'+(v?'met':'unmet')+'">'+(v?'✓':'×')+k+'</span>').join(' '):''
  const haul=b&&b.id!=='road'?art.transport.info(b):''
  $('locateVehicle').hidden=!!tool||!art.transport.locate(b)
  $('vehicleView').hidden=!b||b.id==='road'||!!tool
  const label=tool?'<b>'+c.name+'　'+size({id:tool,rot}).join(' × ')+'</b><br>'+costText(bill({id:tool,lv:1}))+'<br>'+desc:
   b?'<b>'+title(b)+'</b>　'+(a.reason.get(b)||last?.notices.get(b)||'已接通')+'<br>'+desc+detail+(haul?'<br>'+haul:'')+(b.id!=='road'?(b.lv<3?'<br>升级 '+costText(bill(b)):'<br>最高等级'):''):
   tab===6?'沿公路连接集市和住宅。升到三级还需要面包和成衣。':tab<4?'选择建筑，再点路边空地。<br>点击已建地块可以升级或拆除。':''
  if(selection!==label){$('selectionInfo').innerHTML=label;selection=label}
  $('fertilize').hidden=!b||!crops[b.id]
  $('fertilize').textContent=b?.fertilize===false?'开启施肥':'停用堆肥'
  $('stopWork').hidden=!b||!(c?.make||c?.cash||training[b.id]||stations[b.id])
  $('stopWork').textContent=b?.paused?'恢复生产':'暂停生产'
  $('addCopy').hidden=!b||!(tab===10&&stations[b.id]||tab===7&&flightLine.includes(b.id)||tab===8&&landPlants.includes(b.id))
  $('expandFactory').hidden=!b?.compact
  $('upgradeLot').hidden=!b||b.lv>=3||b.id==='road'
  $('sellLot').hidden=!b||!b.x&&!b.z
  $('cancelLot').hidden=!b&&!tool
  $('rotateLot').hidden=!tool||tool==='road'
  $('advice').textContent=hint||(needs&&b.lv<3?promote(b,a):'')||(tool&&hover&&disconnected?'未邻接道路，建成后需铺路才可运转':'')
  $('townTip').textContent=tool?hint||'左键建造　·　右键取消　·　绿色可建，建筑需紧邻道路':'滚轮缩放　·　WASD 移动　·　Q / E 旋转　·　空格拖动'
  $('battleNow').hidden=front.started
  $('toBattle').textContent=front.started?(stopped?'继续战役 ▶':'返回战场 ›'):'查看战区'
  $('toBattle').classList.toggle('accent',front.started&&stopped)
  $('frontBrief').hidden=!!tool&&!front.started
  $('frontBrief').classList.toggle('danger',!!front.alarm||front.hp<=40)
  $('frontBrief').textContent=front.started?
   (stopped?'已暂停 · '+front.time+(front.alarm?'　'+front.alarm:''):front.alarm?front.alarm:front.units?'进攻目标 · '+front.target:'前线无部队 · 请增援')+'　｜　主城 '+front.hp+'%　部队 '+front.units+' / 20':
   front.units+' 个单位已就位　｜　立即开战，自动进攻'+front.target
 }
 function focusFactory(b){
  const [w,d]=size(b),p=point(b.x+(w-1)/2,b.z+(d-1)/2)
  const f=b.compact?.58:1,angle=b.rot*Math.PI/2
  reset(p.x-7.2*f*Math.sin(angle),p.z-7.2*f*Math.cos(angle),b.compact?36:51,angle+.39,.54)
 }
 function showPlot(b){
  cancel();focus=b
  const [w,d]=size(b),p=point(b.x+(w-1)/2,b.z+(d-1)/2)
  if(b.id==='tank')focusFactory(b)
  else reset(p.x,p.z,Math.max(w,d)*14+19,.46+b.rot*Math.PI/2,.66)
  mark();draw()
  if(tab===8||tab===7||tab===10)$('selectionInfo').scrollIntoView({block:'nearest'})
 }
 $('fertilize').onclick=()=>{
  if(!focus||!crops[focus.id])return
  if(focus.fertilize===false)delete focus.fertilize
  else focus.fertilize=false
  save();draw()
 }
 $('addCopy').onclick=()=>{if(focus)recommend(focus.id)}
 $('stopWork').onclick=()=>{
  if(!focus)return
  if(focus.paused)delete focus.paused
  else focus.paused=true
  last?.notices.delete(focus);rebuild()
 }
 function visitAnimals(b){
  cancel();viewedStock=b
  const big=b.id==='cow',d=big?.5:0,p=point(b.x+d,b.z+d)
  const yaw=b.rot*Math.PI/2,along=big?4.68:2.04
  reset(p.x+along*Math.sin(yaw),p.z+along*Math.cos(yaw),big?16.7:7.6,yaw+.18,.615)
  $('stockName').textContent=big?'牧牛场':'养鸡场'
  $('callStock').textContent=big?'撒草料':'撒谷粒'
  $('stockView').hidden=false
 }
 $('animals').onclick=$('nextStock').onclick=()=>{
  const farms=town.plots.filter(b=>b.id==='hen'||b.id==='cow').sort((a,b)=>Number(b.id==='hen')-Number(a.id==='hen'))
  if(!farms.length){list(1);return recommend('hen')}
  visitAnimals(farms[(farms.indexOf(viewedStock)+1)%farms.length])
 }
 $('callStock').onclick=()=>{
  if(stopped)return notify('请先继续游戏')
  if(viewedStock){art.feed(viewedStock);refresh()}
 }
 $('closeStock').onclick=()=>{cancel();center()}
 $('farmView').onclick=()=>{
  const farm=town.plots.find(b=>b.id==='wheat')||town.plots.find(b=>crops[b.id])
  list(1)
  if(farm)showPlot(farm)
  else recommend('wheat')
 }
 function rotate(){
  if(!tool||tool==='road')return
  recommended=null;rot=(rot+1)%4;if(pointed)move(pointed);else draw()
 }
 $('locateEvent').onclick=()=>{if(a.city.target){list(10);showPlot(a.city.target)}}
 $('relief').onclick=()=>{
  if(!town.incident||town.money<360)return
  town.money-=360;delete town.incident;last=null;rebuild();notify('应急队已完成处置')
 }
 $('sellLot').onclick=()=>{
  if(!focus||!focus.x&&!focus.z)return
  if(town.incident&&keyOf(focus)===keyOf(town.incident))return notify('请先处理此处事件')
  if(focus.id==='freight'&&town.plots.some(b=>b.load&&keyOf(b.load)===keyOf(focus)))return notify('有在途燃油，请先恢复线路并等待交货')
  if(focus.load)return notify('此电站有在途订单，恢复运输并等待交货后再拆除')
  const refund=Math.floor(catalog[focus.id].cost*.5)
  if(!confirm('拆除'+title(focus)+'？返还 '+refund+' 资金。'))return
  town.money+=refund;town.plots.splice(town.plots.indexOf(focus),1);cancel();rebuild()
 }
 $('expandFactory').onclick=()=>{
  if(!focus?.compact)return
  const lot=expansion(focus,net,obstruct)
  if(!lot)return notify('原址周围没有连续的 3 × 2 空地，请在其他空地增建总装厂')
  focus.x=lot.x;focus.z=lot.z;delete focus.compact
  rebuild();showPlot(focus);notify('总装厂已扩建，保留原等级')
 }
 $('upgradeLot').onclick=()=>{
  if(!focus||focus.lv>=3||focus.id==='road')return
  const cost=bill(focus),error=promote(focus,a)||afford(town,cost)
  if(error)return notify(error)
  pay(town,cost);focus.lv++;rebuild();notify(title(focus)+' · 产能、容量或效果随等级提高')
 }
 $('cancelLot').onclick=cancel;$('rotateLot').onclick=rotate
 $('saveCity').onclick=()=>save(true)
 $('exportCity').onclick=()=>{
  const url=URL.createObjectURL(new Blob([serialize()],{type:'application/json'}))
  const link=document.createElement('a')
  link.href=url;link.download='现代纪元征服-'+$('cityName').textContent+'-'+town.turn+'.json';link.click()
  setTimeout(()=>URL.revokeObjectURL(url),3000)
 }
 $('importCity').onclick=()=>{
  if(conflict().started||conflict().staged)return notify('已有战役或部署，请先在战区重开本局，再导入')
  $('importFile').click()
 }
 $('importFile').onchange=async e=>{
  const f=e.target.files[0];e.target.value=''
  if(!f)return
  let imported,battle,partial
  try{
   if(f.size>512000)throw Error()
   const raw=await f.text()
   const record=JSON.parse(raw)
   imported=readTown(raw);battle=getBattle(record);partial=partialTurn(record)
  }catch{return notify('家园文件无效，当前记录已保留')}
  if(conflict().started||conflict().staged||!confirm('读取 '+imported.pop+' 人的家园'+(battle?'和战役':'')+'并替换当前存档？'))return
  town=imported;last=null;elapsed=partial;failed=false;cancel();rebuild(false)
  pendingBattle=battle;loadBattle();save();list(0);center();draw();refresh()
 }
 $('restartCity').onclick=()=>{
  if(conflict().started||conflict().staged)return notify('已有战役或部署，请先在战区重开本局，再创建家园')
  if(!confirm('清除已有家园存档，恢复初始小镇？'))return
  town=fresh();last=null;elapsed=0;failed=false;cancel();rebuild();list(0);enter()
 }
 $('guideCity').onclick=guide
 $('recommended').onclick=()=>{
  if(!recommended)return
  rot=recommended.rot
  place(recommended.p,false)
 }
 $('getSupplies').onclick=()=>list(4)
 $('openFleet').onclick=()=>showFreight('wood')
 $('locateVehicle').onclick=()=>{
  const car=art.transport.locate(focus)
  if(!car)return notify('车辆已返回，等待下一班')
  reset(car.position.x,car.position.z,16,car.rotation.y+.85,.69)
 }
 $('vehicleView').onclick=()=>{if(focus)showFreight(freightId(focus,town.order))}
 $('ultra').onclick=()=>{
  const enabled=quality()
  $('ultra').setAttribute('aria-pressed',String(enabled))
  $('ultra').textContent=enabled?'4K 已开':'4K 画质'
  notify(enabled?'已开启高分辨率渲染，若卡顿请再次点击关闭':'已恢复标准画质')
 }
 $('yardPhoto').onclick=photo
 $('photo4K').onclick=()=>{art.hint(null);art.dispatch.zones('');try{photo()}finally{art.dispatch.zones(zone);mark()}}
 $('residenceView').onclick=()=>{
  cancel()
  const homes=town.plots.filter(b=>b.id==='home'||b.id==='flat')
  if(!homes.length){list(0);return recommend('home')}
  const next=homes[(homes.indexOf(viewedHome)+1)%homes.length],p=point(next.x,next.z)
  viewedHome=next
  const angle=.38+next.rot*Math.PI/2,pull=(next.id==='flat'?9.9:6.83)+(next.lv-1)*2.15
  reset(p.x-Math.sin(angle)*pull,p.z-Math.cos(angle)*pull,(next.id==='flat'?36:29)+(next.lv-1)*4,angle,.593)
 }
 const outlooks=[
  ['湖畔混交林',-2720,960,94,.38,.73],
  ['湖湾林海',-2720,960,320,.34,.88],
  ['北坡松林',4480,-1920,158,-.41,.84]
 ]
 let outlook=0
 $('forestView').onclick=()=>{
  cancel()
  const [name,...camera]=outlooks[outlook++%outlooks.length]
  reset(...camera);notify(name+'　·　再点切换林区，点「回城」返回')
 }
 $('street').onclick=()=>{
  cancel();const p=point(3.25,3.65);reset(p.x,p.z,23,-.41,.526)
 }
 $('bazaar').onclick=()=>{
  cancel();const b=town.plots.find(b=>b.id==='market')
  if(!b)return notify('请先建造集市')
  const p=point(b.x,b.z);reset(p.x,p.z,51,.34+b.rot*Math.PI/2,.682)
 }
 $('windView').onclick=()=>{
  cancel();const b=town.plots.find(b=>b.id==='wind')
  if(!b){list(6);selectTool('wind');return notify('先在路边建造风车磨坊')}
  const p=point(b.x,b.z);reset(p.x,p.z,46,.51+b.rot*Math.PI/2,.68)
 }
 // Only the rendered scene switches to the example. Keep the live simulation and save intact.
 let displayedSample
 const stops=views.map(([id,name,desc,x,z,s,az,tilt,source=example],i)=>{
  const button=document.createElement('button')
  button.id='stop'+i
  button.innerHTML='<img src="'+images[id]+'" alt=""><span>'+name+'<small>'+desc+'</small></span>'
  button.onclick=()=>{
   if(source!==displayedSample){
    const sample=readTown(JSON.stringify(source)),roads=network(sample)
    if(source===arsenalExample)sample.staff={tech:18,eng:6}
    art.rebuild(sample,roads,inspect(sample,roads),true);art.animate(visitTime,.7)
    displayedSample=source
   }
   stops.forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
   const p=point(x,z);reset(p.x,p.z,s,az,tilt)
  }
  if(i===11)$('stops').prepend(button)
  else $('stops').append(button)
  return button
 })
 $('yard').onclick=()=>{
  cancel()
  zone='';art.dispatch.zones('')
  displayedSample=null
  visiting=true;visitTime=7
  panel.classList.add('visiting')
  stops[location.hash==='#country'?11:0].click()
 }
 $('leaveYard').onclick=cancel
 $('aerial').onclick=()=>{
  cancel()
  let left=0,right=0,top=0,bottom=0
  for(const b of town.plots){
   const [w,d]=size(b)
   left=Math.min(left,b.x);right=Math.max(right,b.x+w-1)
   top=Math.min(top,b.z);bottom=Math.max(bottom,b.z+d-1)
  }
  const p=point((left+right)/2,(top+bottom)/2)
  reset(p.x,p.z,Math.max(118,(bottom-top+4)*16,(right-left+3)*16*$('field').clientHeight/Math.max(1,$('field').clientWidth)),0,1.04)
 }
 $('cityCenter').onclick=()=>{cancel();center()}
 $('battleNow').onclick=()=>{if(!conflict().started){exit();launch()}}
 $('toBattle').onclick=exit
 $('road').onclick=()=>{list(0);selectTool('road')}
 $('wellbeing').onclick=()=>list(6)
 for(let i=0;i<=10;i++)$('tab'+i).onclick=()=>list(i)
 $('tempo').onclick=()=>{speed=speed===1?3:1;$('tempo').textContent='▷ '+speed+'×';draw()}
 $('freeze').onclick=()=>{
  stopped=!stopped;$('freeze').textContent=stopped?'继续':'暂停';save();draw()
 }
 rebuild(false);list(0)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)save()})
 window.addEventListener('pagehide',()=>save())
 function discardBattle(){
  discarding=true;save()
  if(failed&&!confirm('无法清除本地战役记录，刷新可能恢复旧存档。仍要刷新？')){discarding=false;return}
  location.reload()
 }
 function tick(dt){
  if(visiting){
   visitTime+=dt;art.animate(visitTime,visitTime%10/10);refresh();return
  }
  if(stopped&&visible)return
  elapsed+=dt*speed;seconds+=dt*speed
  if(elapsed>=10){
   elapsed-=10;last=cycle(town,net)
   const previous=a.reason
   a=inspect(town,net)
   if(previous.size!==a.reason.size||[...previous.keys()].some(b=>!a.reason.has(b)))art.rebuild(town,net,a)
   else art.dispatch.update(town,a)
   art.transport.produced(last.shipments)
   progress(town,a);save()
  }
  if(visible||conflict().started){art.animate(seconds,elapsed/10);refresh()}
 }
 return {enter,exit,save,loadBattle,discardBattle,tick,draw,place,move,rotate,cancel,
  get forward(){return !!a.count('army')&&!town.homeRally},
  visit(paused,army){
   stopped=paused;$('freeze').textContent=paused?'继续':'暂停'
   if(conflict().started)save()
   enter()
   if(army)list(5)
   $('townPanel').scrollTop=0
  },
  gap(k){return shortage(town.stock,k)},
  canDeploy(k){return !this.gap(k)},
  deploy(k){
   if(this.canDeploy(k))return ship(k)
   enter()
   if(k!=='jet'&&!town.stock[k]){town.order=k;save()}
   list(town.stock[k]?5:k==='jet'?7:8)
   $('townPanel').scrollTop=0
   notify(names[k]+' · '+this.gap(k))
  },
  get active(){return visible},get paused(){return (stopped||visiting)&&visible},
  get shield(){return Math.min(600,a.count('gun')*100)},
  blocked(x,z){const b=net.tiles.get(key(...lot({x,z})));return !!b&&b.id!=='road'}}
}
