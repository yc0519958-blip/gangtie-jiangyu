import assert from 'node:assert/strict'
import fs from 'node:fs'
import {readTown,catalog,cycle,inspect,network} from '../src/town.mjs'
import {models,rawCost,armorTask} from '../src/armor.mjs'

const example=name=>readTown(fs.readFileSync(new URL('../docs/'+name+'.json',import.meta.url),'utf8'))
assert.deepEqual(rawCost(models.armor,catalog),{steel:10,ore:2,coal:3,wood:1})
assert.deepEqual(rawCost(models.heavy,catalog),{steel:18,ore:2,coal:6,wood:2})
const legacy=example('Academy')
assert.equal(legacy.priority,'air')
assert.equal(legacy.stock.heavy,0)
assert.equal(legacy.stock.armor,10)
for(const order of ['armor','heavy']){
 const t=example('Arsenal'),net=network(t)
 t.order=order
 assert.equal(armorTask(t,inspect(t,net),catalog).target.id,'school')
 for(let i=0;i<8;i++)cycle(t,net)
 assert.equal(t.stock[order],0)
 for(let i=0;i<7;i++)cycle(t,net)
 assert.ok(t.stock[order]>0)
 assert.ok(armorTask(t,inspect(t,net),catalog).dispatch)
 assert.equal(readTown(JSON.stringify(t)).order,order)
 const tank=t.plots.find(b=>b.id==='tank')
 for(const b of t.plots)if(['engine','track','plate','turret'].includes(b.id))b.paused=true
 const needs=models[order].use
 Object.assign(t.stock,needs,{turret:needs.turret-1,[order]:0})
 assert.equal(cycle(t,net).notices.get(tank),'缺少炮塔')
 assert.equal(t.stock[order],0)
 assert.equal(t.stock.engine,needs.engine)
 t.stock.turret++
 cycle(t,net)
 assert.equal(t.stock[order],1)
 for(const id in needs)assert.equal(t.stock[id],0)
 Object.assign(t.stock,needs,{[order]:inspect(t,net).limits[order]})
 assert.match(cycle(t,net).notices.get(tank),/满/)
 for(const id in needs)assert.equal(t.stock[id],needs[id])
}
for(const priority of ['air','land']){
 const t=example('Academy')
 t.priority=priority
 t.staff={tech:22,eng:10}
 t.plots.find(b=>b.id==='engine').paused=true
 Object.assign(t.stock,models.armor.use,{armor:0,engine:2,frame:1,dial:1})
 cycle(t,network(t))
 assert.equal(t.stock.armor,Number(priority==='land'))
 assert.equal(t.stock.jet,Number(priority==='air'))
}
const shared=example('Academy')
shared.staff={tech:22,eng:10}
Object.assign(shared.stock,models.armor.use,{armor:0,engine:0,frame:1,dial:1})
const roads=network(shared)
cycle(shared,roads)
assert.equal(shared.stock.engine,1)
assert.equal(shared.stock.armor,0)
cycle(shared,roads)
assert.equal(shared.stock.jet,1)
console.log('Tank supply, staffing, atomic consumption, storage and air priority passed')
