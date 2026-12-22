import {startTown,readTown,inspect,network,key,lot,point,catalog,cycle,each,inside,afford,pay,bill,goals,progress,goods,groups,size,promote} from './town.mjs'
import {township,thumbnails} from './borough.mjs'

import example from '../docs/OldTown.json'

const views=[
 ['camp','军工街全景','兵营、战车厂与军需库',6.34,9.88,50,.51,.68],
 ['tank','装配大厅','拱形钢顶与贯通式车间',6.68,9.79,29,.42,.526],
 ['repair','吊装场','龙门吊与检修平台',6.2,10.34,45,3.56,.605],
 ['army','军需库','装卸棚与转运货场',8,9.8,29,.55,.62],
 ['air','航空基地','双机库与机场塔台',10,10.5,54,3.65,.68],
 ['mill','冶炼区','熔炉、管廊与矿场',2.1,10,52,3.54,.61]
]
const saveKey='ironfront.homeland.1'
const $=id=>document.getElementById(id)
const fmt=n=>Math.floor(n).toLocaleString('zh-CN')
const cash=n=>(n>=0?'+':'')+fmt(n)
const names={...goods,armor:'泰坦',jet:'隼影',recruit:'预备兵',kit:'维修包',fund:'战备金'}
const costText=c=>Object.entries(c).filter(([,v])=>v).map(([k,v])=>(goods[k]||'₵')+' '+fmt(v)).join(' · ')
const title=b=>catalog[b.id].name+(b.id==='road'?'':'  Lv.'+b.lv)
const html=`
<div id="views"><button id="street">步行街</button><button id="bazaar">钟楼市集</button><button id="windView">风车磨坊</button><button id="yard">军工区预览</button><button id="aerial">俯瞰全城</button></div>
<aside id="yardPanel">
 <div class="council"><strong>曙光军工区</strong></div>
 <p>参观示范城期间，家园和战斗暂停。退出后继续原进度。</p>
 <div id="stops"></div>
 <p>滚轮缩放　Q / E 旋转<br>WASD 移动　Esc 退出参观</p>
 <button class="accent" id="leaveYard">返回家园</button>
</aside>
<div id="ledger"><div id="sum"></div><button id="tempo">▷ 1×</button><button id="freeze">暂停</button></div>
<aside id="townPanel">
 <div class="council"><strong>曙光新城</strong><button id="saveCity">保存</button></div>
 <div class="townRow"><span id="saveState"></span><button id="exportCity" title="下载家园存档">导出</button><button id="importCity">导入</button><input type="file" id="importFile" hidden accept=".json"><button id="restartCity">新家园</button></div>
 <div class="task"><div id="stage"></div><button id="guideCity"></button><button id="recommended" hidden></button></div>
 <div id="civic"></div>
 <button id="wellbeing"></button><div id="townHeading"></div>
 <div id="shop"></div>
 <div id="selectionInfo"></div>
 <div id="actions"><button id="rotateLot">旋转 R</button><button id="cancelLot">取消 Esc</button><button id="upgradeLot">升级</button><button id="sellLot">拆除</button></div>
 <div id="advice"></div>
</aside>
<div id="townBar"><div id="townTip"></div><div id="townTabs">
 <button id="cityCenter" title="返回曙光新城">⌖ 回城</button>
 <button id="road">铺路</button>
 `+groups.map((name,i)=>'<button id="tab'+i+'">'+name+'</button>').join('')+`
 <button id="tab6">民生</button><button id="tab4">物资</button><button id="tab5">军团</button>
 <button id="toBattle">进入战区 ›</button>
</div></div>`
const storeHTML=`<div class="pane">
 <div id="stocks"></div>
 <div class="trade"><button id="buywood">木材 +40<br>₵ 400</button><button id="buystone">石料 +40<br>₵ 480</button><button id="buyfood">粮食 +80<br>₵ 400</button></div>
 <div id="budget"></div><div class="trade"><button id="pol0">均衡</button><button id="pol1">民生</button><button id="pol2">动员</button></div>
 <small id="polDesc"></small></div>`
const civicHTML='<div class="supply" id="goodsDetail"></div>'
const armyHTML=`<div class="pane"><div id="reserves"></div>
 <p>每批援军消耗 3 名预备兵、10 军粮与 1 台装备。战场最多容纳 20 个单位。</p>
 <div class="trade"><button id="sendArmor">增援泰坦</button><button id="sendJet">增援隼影</button></div>
 <div class="trade"><button id="sendFund">拨付战备金</button><button id="sendKit">全军维修</button></div>
 <p>进入战区后点「立即开战」。战局中可随时返回家园，战斗继续进行。家园自动保存，战局与已派部队仅限本局。</p>
 <button id="attackNow" class="accent">查看前线 ›</button></div>`

export function homeland({world,gpu,canopy,close,reset,refresh,notify,conflict,dispatch,obstruct,remap,field}){
 const panel=document.createElement('div')
 panel.id='townUI';panel.innerHTML=html;document.body.append(panel)
 const art=township(world,canopy,close),images=thumbnails(gpu)
 let town=startTown(),net,a,last,focus,tool,hover,tab=0,rot=0,elapsed=0,speed=1,stopped=false,visible=false,failed=false
 let visiting=false,visitTime=0
 let recommended=null,civicText=""
 let disconnected=false,selection='',hint='',pointed=null,seconds=0
 try{
  const saved=localStorage.getItem(saveKey)
  if(saved){town=readTown(saved);$('saveState').textContent='已读取家园'}
  else $('saveState').textContent='新家园 · 自动保存'
 }catch{
  failed=true;$('saveState').textContent='存档不可用 · 手动保存重试'
 }
 function save(manual=false){
  if(failed&&!manual)return
  if(failed&&manual&&!confirm('用当前家园重新写入本地记录？'))return
  try{
   localStorage.setItem(saveKey,JSON.stringify(town));failed=false
   $('saveState').textContent='已保存 · '+new Date().toLocaleTimeString('zh-CN',{hour12:false})
   if(manual)notify('家园已保存到本机')
  }catch{failed=true;$('saveState').textContent='浏览器未允许本地存档'}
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
  center();draw();refresh()
 }
 function exit(){
  stopped=false;$('freeze').textContent='暂停'
  cancel();visible=false;document.body.classList.remove('building')
  field()
 }
 function mark(){
  art.hint(tool?hover:focus,!!hint,!!tool);refresh()
 }
 function cancel(){
  if(visiting){
   visiting=false;panel.classList.remove('visiting')
   art.rebuild(town,net,a);art.animate(seconds,elapsed/10);center()
  }
  recommended=null
  tool=null;hover=null;focus=null;hint='';pointed=null;mark();draw()
 }
 function selectTool(id){
  recommended=null
  tool=id;rot=0;focus=null;hover=null;hint='';pointed=null
  mark();draw()
 }
 function list(i){
  tab=i;cancel()
  $('shop').innerHTML=i===4?storeHTML:i===5?armyHTML:(i===6?civicHTML:"")+Object.values(catalog).filter(c=>c.category===(i===6?4:i)).map(c=>
   '<button class="lotCard" id="lot-'+c.id+'" title="'+c.info+'"><img src="'+images[c.id]+'"><span>'+c.name+'<em>₵ '+fmt(c.cost)+'</em></span></button>').join('')
  if(i===4){
   for(const [k,q,cost] of [['food',80,400],['wood',40,400],['stone',40,480]])$('buy'+k).onclick=()=>{
    if(town.money<cost)return notify('资金不足')
    if(town.stock[k]+q>a.limits[k])return notify('仓储空间不足')
    town.money-=cost;town.stock[k]+=q;save();draw()
   }
   for(let j=0;j<3;j++)$('pol'+j).onclick=()=>{town.policy=j;save();draw()}
  }else if(i===5){
   for(const [id,k] of [['sendArmor','armor'],['sendJet','jet'],['sendFund','fund'],['sendKit','kit']])$(id).onclick=()=>{
    const s=town.stock,unit=k==='armor'||k==='jet'
    if(!s[k]||unit&&(s.recruit<3||s.ration<10))return notify('库存不足，请检查军团物资')
    const error=dispatch(k,s[k])
    if(error)return notify(error)
    if(unit){s.recruit-=3;s.ration-=10}
    s[k]-=k==='fund'?s[k]:1;save();draw();refresh()
    notify(names[k]+'已送达战区')
   }
   $('attackNow').onclick=exit
  }else for(const c of Object.values(catalog))if(c.category===(i===6?4:i))$('lot-'+c.id).onclick=()=>selectTool(c.id)
  draw()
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
   focus=net.tiles.get(key(...lot(p)));mark();draw();return
  }
  move(p)
  const error=test(hover)
  if(error)return notify(error)
  const b=hover;recommended=null
  pay(town,bill(b));town.plots.push(b)
  if(tool!=='road'){tool=null;focus=b}
  hover=null;hint='';rebuild();mark()
  if(!net.links.has(b))notify('请铺设道路连接城门')
 }
 function guide(){
  const g=goals[town.stage]
  if(g&&town.plots.some(b=>b.id===g[0]&&a.reason.has(b))){
   const b=town.plots.find(b=>b.id===g[0]&&a.reason.has(b))
   cancel();focus=b;const p=point(b.x,b.z);reset(p.x,p.z,104,.4,.8);mark();draw()
   return notify(a.reason.get(b))
  }
  if(!g)return list(5)
  list(catalog[g[0]].category);selectTool(g[0])
  const avail=[]
  for(let z=0;z<=18;z++)for(let x=-4;x<=16;x++){
   const b={x,z,id:tool,rot:0,lv:1}
   let adj=false
   each(b,(i,j)=>{for(const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1]])if(net.roads.has(net.tiles.get(key(i+dx,j+dz))))adj=true})
   if(adj&&!test(b))avail.push({x,z})
  }
  const pick=avail.sort((a,b)=>Math.hypot(a.x-3,a.z-6)-Math.hypot(b.x-3,b.z-6))[0]
  if(!pick)return notify(afford(town,bill({id:tool,lv:1}))||'请先在空地延伸道路')
  const p=point(pick.x,pick.z)
  recommended=p;reset(p.x,p.z,122,.44,.84);move(p)
  notify('已选'+catalog[tool].name+'，左键在绿色位置建造')
 }
 function draw(){
  if(visiting)return
  if(!visible)return
  const s=town.stock,g=goals[town.stage],b=focus,c=catalog[tool||b?.id]
  const stat=(name,v)=>'<span>'+name+'<b>'+v+'</b></span>'
  $('sum').innerHTML=stat('资金',fmt(town.money))+stat('居民',fmt(town.pop))+['food','wood','stone','steel'].map(k=>stat(goods[k],fmt(s[k]))).join('')+stat('电力',a.used+'/'+a.energy)
  $('stage').textContent=g?'建设任务　'+(town.stage+1)+' / '+goals.length+'　　奖励 ₵ 500':'建设完成 · 自由发展'
  $('guideCity').textContent=(g?g[2]:'查看军团库存')+'　›'
  const problems=[...a.reason.keys()].filter(b=>b.id!=='road')
  const civic='<div>每 10 秒结算 <em>'+Math.ceil(10-elapsed)+'s</em>　净收入 <b>'+cash(last?.profit||0)+'</b></div><div>住房 '+a.housing+'　供水 '+a.water+'　用工 '+a.jobs+'/'+town.pop+'</div>'+
    (problems.length?'<button id="trouble">'+problems.length+' 处停工 · '+a.reason.get(problems[0])+' ›</button>':last&&!last.fed?'<em>粮食短缺，请采购或建设农田</em>':'')
  if(civic!==civicText){$('civic').innerHTML=civic;civicText=civic}
  $('recommended').hidden=!recommended
  if(recommended)$('recommended').textContent='按推荐位置建造 · ₵ '+fmt(catalog[tool].cost)
  if(problems.length)$('trouble').onclick=()=>{
   cancel();focus=problems[0];const p=point(focus.x,focus.z);reset(p.x,p.z,88,.35,.8);mark();draw()
  }
  $('townHeading').textContent=['城镇建设','农业生产','工业生产','军事设施','物资与政策','第一军团','生活用品'][tab]
  $('wellbeing').textContent='幸福度 '+a.life.mood+'%　税收 +'+a.life.bonus+'%　民生 ›'
  if($('goodsDetail'))$('goodsDetail').innerHTML='粮食 → 面粉 '+s.flour+' → 面包 '+s.bread+'<br>亚麻 '+s.flax+' → 布料 '+s.cloth+' → 成衣 '+s.clothes+'<br>每期需求　面包 '+a.life.demand.bread+' · 成衣 '+a.life.demand.clothes
  const rows=ks=>ks.map(k=>'<div>'+names[k]+'<b>'+s[k]+' / '+a.limits[k]+'</b></div>').join('')
  if(tab===4&&$('stocks')){
   $('stocks').innerHTML=rows(Object.keys(goods))
   $('budget').innerHTML='上一期　税收 '+(last?.tax||0)+'　贸易 '+(last?.trade||0)+'<br>维护 −'+(last?.maintenance||0)+'　居民口粮 −'+Math.ceil(town.pop/24)
   for(let j=0;j<3;j++)$('pol'+j).classList.toggle('active',town.policy===j)
   $('polDesc').textContent=['均衡发展 · 每期新增 6 人','民生优先 · 每期新增 9 人，税收 +30%','战时动员 · 军工平均产能 +50%，税收 −20%，每期新增 3 人'][town.policy]
  }
  if(tab===5&&$('reserves'))$('reserves').innerHTML=rows(['armor','jet','kit','fund','ration','recruit'])+'<div>在役部队<b>'+conflict().units+' / 20</b></div>'
  for(let j=0;j<7;j++)$('tab'+j).classList.toggle('active',j===tab)
  $('road').classList.toggle('active',tool==='road')
  for(const btn of document.querySelectorAll('.lotCard'))btn.classList.toggle('active',btn.id==='lot-'+tool)
  const desc=c?(b&&b.lv>1?'每级 ':'')+c.info+(c.make||c.cash?' / 期':'')+(c.jobs?' · 用工 '+c.jobs+' · 用电 '+c.power:''):''
  const needs=a.life.homes.get(b)
  const detail=needs?'<br>'+Object.entries(needs.needs).map(([k,v])=>'<span class="'+(v?'met':'unmet')+'">'+(v?'✓':'×')+k+'</span>').join(' '):''
  const label=tool?'<b>'+c.name+'　'+size({id:tool,rot}).join(' × ')+'</b><br>'+costText(bill({id:tool,lv:1}))+'<br>'+desc:
   b?'<b>'+title(b)+'</b>　'+(a.reason.get(b)||last?.notices.get(b)||'已接通')+'<br>'+desc+detail+(b.id!=='road'?(b.lv<3?'<br>升级 '+costText(bill(b)):'<br>最高等级'):''):
   tab===6?'沿公路连接集市和住宅。升到三级还需要面包和成衣。':tab<4?'选择建筑，再点路边空地。<br>点击已建地块可以升级或拆除。':''
  if(selection!==label){$('selectionInfo').innerHTML=label;selection=label}
  $('upgradeLot').hidden=!b||b.lv>=3||b.id==='road'
  $('sellLot').hidden=!b||!b.x&&!b.z
  $('cancelLot').hidden=!b&&!tool
  $('rotateLot').hidden=!tool||tool==='road'
  $('advice').textContent=hint||(needs&&b.lv<3?promote(b,a):'')||(tool&&hover&&disconnected?'未邻接道路，建成后需铺路才可运转':'')
  $('townTip').textContent=tool?hint||'左键建造　·　右键取消　·　绿色可建，建筑需紧邻道路':'滚轮缩放　·　WASD 移动　·　Q / E 旋转　·　空格拖动'
  $('toBattle').textContent=conflict().started?'返回战场 ›':'进入战区 ›'
 }
 function rotate(){
  if(!tool||tool==='road')return
  rot=(rot+1)%4;if(pointed)move(pointed);else draw()
 }
 $('sellLot').onclick=()=>{
  if(!focus||!focus.x&&!focus.z)return
  const refund=Math.floor(catalog[focus.id].cost*.5)
  if(!confirm('拆除'+title(focus)+'？返还 '+refund+' 资金。'))return
  town.money+=refund;town.plots.splice(town.plots.indexOf(focus),1);cancel();rebuild()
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
  const url=URL.createObjectURL(new Blob([JSON.stringify(town)],{type:'application/json'}))
  const link=document.createElement('a')
  link.href=url;link.download='曙光新城-'+town.turn+'.json';link.click()
  setTimeout(()=>URL.revokeObjectURL(url),3000)
 }
 $('importCity').onclick=()=>{
  if(conflict().started)return notify('请先在战区重开本局，再导入家园')
  $('importFile').click()
 }
 $('importFile').onchange=async e=>{
  const f=e.target.files[0];e.target.value=''
  if(!f)return
  let imported
  try{
   if(f.size>512000)throw Error()
   imported=readTown(await f.text())
  }catch{return notify('家园文件无效，当前记录已保留')}
  if(conflict().started||!confirm('读取 '+imported.pop+' 人的家园并替换当前存档？'))return
  town=imported;last=null;elapsed=0;failed=false;cancel();rebuild();list(0);center()
 }
 $('restartCity').onclick=()=>{
  if(conflict().started)return notify('请先在战区重开本局，再创建家园')
  if(!confirm('清除已有家园存档，恢复初始小镇？'))return
  town=startTown();last=null;elapsed=0;failed=false;cancel();rebuild();list(0);center()
 }
 $('guideCity').onclick=guide
 $('recommended').onclick=()=>{if(recommended)place(recommended,false)}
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
 const stops=views.map(([id,name,desc,x,z,s,az,tilt],i)=>{
  const button=document.createElement('button')
  button.id='stop'+i
  button.innerHTML='<img src="'+images[id]+'" alt=""><span>'+name+'<small>'+desc+'</small></span>'
  button.onclick=()=>{
   stops.forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
   const p=point(x,z);reset(p.x,p.z,s,az,tilt)
  }
  $('stops').append(button)
  return button
 })
 $('yard').onclick=()=>{
  cancel()
  const sample=readTown(JSON.stringify(example)),roads=network(sample)
  visiting=true;visitTime=7
  panel.classList.add('visiting')
  art.rebuild(sample,roads,inspect(sample,roads))
  stops[0].click();art.animate(visitTime,.7)
 }
 $('leaveYard').onclick=cancel
 $('aerial').onclick=()=>{cancel();const p=point(6,9);reset(p.x,p.z,371,0,1.04)}
 $('cityCenter').onclick=()=>{cancel();center()}
 $('toBattle').onclick=exit
 $('road').onclick=()=>{list(0);selectTool('road')}
 $('wellbeing').onclick=()=>list(6)
 for(let i=0;i<7;i++)$('tab'+i).onclick=()=>list(i)
 $('tempo').onclick=()=>{speed=speed===1?3:1;$('tempo').textContent='▷ '+speed+'×'}
 $('freeze').onclick=()=>{
  stopped=!stopped;$('freeze').textContent=stopped?'继续':'暂停'
 }
 $('townSwitch').onclick=()=>{if(conflict().paused)return notify('请先继续作战再进入家园，家园内也可暂停');enter()}
 rebuild(false);list(0)
 window.addEventListener('pagehide',()=>save())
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
   progress(town,a);save()
  }
  if(visible||conflict().started){art.animate(seconds,elapsed/10);refresh()}
 }
 return {enter,exit,tick,draw,place,move,rotate,cancel,
  get active(){return visible},get paused(){return (stopped||visiting)&&visible},
  get shield(){return Math.min(600,a.count('gun')*100)},
  blocked(x,z){const b=net.tiles.get(key(...lot({x,z})));return !!b&&b.id!=='road'}}
}
