import assert from 'node:assert/strict'
import * as T from 'three'
import {animalYard} from '../src/livestock.mjs'
import {shapes} from '../src/stock-models.mjs'
import {countryTown,shelterbelt} from '../src/countryside.mjs'
import {key,lot,readTown,network,inspect,startTown} from '../src/town.mjs'

for(const style of ['dairy','brown','calf','white','rust','rooster','chick']){
 const sections=shapes(style)
 assert(sections.body&&sections.head&&sections.tail&&sections.leg)
 for(const g of Object.values(sections)){
  const count=g.attributes.position.count
  assert(g.index.array.every(i=>i<count))
  for(const attr of Object.values(g.attributes)){
   assert.equal(attr.count,count)
   assert(attr.array.every(Number.isFinite))
  }
 }
}
const matrix=new T.Matrix4(),v=new T.Vector3()
for(const id of ['cow','hen']){
 const yard=animalYard({id,x:9,z:5})
 yard.feed()
 let low=Infinity
 for(let frame=0;frame<60;frame++){
  yard.advance(.1)
  for(const part of yard.model.children){
   const a=part.geometry.attributes
   if(!a.hideKind)continue
   for(let j=0;j<part.count;j++){
    part.getMatrixAt(j,matrix)
    for(let k=0;k<a.position.count;k++)low=Math.min(low,v.fromBufferAttribute(a.position,k).applyMatrix4(matrix).y)
   }
  }
 }
 assert(low>-.009&&low<.025,id+' foot clearance '+low)
 yard.dispose()
}
const town=readTown(JSON.stringify(countryTown()))
assert.equal(inspect(town,network(town)).reason.size,0)
for(const t of [town,startTown()]){
 const net=network(t),trees=shelterbelt(net)
 assert.deepEqual(trees,shelterbelt(net))
 assert(trees.length>150)
 for(const [x,z] of trees)assert(!net.tiles.has(key(...lot({x,z}))))
}
console.log('Seven animal variants, animated ground contact, village supplies and tree clearances passed')
