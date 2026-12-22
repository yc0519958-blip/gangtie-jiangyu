import assert from 'node:assert/strict'
import {geometry} from '../src/borough.mjs'
import {worksIds} from '../src/industrial.mjs'
import {catalog,pitch} from '../src/town.mjs'

for(const id of worksIds){
 const {w,d}=catalog[id]
 for(let tier=0;tier<3;tier++){
  const g=geometry(id,tier)
  for(const [key,attr] of Object.entries(g.attributes)){
   assert.equal(attr.count,g.attributes.position.count)
   assert(attr.array.every(Number.isFinite),id+' invalid '+key)
  }
  g.computeBoundingBox()
  const {min,max}=g.boundingBox
  assert(Math.max(-min.x,max.x)<=w*pitch/2,id+' exceeds lot width')
  assert(Math.max(-min.z,max.z)<=d*pitch/2,id+' exceeds lot depth')
  g.dispose()
 }
}
console.log(worksIds.size+' industrial buildings checked at three tiers')
