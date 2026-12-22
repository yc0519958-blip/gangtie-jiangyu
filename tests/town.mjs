import assert from 'node:assert/strict'
import {catalog,startTown,cycle,network,inspect,readTown,bill,pay,afford,point,lot} from '../src/town.mjs'

const t=startTown(),net=network(t)
assert.equal(Object.keys(catalog).length,40)
assert.deepEqual(lot(point(-4,18)),[-4,18])
assert.deepEqual(readTown(JSON.stringify(t)),t)
assert.equal(inspect(t,net).reason.size,0)
const cost=bill({id:'home',lv:1})
assert.equal(afford(t,cost),'')
pay(t,cost)
assert.equal(t.money,49520)
assert.equal(t.stock.wood,96)
assert.equal(t.stock.stone,77)
const before=t.stock.food
assert.ok(cycle(t,net).profit>0&&t.stock.food>before)
assert.equal(t.pop,106)
const noRoad=startTown()
noRoad.plots=noRoad.plots.filter(b=>b.x!==0||b.z!==1)
const disconnected=inspect(noRoad,network(noRoad))
assert.equal(disconnected.count('wheat'),0)
assert.equal(disconnected.count('power'),0)
assert.equal(disconnected.housing,100)
const chain=startTown()
const add=(id,x,z,rot=0)=>chain.plots.push({id,x,z,rot,lv:1})
add('mine',2,5);add('mill',2,6,0);add('tank',7,8);add('camp',4,8)
let grid=network(chain)
assert.equal(inspect(chain,grid).count('mill'),0)
add('road',2,7);add('road',2,8) // Temporarily overlap starter home
assert.throws(()=>readTown(JSON.stringify(chain)))
chain.plots.pop()
add('road',3,7);add('road',4,7)
grid=network(chain)
chain.pop=180
assert.equal(inspect(chain,grid).count('mill'),1)
assert.equal(chain.stock.armor,0)
cycle(chain,grid);cycle(chain,grid)
assert.equal(chain.stock.armor,0,'steel alone cannot produce a tank')
assert.equal(chain.stock.steel,8)
assert.equal(chain.stock.recruit,6)
assert.deepEqual(readTown(JSON.stringify(chain)),chain)
const invalid=startTown()
invalid.plots[0].rot=1
assert.throws(()=>readTown(JSON.stringify(invalid)))
const poor=startTown()
poor.money=0
assert.ok(afford(poor,cost))
const hungry=startTown()
hungry.stock.food=0
assert.equal(cycle(hungry,network(hungry)).fed,false)
assert.equal(hungry.pop,94)
console.log('Town checks passed')

import fs from 'node:fs'
import {promote} from '../src/town.mjs'
import {journeys,advance} from '../src/residents.mjs'
const old=readTown(fs.readFileSync(new URL('../docs/Industrial.json',import.meta.url),'utf8'))
assert.equal(old.stock.clothes,0)
assert.equal(old.stock.armor,8)
const routes=journeys(t,net,inspect(t,net).reason)
assert.equal(routes.length,96)
assert.ok(routes.some(r=>r.work)&&routes.some(r=>!r.work))
for(const {path} of routes){
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i]
  assert.ok(b.at>a.at&&(a.x===b.x||a.z===b.z))
  assert.equal(net.tiles.get(lot(advance(path,(b.at+a.at)/2)).join(','))?.id,'road')
 }
}
const cut=network(noRoad)
assert.equal(journeys(noRoad,cut,inspect(noRoad,cut).reason).length,0)
const street=startTown()
street.pop=180
for(const [id,x,z] of [['flax',9,10],['loom',8,10],['tailor',7,10]]){
 street.plots.push({id,x,z,rot:0,lv:1})
}
const units=network(street),villa=units.tiles.get('3,3')
assert.equal(promote(villa,inspect(street,units)),'')
villa.lv++
const first=inspect(street,units)
assert.ok(promote(villa,first).includes('面包'))
cycle(street,units)
const fed=inspect(street,units)
assert.ok(fed.life.mood>first.life.mood)
assert.equal(promote(villa,fed),'')
assert.equal(street.stock.bread,8)
assert.equal(street.stock.clothes,5)
street.plots=street.plots.filter(b=>b.id!=='market')
assert.ok(promote(villa,inspect(street,network(street))).includes('集市'))
console.log('Road routes, old save, bread, tailoring and home upgrades passed')
