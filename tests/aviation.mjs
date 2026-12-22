import assert from 'node:assert/strict'
import fs from 'node:fs'
import {startTown,inspect,network,cycle,readTown} from '../src/town.mjs'
import {farmYield,fieldStep} from '../src/economy.mjs'
import {flightTask} from '../src/aviation.mjs'

const demo=()=>readTown(fs.readFileSync(new URL('../docs/Academy.json',import.meta.url),'utf8'))
const t=demo(),net=network(t)
const jet=t.plots.find(b=>b.id==='air')
assert.equal(t.stock.jet,0)
assert(inspect(t,net).reason.get(jet).includes('技工'))
for(let i=0;i<12;i++){
 cycle(t,net)
 assert.equal(t.stock.jet,0)
 assert.deepEqual(readTown(JSON.stringify(t)),t)
}
assert.deepEqual(inspect(t,net).taken,{tech:14,eng:6})
cycle(t,net)
assert.equal(t.stock.jet,1)
assert(flightTask(t,inspect(t,net)).dispatch)
const baseline=demo()
baseline.staff={tech:14,eng:6}
for(const b of baseline.plots)if(['engine','frame','dial','school','college'].includes(b.id))b.paused=true
const grid=network(baseline)
Object.assign(baseline.stock,{engine:1,frame:1,dial:1})
cycle(baseline,grid)
assert.equal(baseline.stock.jet,0)
assert.equal(baseline.stock.frame,1)
baseline.stock.engine++
cycle(baseline,grid)
for(const k of ['engine','frame','dial'])assert.equal(baseline.stock[k],0)
assert.equal(baseline.stock.jet,1)
assert.equal(baseline.staff.eng,6)
const noCollege=demo()
noCollege.plots.find(b=>b.id==='college').paused=true
for(let i=0;i<26;i++)cycle(noCollege,network(noCollege))
assert.equal(noCollege.staff.eng,0)
assert.equal(noCollege.stock.jet,0)
assert.equal(noCollege.staff.tech,24)
const farm=startTown(),b=farm.plots.find(b=>b.id==='wheat'),roads=network(farm),a=inspect(farm,roads)
b.phase=0;farm.stock.compost=1
assert.equal(farmYield(b,farm,a).total,90)
assert.equal(farmYield(b,farm,{irrigated:new Set()}).total,45)
b.fertilize=false
assert.equal(farmYield(b,farm,a).total,72)
delete b.fertilize
const notices=new Map()
for(let i=0;i<3;i++)fieldStep(b,farm,a,notices)
assert.equal(farm.stock.food,180)
farm.stock.food=a.limits.food
fieldStep(b,farm,a,notices)
assert.equal(b.phase,3)
assert.equal(farm.stock.compost,1)
farm.stock.food=120
fieldStep(b,farm,a,notices)
assert.equal(farm.stock.food,210)
assert.equal(farm.stock.compost,0)
assert.equal(b.phase,0)
// 360 grain cannot fit in the starting 300-capacity store.
const corn=startTown(),field=corn.plots.find(p=>p.id==='wheat')
Object.assign(field,{id:'corn',lv:3,phase:3})
corn.stock.compost=6;corn.stock.food=0
const harvest=(t,p)=>fieldStep(p,t,{limits:{food:300},irrigated:new Set([p])},notices)
harvest(corn,field)
assert.equal(corn.stock.food,300)
assert.equal(field.pending,60)
assert.equal(corn.stock.compost,3)
const resumed=readTown(JSON.stringify(corn)),pending=resumed.plots.find(p=>p.id==='corn')
resumed.stock.food=270
harvest(resumed,pending)
assert.equal(pending.pending,30)
resumed.stock.food=240
harvest(resumed,pending)
assert.equal(resumed.stock.food,270)
assert.equal(resumed.stock.compost,3)
assert.equal(pending.phase,0)
assert.equal(pending.pending,undefined)
field.pending=360
assert.throws(()=>readTown(JSON.stringify(corn)))
b.paused=true
cycle(farm,roads)
assert.equal(b.phase,0)
assert.deepEqual(readTown(JSON.stringify(farm)),farm)
b.phase=4
assert.throws(()=>readTown(JSON.stringify(farm)))
const invalid=demo()
invalid.staff.eng=invalid.pop+1
assert.throws(()=>readTown(JSON.stringify(invalid)))
console.log('Training, aircraft components, irrigation, compost, harvest, pause and saves passed')
