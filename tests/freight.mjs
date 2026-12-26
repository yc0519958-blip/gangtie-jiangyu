import assert from 'node:assert/strict'
import * as T from 'three'
import {catalog,network,cycle,startTown,inspect} from '../src/town.mjs'
import {fleet,itinerary,lane} from '../src/freight.mjs'
import {traffic} from '../src/traffic.mjs'
import {carriage} from '../src/carriage.mjs'

const mock=()=>({obj:new T.Group(),body:{}})
for(const id of Object.keys(catalog))if(id!=='road')assert(fleet[id],id)
for(const [id,spec] of Object.entries(fleet)){
 for(const site of spec.sites)assert(catalog[site],site)
 const car=carriage(id,mock)
 const bounds=new T.Box3().setFromObject(car.obj)
 assert(bounds.max.x<1.4&&bounds.min.x> -1.4&&bounds.min.y>=0&&bounds.max.y<4.5,id)
 car.update(2,.3,false,.8)
 assert(!car.cargo.visible)
 if(spec.body==='tipper')assert(car.bed.rotation.x<0)
}

const t=startTown(),net=network(t),a=inspect(t,net)
const site=id=>t.plots.find(p=>p.id===id)
const route=id=>itinerary(site(id),t,net,a.reason)
assert.equal(route('wind').dest.id,'bakery')
assert.equal(route('home').source.id,'market')
assert.equal(route('wood').dest.id,'depot')
for(const b of t.plots){
 const job=itinerary(b,t,net,a.reason)
 if(!job)continue
 const road=lane(job.path)
 assert(road.length>0&&road.unload>0)
 const p=road.sample(road.length-.001),q=road.sample(0)
 assert(Math.hypot(p.x-q.x,p.z-q.z)<.002)
 for(let i=0;i<road.length;i+=.21){
  const v=road.sample(i)
  assert(Number.isFinite(v.x+v.z))
 }
}
site('wood').paused=true
t.stock.stone=a.limits.stone
site('veg').phase=0
const {shipments}=cycle(t,net)
assert(!shipments.has(site('wood'))&&!shipments.has(site('quarry'))&&!shipments.has(site('veg')))
assert(shipments.has(site('wind')))
site('veg').phase=3
assert(cycle(t,net).shipments.has(site('veg')))

const town=startTown()
const road=z=>({id:'road',x:0,z,lv:1,rot:0})
const mine={id:'mine',x:1,z:1,rot:3,lv:1},mill={id:'mill',x:1,z:4,rot:3,lv:1}
town.plots=[...Array.from({length:6},(_,i)=>road(i)),mine,mill]
const graph=network(town),state=inspect(town,graph)
assert.equal(itinerary(mine,town,graph,state.reason).dest,mill)
const city=new T.Group(),layer=traffic(city,mock)
layer.rebuild(town,graph,state)
const before=JSON.stringify(town)
layer.produced([mine])
const phases=new Set()
for(let i=0;i<=420;i++){
 layer.animate(i*.1,[],true)
 phases.add(layer.info(mine).split('<')[0].split(' · ')[1])
}
assert.deepEqual([...phases],['等待发车','装载中','在途','卸货中','返程','待命'])
assert.equal(layer.locate(mine),undefined)
assert.equal(JSON.stringify(town),before)
layer.produced([mine]);layer.animate(43,[],true)
assert(layer.locate(mine))
town.plots=town.plots.filter(b=>b.z!==1||b.id!=='road')
const isolated=network(town)
layer.rebuild(town,isolated,inspect(town,isolated))
assert(!layer.locate(mine))
assert.equal(layer.info(mine),'')
console.log('Fleet coverage, lanes, harvest, stock limits, service, unload, return and road removal passed')
