import assert from 'node:assert/strict'
import fs from 'node:fs'
import {readTown,startTown,catalog,cycle,network,inspect} from '../src/town.mjs'
import {lanes,offers,deliver,seasonLength} from '../src/exchange.mjs'
const neutral=()=>false,active=()=>true
const status=t=>inspect(t,network(t))
const board=(t,owned=neutral)=>offers(t,status(t),catalog,owned)
const sell=(t,o,owned=neutral)=>deliver(t,status(t),catalog,owned,o.token)
const snapshot=t=>readTown(JSON.stringify(t))
const reject=(t,o,owned=neutral)=>{
 const copy=structuredClone(t)
 assert(sell(t,o,owned).error)
 assert.deepEqual(t,copy)
}
const t=startTown(),old=board(t)
const market=t.plots.find(b=>b.id==='market')
market.paused=true
reject(t,old[0])
delete market.paused
for(const o of old)reject(t,o,active)
assert(sell(t,old[0]).offer)
assert.equal(t.stock.food,120)
assert.equal(t.money,50240)
reject(t,old[0])
reject(snapshot(t),old[0],active)
const net=network(t)
for(let i=0;i<seasonLength;i++)cycle(t,net)
assert.deepEqual(t.ledger.done,[0,0,0])
reject(t,old[0])
assert(sell(t,board(t)[0]).offer)

const goods=new Set()
for(let i=0;i<24;i++){
 const town=readTown(fs.readFileSync(new URL('../docs/Academy.json',import.meta.url)))
 town.staff={tech:24,eng:12}
 town.turn=i*seasonLength
 town.stock.fund=0
 for(const o of board(town,active)){
  goods.add(o.key)
  const normal=board(town)[o.slot]
  assert.equal(o.price,normal.price*1.25)
  if(o.key==='food')assert(o.price<=5*o.qty,'grain arbitrage')
  if(o.key==='ration')assert(o.reserve>=10)
  if(o.key==='steel')assert(o.reserve>0)
  town.stock[o.key]=o.reserve+o.qty-1
  reject(town,o,active)
  town.stock[o.key]++
  if(o.kind==='fund'){
   town.stock.fund=2001-o.price
   reject(town,o,active)
   town.stock.fund--
  }
  assert(sell(town,o,active).offer)
  assert.equal(town.stock[o.key],o.reserve)
  if(o.kind==='fund')assert.equal(town.stock.fund,2000)
  reject(town,o,active)
  assert.deepEqual(snapshot(town),town)
  assert.equal(board(town)[o.slot].receipt,o.price)
 }
 assert.equal(town.ledger.delivered,lanes.length)
}
assert.equal(goods.size,5)
for(const bad of [{done:[0,-1,0]},{done:[0,0]},{delivered:0},{funds:-1},{cash:1e10}]){
 const copy=structuredClone(t)
 Object.assign(copy.ledger,bad)
 assert.throws(()=>snapshot(copy))
}
// Automatic local sales cannot spend the last three turns of food.
const dry=startTown()
for(const p of dry.plots)if(['wheat','corn','veg','wind','hen','cow'].includes(p.id))p.paused=true
dry.stock.food=20
assert.equal(cycle(dry,network(dry)).trade,0)
assert.equal(dry.stock.food,15)
console.log('24 order rounds, five goods, reserves, changed quotes, duplicate clicks and saves passed')
