import assert from 'node:assert/strict'
import {geometry} from '../src/borough.mjs'
import {pitch} from '../src/town.mjs'

for(const id of ['home','flat']){
 for(let style=0;style<4;style++){
  let height=0
  for(let level=0;level<3;level++){
   const g=geometry(id,style+4*level)
   for(const attr of Object.values(g.attributes))assert(attr.array.every(Number.isFinite))
   g.computeBoundingBox()
   const {min,max}=g.boundingBox
   assert(Math.max(max.x,max.z,-min.x,-min.z)<=pitch/2,id+' outside plot')
   assert(max.y>height+3,id+' upgrade should add a floor')
   height=max.y
   g.dispose()
  }
 }
}
console.log('All 24 home and apartment variants fit the original plots')
