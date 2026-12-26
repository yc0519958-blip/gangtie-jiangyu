import assert from 'node:assert/strict'
import {treeGeometry} from '../src/woodland.mjs'
import {geometry} from '../src/borough.mjs'
for(let i=0;i<4;i++){
 const g=treeGeometry(i)
 assert(g.index.count/3<=320)
 for(const attr of Object.values(g.attributes))assert(attr.array.every(Number.isFinite))
 assert(g.index.array.every(v=>v<g.attributes.position.count))
 assert(g.attributes.uv.array.every(v=>v>=0&&v<=1))
 g.computeBoundingBox()
 const {min,max}=g.boundingBox
 assert(min.y<0&&max.y>.85&&max.y<1.3)
 assert(max.x-min.x>.36&&max.z-min.z>.36)
 g.dispose()
}
for(const [id,mask] of [['water',0],['garden',0],...Array.from({length:16},(_,i)=>['road',i])]){
 const g=geometry(id,mask)
 for(const attr of Object.values(g.attributes))assert(attr.array.every(Number.isFinite))
 g.computeBoundingBox()
 const {min,max}=g.boundingBox
 assert(Math.max(max.x,max.z,-min.x,-min.z)<=8.01)
 g.dispose()
}
console.log('Four crown meshes, street fittings and water tower passed')
