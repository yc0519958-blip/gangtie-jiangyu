// City services share the same gate-connected roads as the simulation.
// A tanker owns its cargo from dispatch until it unloads, even if a road closes.
export const stations={
 pump:['取水泵站',1100,3,2,'每级给 8 格道路内的净水厂供应 2 份原水'],
 filter:['净水厂',1650,5,3,'每级需 1 份原水，供水增加 480'],
 well:['油井',1250,4,1,'采出 8 原油',{make:{crude:8}}],
 refinery:['炼油厂',2100,7,4,'6 原油 → 5 燃油',{use:{crude:6},make:{fuel:5}}],
 freight:['油运中心',1050,3,1,'每级每期派出 1 车，每车最多 12 燃油'],
 turbine:['燃油电站',2450,6,0,'每级每期消耗 2 本地燃油，发电 80'],
 fire:['消防局',1200,5,1,'扑灭工厂火灾，恢复生产'],
 clinic:['市立医院',1650,6,2,'处理疫情，恢复人口增长'],
 police:['警察局',1100,4,1,'处理盗窃，恢复税收']
}
export const services={fire:'火灾',clinic:'疫情',police:'盗窃'}
export const speeds={fire:5,clinic:4,police:6}
export const rate=3
export const keyOf=b=>b.x+','+b.z
export function tree(net,source,limit=Infinity){
 const root=net.links.get(source),roads=new Map()
 if(!root)return roads
 roads.set(root,{d:0,prev:null})
 for(const [road,{d}] of roads){
  if(d>=limit)continue
  for(const [x,z] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const b=net.tiles.get((road.x+x)+','+(road.z+z))
   if(net.roads.has(b)&&!roads.has(b))roads.set(b,{d:d+1,prev:road})
  }
 }
 return roads
}
function path(net,roads,end){
 const list=[]
 for(let r=net.links.get(end);r&&roads.has(r);r=roads.get(r).prev)list.unshift(r)
 return list
}
export function pumpPlan(t,net,reason){
 return t.plots.filter(b=>b.id==='pump'&&!reason.has(b)).map(b=>({left:b.lv*2,roads:tree(net,b,8)}))
}
export function cities(t,net,a){
 const open=id=>t.plots.filter(b=>b.id===id&&!a.reason.has(b))
 const coverage={},counts={},homes=[...a.life.homes.keys()]
 const event=t.incident,target=event&&net.tiles.get(keyOf(event))
 let response=null
 for(const id of Object.keys(services)){
  const zone=coverage[id]=new Set()
  for(const b of open(id)){
   const roads=tree(net,b,8+(b.lv-1)*4)
   for(const r of roads.keys())zone.add(r)
   if(event?.kind!==id)continue
   const route=path(net,roads,target)
   if(route.length&&(!response||route.length<response.route.length))response={route,id,speed:speeds[id]}
  }
  counts[id]=homes.filter(b=>zone.has(net.links.get(b))).length
 }
 const bonus=Math.floor(Object.values(counts).reduce((n,k)=>n+k,0)*3/Math.max(1,homes.length))
 a.life.bonus+=bonus
 const hubs=open('freight').map(b=>({b,roads:tree(net,b),slots:b.lv}))
 const deliveries=[]
 for(const b of t.plots.filter(b=>b.id==='turbine')){
  const load=b.load,connected=net.links.has(b)&&!b.paused
  let hub,route=[]
  if(connected)for(const h of hubs){
   if(load?keyOf(load)!==keyOf(h.b):!h.slots)continue
   const steps=path(net,h.roads,b)
   if(steps.length&&(!hub||steps.length<route.length)){hub=h;route=steps}
  }
  const qty=load?.qty||Math.min(12,18*b.lv-(b.fuel||0),t.stock.fuel)
  const needed=(b.fuel||0)<=10*b.lv
  if(!load&&needed&&hub)hub.slots--
  deliveries.push({b,route,hub:hub?.b,qty,needed,load})
 }
 return {coverage,counts,bonus,deliveries,response,target}
}
export function startIncident(t,kind){
 if(t.incident||!Object.hasOwn(services,kind))return false
 const ids=kind==='fire'?['refinery','mill','bakery','power']:kind==='clinic'?['flat','home']:['market','depot']
 const b=ids.map(id=>t.plots.find(b=>b.id===id&&!b.paused)).find(Boolean)
 if(!b)return false
 t.incident={kind,x:b.x,z:b.z,age:0,distance:0}
 return true
}
export function operations(t,a){
 const {deliveries,response}=a.city
 for(const {b,hub,route,load,needed} of deliveries){
  if(!a.reason.has(b))b.fuel-=2*b.lv
  if(!hub)continue
  if(load){
   load.distance+=rate
   if(load.distance>=route.length-1){
    b.fuel=(b.fuel||0)+load.qty
    delete b.load
   }
  }else if(needed){
   const qty=Math.min(12,18*b.lv-(b.fuel||0),t.stock.fuel)
   if(qty){t.stock.fuel-=qty;b.load={x:hub.x,z:hub.z,qty,distance:0}}
  }
 }
 const e=t.incident
 if(e){
  e.age++
  if(response)e.distance+=response.speed
  if((response&&e.distance>=response.route.length-1)||e.age>=6)delete t.incident
 }else if((t.turn+1)%16===0&&Object.keys(services).some(id=>a.count(id))){
  startIncident(t,Object.keys(services)[((t.turn+1)/16-1)%3])
 }
}
export function readServices(t){
 const ok=(v,max)=>Number.isSafeInteger(v)&&v>=0&&v<=max
 const at=p=>t.plots.find(b=>b.x===p.x&&b.z===p.z)
 for(const b of t.plots){
  if(b.fuel!==undefined&&(b.id!=='turbine'||!ok(b.fuel,18*b.lv)))throw Error('电站油量异常')
  if(b.load!==undefined){
   const v=b.load
   if(b.id!=='turbine'||!v||at(v)?.id!=='freight'||!ok(v.qty,12)||!v.qty||!ok(v.distance,399)||v.qty+(b.fuel||0)>18*b.lv)throw Error('在途燃油异常')
  }
 }
 if(t.incident===undefined)return {}
 const e=t.incident
 if(!e||!Object.hasOwn(services,e.kind)||typeof e.kind!=='string'||!at(e)||at(e).id==='road'||!ok(e.age,5)||!ok(e.distance,30))throw Error('事件记录异常')
 return {incident:{kind:e.kind,x:e.x,z:e.z,age:e.age,distance:e.distance}}
}
export function civicExample(t){
 t.pop=218
 Object.assign(t.stock,{crude:28,fuel:26,food:416,wood:150,stone:130})
 for(const [id,x,z,rot=0] of [
  ['pump',-2,5,2],['filter',-1,3],['fire',2,5,2],['clinic',4,6,1],['police',4,7,1],
  ['well',6,6,3],['refinery',4,8],['freight',2,10,2],['turbine',8,10,2]
 ])t.plots.push({id,x,z,rot,lv:1})
 t.plots.find(b=>b.id==='turbine').fuel=6
 startIncident(t,'fire')
 return t
}
