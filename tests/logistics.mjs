import assert from 'node:assert/strict'
import {supplyBase,findLanding,besieged} from '../src/logistics.mjs'
import {startTown,readTown} from '../src/town.mjs'

const forts=Array.from({length:6},(_,i)=>({i,big:i===0||i===4,x:300*i,z:0,r:18,team:0,hp:480,max:480}))
for(let mask=0;mask<8;mask++){
 for(let i=1;i<=3;i++)forts[i].team=(mask>>(i-1))&1
 const last=mask&1?0:mask&2?1:mask&4?2:3
 assert.equal(supplyBase(forts,true),forts[last])
 assert.equal(supplyBase(forts,false),forts[0])
}
const outpost=forts[1]
outpost.team=0
const units=[]
for(let i=0;i<20;i++){
 const p=findLanding(outpost,units,(x,z)=>x>outpost.x&&z!==0)
 assert(p&&p.x>outpost.x&&p.z!==0)
 assert(units.every(u=>Math.hypot(u.x-p.x,u.z-p.z)>=13))
 units.push(p)
}
assert.equal(findLanding(outpost,[],()=>false),null)
const enemy={team:1,hp:30,x:350,z:0}
const range=()=>40
assert.equal(besieged(forts,[enemy],range),outpost)
for(const patch of [{team:0},{hp:0},{x:370}]){
 assert.equal(besieged(forts,[{...enemy,...patch}],range),null)
}
assert.equal(besieged(forts,[enemy,{...enemy,x:15}],range),forts[0])
outpost.team=1
assert.equal(besieged(forts,[enemy],range),null)
const town=startTown()
assert.deepEqual(readTown(JSON.stringify(town)),town)
town.homeRally=true
assert.deepEqual(readTown(JSON.stringify(town)),town)
town.homeRally='false'
assert.throws(()=>readTown(JSON.stringify(town)))
console.log('All 8 route states, blocked ground, 20 landings, siege priority and rally saves passed')
