import {stations,readServices,cities,operations,pumpPlan,keyOf} from './utilities.mjs'
import {readLedger,seasonLength} from './exchange.mjs'
import {skills,training,crops,parts,professions,teach,phaseOf,fieldStep} from './economy.mjs'
import {armoredGoods,unitRecipe,productionOrder,industryRank,models} from './armor.mjs'
// Coordinates are in 16 m lots relative to the southern gate.
export const origin=[-3792,1152],pitch=16
export const goods={crude:'原油',fuel:'燃油',food:'粮食',wood:'木材',stone:'石料',ore:'铁矿',steel:'钢铁',ration:'军粮',flour:'面粉',bread:'面包',flax:'亚麻',cloth:'布料',clothes:'成衣',...parts,...armoredGoods}
export const groups=['城镇','农业','工业','军备']
export const catalog={}
function add(id,name,cost,w,d,jobs,power,info,recipe={}){
 const category=Object.hasOwn(armoredGoods,id)?6:Math.floor(Object.keys(catalog).length/6)
 catalog[id]={id,name,cost,w,d,jobs,power,info,category,...recipe}
}
add('home','花园洋房',480,1,1,0,1,'提供 40 个居住名额')
add('flat','石街公寓',1600,1,1,0,3,'提供 120 个居住名额')
add('market','集市',950,1,1,6,2,'开放商会，保留 3 期口粮后出售 4 粮食，获得 90 资金',{use:{food:4},cash:90})
add('water','供水站',900,1,1,4,1,'供水覆盖 320 人')
add('power','热电厂',1400,2,1,6,0,'提供 40 电力')
add('hall','市政厅',2100,2,1,10,3,'每级税收提高 20%，最多 60%')
add('wheat','小麦农场',680,2,2,7,1,'收获 18 粮食',{make:{food:18}})
add('corn','玉米农场',930,2,2,9,2,'收获 24 粮食',{make:{food:24}})
add('veg','蔬菜园',450,1,1,4,1,'收获 8 粮食',{make:{food:8}})
add('cow','牧牛场',1250,2,2,8,2,'消耗 6 粮食，制成 5 军粮',{use:{food:6},make:{ration:5}})
add('hen','养鸡场',760,1,1,5,1,'消耗 3 粮食，制成 2 军粮',{use:{food:3},make:{ration:2}})
add('silo','粮仓',740,1,1,2,0,'粮食和军粮容量各增加 500')
add('wood','伐木场',620,1,1,6,1,'产出 10 木材',{make:{wood:10}})
add('quarry','采石场',780,1,1,7,2,'产出 8 石料',{make:{stone:8}})
add('mine','铁矿井',1050,1,1,10,3,'产出 8 铁矿',{make:{ore:8}})
add('mill','炼钢厂',1700,2,1,12,5,'消耗 6 铁矿，产出 4 钢铁',{use:{ore:6},make:{steel:4}})
add('food','食品厂',1100,1,1,6,2,'消耗 8 粮食，制成 6 军粮',{use:{food:8},make:{ration:6}})
add('depot','物流仓库',800,1,1,3,1,'木材、石料、铁矿、煤炭和钢铁容量各增加 400')
add('camp','兵营',1100,1,1,8,2,'消耗 3 军粮，训练 3 名预备兵',{use:{ration:3},make:{recruit:3}})
add('tank','战车总装厂',2200,3,2,14,4,'按装甲订单消耗整套零件，组装 1 辆坦克',{use:models.armor.use,make:{armor:1}})
add('army','军需库',1200,1,1,6,1,'消耗 6 军粮，运往前线换取 80 战备金',{use:{ration:6},make:{fund:80}})
add('repair','维修站',1500,1,1,8,2,'消耗 2 钢铁，制成 1 个维修包',{use:{steel:2},make:{kit:1}})
add('gun','城防炮塔',1500,1,1,5,2,'主城每级额外获得 100 耐久，上限 600')
add('air','军用机场',3200,3,2,20,6,'机体 1、发动机 2、仪表组 1、军粮 4，组装 1 架隼影',{use:{frame:1,engine:2,dial:1,ration:4},make:{jet:1}})
add('wind','风车磨坊',720,1,1,4,0,'消耗 8 粮食，磨成 6 面粉',{use:{food:8},make:{flour:6}})
add('bakery','面包房',810,1,1,5,1,'消耗 4 面粉，烤出 8 面包',{use:{flour:4},make:{bread:8}})
add('flax','亚麻田',600,2,2,7,1,'收获 10 亚麻',{make:{flax:10}})
add('loom','织布坊',980,1,1,5,2,'消耗 6 亚麻，织出 6 布料',{use:{flax:6},make:{cloth:6}})
add('tailor','裁缝铺',1150,1,1,5,1,'消耗 5 布料，缝制 5 成衣',{use:{cloth:5},make:{clothes:5}})
add('garden','喷泉广场',920,1,1,2,1,'每级为附近住宅提供休闲服务，提升幸福度')
add('school','机械技校',1350,1,1,5,2,'每 2 期用 2 面包培训 4 名技工，上限 24 人')
add('college','工科大学',2600,2,1,8,3,'每 3 期用 3 面包将 2 名空闲技工培养成工程师，上限 12 人')
add('frame','机体工坊',1550,1,1,7,2,'木材 4、钢铁 3、布料 2 → 机体 1',{use:{wood:4,steel:3,cloth:2},make:{frame:1}})
add('engine','发动机厂',1960,1,1,9,4,'钢铁 2 → 发动机 1',{use:{steel:2},make:{engine:1}})
add('dial','精密仪表厂',1800,1,1,8,3,'钢铁 1、布料 1 → 仪表组 1',{use:{steel:1,cloth:1},make:{dial:1}})
add('coal','煤矿场',980,1,1,7,1,'采出 6 煤炭',{make:{coal:6}})
add('plate','装甲轧制厂',1560,1,1,8,3,'钢铁 4、煤炭 2 → 装甲板 2',{use:{steel:4,coal:2},make:{plate:2}})
add('track','履带厂',1320,1,1,6,2,'钢铁 2、铁矿 2 → 履带 2',{use:{steel:2,ore:2},make:{track:2}})
add('turret','炮塔车间',1820,1,1,8,3,'钢铁 2、煤炭 1、木材 1 → 炮塔 1',{use:{steel:2,coal:1,wood:1},make:{turret:1}})
for(const [id,[name,cost,jobs,power,info,recipe]] of Object.entries(stations)){
 add(id,name,cost,1,1,jobs,power,info,recipe)
 catalog[id].category=10
}
catalog.road={id:'road',name:'道路',cost:40,w:1,d:1,jobs:0,power:0,info:'连接到北侧城门，沿路建筑才能运转'}
export const key=(x,z)=>x+','+z
export const inside=(x,z)=>Number.isInteger(x)&&Number.isInteger(z)&&x>=-4&&x<=16&&z>=0&&z<=18
export const point=(x,z)=>({x:origin[0]+pitch*x,z:origin[1]+pitch*z})
export const lot=p=>[Math.round((p.x-origin[0])/pitch),Math.round((p.z-origin[1])/pitch)]
export function size(b){
 const {w,d}=b.id==='tank'&&b.compact?{w:2,d:1}:catalog[b.id]
 return b.rot%2?[d,w]:[w,d]
}
// Keep every old cell, preserve orientation and try both sides of the lot.
export function expansion(b,net,blocked){
 if(b.id!=='tank'||!b.compact)return null
 for(const dx of [0,-1])for(const dz of [0,-1]){
  const candidate={...b,x:b.x+dx,z:b.z+dz}
  delete candidate.compact
  let free=true
  each(candidate,(x,z)=>{
   const tenant=net.tiles.get(key(x,z))
   if(!inside(x,z)||tenant&&tenant!==b||blocked(point(x,z)))free=false
  })
  if(free)return candidate
 }
 return null
}
export function each(b,cb){
 const [w,d]=size(b)
 for(let x=b.x;x<b.x+w;x++)for(let z=b.z;z<b.z+d;z++)cb(x,z)
}
export function startTown(){
 const plots=[]
 const put=(id,x,z,rot=0)=>plots.push({id,x,z,rot,lv:1})
 for(let z=0;z<=10;z++)put('road',0,z)
 for(let x=-2;x<=11;x++){
  if(x!==0)put('road',x,4)
  if(x>0)put('road',x,9)
 }
 for(let z=5;z<9;z++)put('road',5,z)
 put('depot',1,1,3);put('power',-2,2,1);put('water',1,3)
 put('home',2,3);put('home',3,3);put('home',4,5,2);put('home',1,5,2)
 put('market',4,3);put('hall',5,3);put('veg',1,6,3);put('silo',6,5,3)
 put('wheat',7,2,2);put('corn',9,2,2);put('wheat',7,5);put('cow',9,5)
 put('wood',-1,5,1);put('quarry',-1,6,1);put('home',1,8);put('home',2,8)
 plots.filter(b=>crops[b.id]).forEach((b,i)=>b.phase=[0,3,1,2][i])
 put('hen',6,7,3);put('garden',3,5,2);put('wind',6,8);put('bakery',3,8)
 return {version:2,plots,money:50000,pop:100,stock:{crude:0,fuel:0,food:180,wood:100,stone:80,ore:0,steel:0,ration:30,recruit:0,armor:0,jet:0,fund:0,kit:0,flour:0,bread:0,flax:0,cloth:0,clothes:0,frame:0,engine:0,dial:0,compost:0,coal:0,plate:0,track:0,turret:0,heavy:0},order:'armor',priority:'land',staff:{tech:0,eng:0},turn:0,policy:0,stage:0}
}
export function readTown(raw){
 const t=JSON.parse(raw)
 if(t?.stock)for(const k of ['crude','fuel','bread','flour','flax','cloth','clothes',...Object.keys(parts),...Object.keys(armoredGoods),'heavy'])t.stock[k]??=0
 const valid=n=>Number.isSafeInteger(n)&&n>=0
 if(![1,2].includes(t?.version)||!Array.isArray(t.plots)||![t.money,t.pop,t.turn,t.stage,...Object.keys(startTown().stock).map(k=>t.stock[k])].every(valid)||![0,1,2].includes(t.policy))throw Error('家园记录异常')
 t.order??='armor'
 t.priority??=t.plots.some(b=>b.id==='air')?'air':'land'
 if(!['armor','heavy'].includes(t.order)||!['air','land'].includes(t.priority))throw Error('军工订单异常')
 const staff=t.staff??{tech:0,eng:0}
 if(!valid(staff.tech)||!valid(staff.eng)||staff.tech+staff.eng>t.pop)throw Error('人员记录异常')
 const used=new Set()
 for(const b of t.plots){
  if(!inside(b.x,b.z)||typeof b.id!=='string'||!Object.hasOwn(catalog,b.id)||![0,1,2,3].includes(b.rot)||![1,2,3].includes(b.lv))throw Error('建筑记录异常')
  // Existing saves keep their occupied cells until the player expands the site.
  if(t.version===1&&b.id==='tank')b.compact=true
  if(b.compact!==undefined&&(b.compact!==true||b.id!=='tank'))throw Error('旧厂区记录异常')
  const phases=training[b.id]?.turns||(crops[b.id]?4:0)
  if(b.phase!==undefined&&(!valid(b.phase)||b.phase>=phases))throw Error('进度异常')
  if(b.pending!==undefined&&(!crops[b.id]||b.phase!==3||!valid(b.pending)||!b.pending||b.pending>=crops[b.id]*5*b.lv))throw Error('待入库作物异常')
  if(b.paused!==undefined&&(b.id==='road'||typeof b.paused!=='boolean'))throw Error('停工记录异常')
  if(b.fertilize!==undefined&&(!crops[b.id]||typeof b.fertilize!=='boolean'))throw Error('施肥记录异常')
  each(b,(x,z)=>{if(!inside(x,z)||used.has(key(x,z)))throw Error('地块记录异常');used.add(key(x,z))})
 }
 if(t.homeRally!==undefined&&typeof t.homeRally!=='boolean')throw Error('集结点异常')
 if(t.pop>50000||t.money>1e13||t.stage>goals.length||t.plots.some(b=>b.id==='road'&&(b.lv!==1||b.rot!==0)))throw Error('存档格式错误')
 if(!t.plots.some(b=>!b.x&&!b.z&&b.id==='road'))throw Error('缺少城门')
 return {version:2,...readServices(t),plots:t.plots.map(({id,x,z,rot,lv,phase,pending,paused,fertilize,compact,fuel,load})=>({
   ...(fuel!==undefined?{fuel}:{}),...(load?{load:{x:load.x,z:load.z,qty:load.qty,distance:load.distance}}:{}),
   id,x,z,rot,lv,...(compact?{compact:true}:{}),...(phase!==undefined?{phase}:{}),...(pending?{pending}:{}),...(paused?{paused}:{}),...(fertilize===false?{fertilize}:{})
  })),money:t.money,pop:t.pop,...readLedger(t.ledger,t.turn),...(t.homeRally?{homeRally:true}:{}),
  stock:Object.fromEntries(Object.keys(startTown().stock).map(k=>[k,t.stock[k]])),order:t.order,priority:t.priority,staff:{tech:staff.tech,eng:staff.eng},turn:t.turn,policy:t.policy,stage:t.stage}
}
const dirs=[[0,-1],[1,0],[0,1],[-1,0]]
export function network(t){
 const tiles=new Map(),roads=new Map(),links=new Map()
 for(const b of t.plots)each(b,(x,z)=>tiles.set(key(x,z),b))
 const root=tiles.get('0,0')
 roads.set(root,null)
 for(const b of roads.keys()){
  links.set(b,b)
  for(const [dx,dz] of dirs){
   const n=tiles.get(key(b.x+dx,b.z+dz))
   if(n?.id==='road'&&!roads.has(n))roads.set(n,b)
   if(n&&!links.has(n))links.set(n,b)
  }
 }
 return {tiles,roads,links}
}
// Search all rotations for a free, connected plot. Prefer a loading door
// facing a road. The camera and confirmation button use the same rotation.
export function siteFor(id,net,obstruct){
 let best=null,score=Infinity
 const paths=[[0,1],[1,0],[0,-1],[-1,0]]
 for(let z=0;z<=18;z++)for(let x=-4;x<=16;x++){
  if(net.tiles.has(key(x,z)))continue
  for(let rot=0;rot<4;rot++){
   const candidate={id,x,z,rot,lv:1}
   let free=true,side=false,front=0
   each(candidate,(i,j)=>{
    if(!free||!inside(i,j)||net.tiles.has(key(i,j))){free=false;return}
    for(const [k,[dx,dz]] of paths.entries()){
     if(!net.roads.has(net.tiles.get(key(i+dx,j+dz))))continue
     side=true
     if(k===rot)front++
    }
   })
   if(!free||!side)continue
   const value=Math.hypot(x-3,z-6)+(front?0:22)-front*.35
   if(value>=score)continue
   each(candidate,(i,j)=>{if(obstruct(point(i,j)))free=false})
   if(free){best=candidate;score=value}
  }
 }
 return best
}
export function bill(b){
 const c=catalog[b.id]
 if(b.id==='road')return {money:c.cost}
 const factor=b.lv
 return {money:c.cost*factor,wood:Math.ceil(c.cost/140)*factor,stone:Math.floor(c.cost/150)*factor}
}
export function afford(t,cost){
 for(const [k,v] of Object.entries(cost))if((k==='money'?t.money:t.stock[k])<v)return k==='money'?'资金不足，还差 '+(v-t.money):goods[k]+'还差 '+(v-t.stock[k])+'，可在物资栏采购'
 return ''
}
export function pay(t,cost){
 for(const [k,v] of Object.entries(cost))if(k==='money')t.money-=v;else t.stock[k]-=v
}
export function inspect(t,net){
 const active=new Map(),reason=new Map(),taken={tech:0,eng:0},irrigated=new Set()
 let jobs=0,energy=12,used=0,water=100,housing=100
 let pumps
 const priority=['power','turbine','water','home','flat','pump','filter','freight','well','refinery','fire','clinic','police','wheat','corn','veg','wood','quarry','silo','depot','hall']
 const rank=b=>priority.includes(b.id)?priority.indexOf(b.id):99+industryRank(b,t)
 for(const b of [...t.plots].sort((a,b)=>rank(a)-rank(b))){
  const c=catalog[b.id]
  if(b.paused){reason.set(b,'已手动停工');continue}
  if(!net.links.has(b)){reason.set(b,'尚未连接城门道路');continue}
  if(t.incident?.kind==='fire'&&keyOf(t.incident)===keyOf(b)){reason.set(b,'火灾停产');continue}
  if(b.id==='turbine'&&(b.fuel||0)<2*b.lv){reason.set(b,'等待油运中心送油');continue}
  const j=c.jobs*b.lv,e=c.power*b.lv
  if(jobs+j>t.pop){reason.set(b,'缺少工人，建设住宅并供水');continue}
  if(used+e>energy){reason.set(b,'电力不足，增建热电厂');continue}
  if(b.id==='filter'){
   pumps??=pumpPlan(t,net,reason)
   const available=pumps.filter(p=>p.roads.has(net.links.get(b)))
   if(available.reduce((n,p)=>n+p.left,0)<b.lv){reason.set(b,'8 格路程内原水不足');continue}
   let need=b.lv
   for(const p of available){const use=Math.min(need,p.left);need-=use;p.left-=use}
   water+=480*b.lv
  }
  if(b.id==='turbine')energy+=80*b.lv
  const roles=Object.entries(skills[b.id]||{})
  const gap=roles.find(([k,n])=>taken[k]+n*b.lv>t.staff[k])
  if(gap){
   const [k,n]=gap
   const school=k==='tech'?'school':'college'
   const advice=t.plots.some(p=>p.id===school)?'查看'+catalog[school].name+'培训':'请建'+catalog[school].name
   reason.set(b,'缺 '+(taken[k]+n*b.lv-t.staff[k])+' 名'+professions[k]+'，'+advice)
   continue
  }
  for(const [k,n] of roles)taken[k]+=n*b.lv
  jobs+=j;used+=e
  active.set(b.id,(active.get(b.id)||0)+b.lv)
  if(b.id==='power')energy+=40*b.lv
  if(b.id==='water')water+=320*b.lv
  if(b.id==='home'||b.id==='flat')housing+=(b.id==='home'?40:120)*b.lv
 }
 const count=id=>active.get(id)||0
 const foodCap=300+count('silo')*500,cap=200+count('depot')*400
 let spare=water-t.pop
 for(const b of t.plots)if(crops[b.id]&&!reason.has(b)&&spare>=12*b.lv){
  irrigated.add(b);spare-=12*b.lv
 }
 const limits={crude:cap,fuel:cap,coal:cap,plate:16,track:10,turret:8,heavy:6,frame:12,engine:24,dial:12,compost:50,flour:foodCap,bread:foodCap,flax:cap,cloth:cap,clothes:cap,food:foodCap,ration:foodCap,wood:cap,stone:cap,ore:cap,steel:cap,armor:10,jet:6,recruit:100,fund:2000,kit:8}
 const life=neighbourhood(t,net,reason,water)
 const report={jobs,used,energy,water,housing,reason,count,limits,life,taken,irrigated}
 report.city=cities(t,net,report)
 return report
}
// Multi-source walking distance on the connected road network.
function influence(t,net,reason,id){
 const remaining=new Map(),q=[]
 for(const b of t.plots){
  if(b.id!==id||reason.has(b))continue
  const r=net.links.get(b)
  const range=(id==='garden'?4:6)+2*(b.lv-1)
  remaining.set(r,Math.max(remaining.get(r)||0,range));q.push(r)
 }
 for(const r of q){
  const left=remaining.get(r)-1
  if(left<0)continue
  for(const [dx,dz] of dirs){
   const p=net.tiles.get(key(r.x+dx,r.z+dz))
   if(net.roads.has(p)&&(remaining.get(p)??-1)<left){remaining.set(p,left);q.push(p)}
  }
 }
 return remaining
}
export function neighbourhood(t,net,reason,water){
 const shops=influence(t,net,reason,'market'),parks=influence(t,net,reason,'garden')
 const homes=new Map(),demand={bread:Math.ceil(t.pop/55),clothes:Math.ceil(t.pop/88)}
 const supplied={bread:t.stock.bread>=demand.bread,clothes:t.stock.clothes>=demand.clothes}
 const fed=t.stock.food>=Math.ceil(t.pop/24),watered=water>=t.pop
 let total=0,served=0
 for(const b of t.plots){
  if(!['home','flat'].includes(b.id))continue
  const road=net.links.get(b),market=shops.has(road),garden=parks.has(road)
  const needs={供水:watered,口粮:fed,集市:market,广场:garden,面包:market&&supplied.bread,成衣:market&&supplied.clothes}
  const score=reason.has(b)?0:Math.round(Object.values(needs).filter(Boolean).length*100/6)
  if(market&&!reason.has(b))served++
  total+=score
  homes.set(b,{needs,score})
 }
 const mood=Math.round(total/Math.max(1,homes.size))
 return {homes,mood,served,demand,supplied,bonus:Math.floor(mood/10)*2}
}
export function promote(b,a){
 if(!a.life.homes.has(b))return ''
 if(a.reason.has(b))return a.reason.get(b)
 const needs=a.life.homes.get(b).needs
 const required=b.lv===1?['供水','口粮','集市']:['供水','口粮','集市','面包','成衣']
 const missing=required.filter(k=>!needs[k])
 return missing.length?'住宅升级还需要'+missing.join('、'):''
}
export function cycle(t,net){
 const a=inspect(t,net),s=t.stock
 let demand=Math.ceil(t.pop/24),fed=s.food>=demand
 s.food=Math.max(0,s.food-demand)
 if(a.life.served)for(const [k,v] of Object.entries(a.life.demand)){
  if(a.life.supplied[k])s[k]-=v
 }
 const cap=Math.min(a.water,a.housing)
 const growth=!fed?-6:t.pop>cap?-4:t.incident?.kind==='clinic'?-2:t.policy===1?9:t.policy===2?3:6
 t.pop=Math.max(60,growth>0?Math.min(cap,t.pop+growth):t.pop+growth)
 t.staff.eng=Math.min(t.staff.eng,t.pop)
 t.staff.tech=Math.min(t.staff.tech,t.pop-t.staff.eng)
 const tax=Math.round(t.pop*.6*(t.incident?.kind==='police'?.7:1)*(1+a.life.bonus/100)*(1+.2*Math.min(3,a.count('hall')))*[1,1.3,.8][t.policy]*(fed?1:.5))
 let trade=0,maintenance=0
 const notices=new Map(),shipments=new Set()
 // Schools and assembly run after the suppliers regardless of placement order.
 const order=b=>b.id==='well'?1:b.id==='refinery'?2:productionOrder(b,t)
 for(const b of [...t.plots].sort((u,v)=>order(u)-order(v))){
  const c=unitRecipe(b,t,catalog)
  if(a.reason.has(b)||b.id==='road')continue
  maintenance+=Math.ceil(c.cost/330)*b.lv
  if(crops[b.id]){
   b.phase??=phaseOf(b)
   const product=Object.keys(c.make)[0],before=s[product]
   fieldStep(b,t,a,notices)
   if(s[product]>before)shipments.add(b)
   continue
  }
  if(training[b.id]){teach(b,t,a,notices);continue}
  const n=b.lv*(t.policy===2&&c.category===3&&t.turn%2===1?2:1)
  for(let i=0;i<n;i++){
   const missing=Object.keys(c.use||{}).find(k=>s[k]<c.use[k])
   if(missing){notices.set(b,'缺少'+goods[missing]);break}
   if(c.make&&Object.keys(c.make).some(k=>s[k]+c.make[k]>a.limits[k])){notices.set(b,'仓储已满，暂停生产');break}
   if(b.id==='market'&&s.food-c.use.food<3*Math.ceil(t.pop/24)){
    notices.set(b,'保留 3 期居民口粮，暂停售粮');break
   }
   // Keep one shipment ready, but let the camp recruit its first crew.
   const reserved=s.jet||s.armor||s.heavy?10:0
   if((b.id==='army'||b.id==='air'||b.id==='camp'&&s.recruit>=3)&&s.ration-c.use.ration<reserved){
    notices.set(b,'军粮预留给增援');break
   }
   // A jet needs a pair. With one engine per cycle, sorting alone lets
   // the smaller order consume every single engine before a pair can form.
   if(b.id==='tank'&&t.priority==='air'&&a.count('air')&&s.jet<a.limits.jet&&
      s.engine<catalog.air.use.engine&&s.ration>=reserved+catalog.air.use.ration&&Object.entries(catalog.air.use).every(([k,q])=>k==='engine'||s[k]>=q)){
    notices.set(b,'发动机预留给航空');break
   }
   pay(t,c.use||{})
   if(b.id==='cow'||b.id==='hen')s.compost=Math.min(a.limits.compost,s.compost+(b.id==='cow'?2:1))
   for(const [k,v] of Object.entries(c.make||{}))s[k]+=v
   if(c.make||c.cash)shipments.add(b)
   trade+=c.cash||0
  }
 }
 operations(t,a)
 const profit=tax+trade-maintenance
 t.money=Math.max(0,t.money+profit);t.turn++
 if(t.ledger&&t.turn%seasonLength===0)t.ledger.done.fill(0)
 return {profit,tax,trade,maintenance,fed,notices,shipments}
}
export const goals=[
 ['home',7,'增建一栋花园洋房'],['veg',2,'开辟第二座菜园'],['mine',1,'开发铁矿'],['mill',1,'冶炼钢铁'],['food',1,'加工军粮'],['camp',1,'训练预备兵'],['tank',1,'建装甲生产线，造首辆坦克'],['army',1,'建立前线补给']
]
export function progress(t,a){
 while(t.stage<goals.length){
  const [id,n]=goals[t.stage]
  if(id==='tank'?!(t.stock.armor||t.stock.heavy):t.plots.filter(b=>b.id===id&&!a.reason.has(b)).length<n)break
  t.money+=500;t.stage++
 }
}
