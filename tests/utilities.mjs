import assert from 'node:assert/strict'
import fs from 'node:fs'
import {stations,civicExample,startIncident} from '../src/utilities.mjs'
import {network,inspect,cycle,readTown,startTown} from '../src/town.mjs'
import {geometry} from '../src/borough.mjs'
const read=t=>readTown(JSON.stringify(t))
const sample=()=>read(civicExample(startTown()))
const status=t=>inspect(t,network(t))
const step=t=>cycle(t,network(t))
const one=(t,id)=>t.plots.find(b=>b.id===id)
for(const id of Object.keys(stations)){
 const g=geometry(id,0);g.computeBoundingBox()
 for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite))
 const {min,max}=g.boundingBox
 assert(Math.max(-min.x,max.x,-min.z,max.z)<=8,id)
 g.dispose()
}
for(const name of ['Academy','Arsenal','Commerce','Industrial','OldTown']){
 const t=readTown(fs.readFileSync('docs/'+name+'.json','utf8'))
 assert.equal(t.stock.fuel,0);assert.equal(t.stock.crude,0)
 step(t);read(t)
}
const t=sample(),p=one(t,'turbine')
assert.equal(status(t).water,900)
one(t,'pump').paused=true
assert.equal(status(t).water,420)
delete one(t,'pump').paused
assert(status(t).city.response)
assert.equal(status(t).energy,132)
step(t)
assert.equal(t.stock.fuel,14)
assert.equal(p.load.qty,12)
assert.equal(p.fuel,4)
assert.deepEqual(read(t),t)
const road=t.plots.find(b=>b.x===7&&b.z===9)
t.plots.splice(t.plots.indexOf(road),1)
step(t)
assert.equal(p.load.distance,0)
assert(!t.incident)
t.plots.push(road)
step(t)
assert.equal(p.load.distance,3)
assert.equal(p.fuel,2)
const empty=read(t)
one(empty,"turbine").fuel=0
assert.equal(status(empty).energy,52)
step(t)
assert.equal(p.fuel,12)
assert.equal(status(t).energy,132)
assert(!p.load)
const s=sample()
delete s.incident
const healthy=read(s)
assert(startIncident(s,'clinic'))
step(s);step(healthy)
assert(s.pop<healthy.pop)
const robbed=read(healthy)
assert(startIncident(robbed,'police'))
assert(step(robbed).tax<step(healthy).tax)
const unserved=sample()
one(unserved,'fire').paused=true
assert(!status(unserved).city.response)
for(let i=0;i<6;i++)step(unserved)
assert(!unserved.incident)
const forged=sample()
one(forged,'turbine').load={x:2,z:10,qty:13,distance:1}
assert.throws(()=>read(forged))
const two=sample()
two.plots.push({id:'turbine',x:9,z:10,rot:2,lv:1})
two.stock.fuel=0
one(two,'turbine').fuel=0
delete two.incident
one(two,'refinery').lv=3
step(two)
assert.equal(two.plots.filter(b=>b.load).length,1)
for(let i=0;i<96;i++)step(two)
read(two)
console.log('Nine facilities, five old saves, emergency response, in-transit saves and network interruption passed')
