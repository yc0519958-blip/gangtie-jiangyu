import assert from 'node:assert/strict'
import fs from 'node:fs'
import {startTown,readTown,inspect,cycle,network,siteFor,catalog,bill,pay,afford,goals,progress,key,each} from '../src/town.mjs'
import {flightTask} from '../src/aviation.mjs'
import {armorTask} from '../src/armor.mjs'
import {shortage} from '../src/guidance.mjs'
const demo=name=>readTown(fs.readFileSync(new URL('../docs/'+name+'.json',import.meta.url),'utf8'))

// Upgrading a home cannot substitute for adding a seventh address.
const old=startTown()
old.plots.find(b=>b.id==='home').lv=2
progress(old,inspect(old,network(old)))
assert.equal(old.stage,0)

// Only a rotated hall can fit, with its doors facing the street.
const tiles=new Map(),road={id:'road'}
for(let i=-4;i<=16;i++)for(let j=0;j<=18;j++){
 if(i<3||i>4||j<6||j>8)tiles.set(key(i,j),i===5?road:{id:'home'})
}
const grid={tiles,roads:new Map([[road,null]])}
const rotated=siteFor('tank',grid,()=>false)
assert.equal(rotated.rot,1)
each(rotated,(x,z)=>assert(!tiles.has(key(x,z))))
assert.equal(siteFor('tank',grid,()=>true),null)

for(const pace of [0,1,3]){
 const t=startTown()
 let net=network(t),last
 for(let i=0;i<100&&t.stage<goals.length;i++){
  const a=inspect(t,net)
  const id=t.stage===6?armorTask(t,a,catalog,last).id:goals[t.stage][0]
  const build=id&&!t.plots.some(b=>b.id===id&&a.reason.has(b))
  if(build){
   const b=siteFor(id,net,()=>false)
   assert(b,id+' missing recommended site')
   assert.equal(afford(t,bill(b)),'')
   pay(t,bill(b))
   t.plots.push(b);net=network(t)
  }
  for(let n=0;n<(pace||Number(!build));n++)last=cycle(t,net)
  progress(t,inspect(t,net))
 }
 assert.equal(t.stage,8)
 assert(t.stock.armor>=1)
}
for(const name of ['Academy','Arsenal']){
 const t=demo(name),net=network(t)
 for(let i=1;i<=720;i++){
  const r=cycle(t,net)
  assert(r.fed,name+' ran out of food on turn '+i)
 }
 assert(t.stock.armor>0&&t.stock.ration>=10)
}
const t=demo('Arsenal'),s=t.stock
const net=network(t)
s.jet=1;s.ration=2
assert.equal(flightTask(t,inspect(t,net)).target.id,'food')
assert.match(shortage(s,'jet'),/缺 8 军粮/)
s.armor=1
assert.equal(armorTask(t,inspect(t,net),catalog).target.id,'food')
s.ration=10
for(const b of t.plots)if(['food','cow','hen'].includes(b.id))b.paused=true
const result=cycle(t,net)
assert.equal(s.ration,10)
assert.equal(shortage(s,'armor'),'')
assert.match(result.notices.get(t.plots.find(b=>b.id==='army')),/预留/)
s.ration=0
assert.equal(armorTask(t,inspect(t,net),catalog).target.paused,true)
// An airport may use four rations only after protecting a waiting deployment.
function provision(ration,armor){
 const t=demo('Academy')
 t.staff={tech:24,eng:12}
 for(const b of t.plots)if(['food','hen','cow','camp'].includes(b.id))b.paused=true
 Object.assign(t.stock,{recruit:3,ration,armor,jet:0,frame:1,engine:2,dial:1})
 const net=network(t),result=cycle(t,net)
 return {t,result,net}
}
for(const ration of [10,13,14]){
 const {t,result,net}=provision(ration,1)
 assert.equal(shortage(t.stock,'armor'),'')
 assert.equal(t.stock.jet,Number(ration===14))
 assert.equal(t.stock.ration,ration===14?10:ration)
 if(ration<14){
  assert.match(result.notices.get(t.plots.find(b=>b.id==='air')),/预留/)
  assert.match(flightTask(t,inspect(t,net),result).text,/军粮/)
 }
}
// A six-ration export must not starve the very first four-ration airframe.
const first=provision(6,0).t
assert.equal(first.stock.jet,1)
assert.equal(first.stock.ration,2)

console.log('Objectives, connected plots, 3 build speeds, 720-turn food supplies and dispatch reserves passed')
