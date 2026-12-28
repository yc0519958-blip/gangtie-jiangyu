import assert from 'node:assert/strict'
import * as T from 'three'
import {geometry} from '../src/borough.mjs'
import {circuit} from '../src/motorpool.mjs'
import {streetLife} from '../src/residents.mjs'
import {startTown,network} from '../src/town.mjs'

for(const [id,styles] of Object.entries({truck:3,axle:1,wheat:1,cow:1,corn:1,flax:1,hen:1,road:16})){
 for(let i=0;i<styles;i++){
  const g=geometry(id,i)
  assert(g.attributes.position.count>0)
  for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite),id)
  g.computeBoundingBox()
  const {min,max}=g.boundingBox
  if(id==='truck'||id==='axle')assert(Math.max(max.x,-min.x)<1.3)
  else assert(Math.max(max.x,-min.x,max.z,-min.z)<=(['road','hen'].includes(id)?8:16),id)
  g.dispose()
 }
}
const path=circuit([{x:0,z:0},{x:16,z:0},{x:16,z:16},{x:32,z:16}])
assert(path.getPointAt(0).distanceTo(path.getPointAt(1))<1e-5)
for(let i=1;i<=500;i++){
 const a=path.getTangentAt((i-1)/500),b=path.getTangentAt(i/500)
 assert(a.dot(b)>.9,'abrupt turn')
}
const town=startTown(),group=new T.Group(),life=streetLife(group)
life.rebuild(town,network(town),new Set())
for(const t of [0,1,7,43]){
 life.animate(t,500,true)
 assert.equal(life.walkers.length,96)
 for(const m of group.children){
  assert(m.count<=m.instanceMatrix.count)
  assert(m.instanceMatrix.array.every(Number.isFinite))
 }
}
life.animate(1,100,false)
assert(group.children.every(m=>!m.count))
console.log('Farm and street bounds, traffic curves and 96 resident instances passed')
