import assert from 'node:assert/strict'
import {flock,ranges} from '../src/flock.mjs'
import {animalYard} from '../src/livestock.mjs'

for(const id of ['hen','cow']){
 const big=id==='cow',x=big?9:6,z=big?5:7,seed=1931+x*293+z*17
 const yard=animalYard({id,x,z}),{sim,model}=yard
 const [left,right,back,front]=ranges[id]
 const meanRadius=()=>sim.stock.reduce((n,b)=>n+Math.hypot(b.x,b.z-(big?5.85:3.26)),0)/sim.stock.length
 const initial=structuredClone(sim.stock)
 assert.equal(initial.length,big?12:15)
 yard.advance(.625)
 assert(sim.stock.some((b,i)=>Math.hypot(b.x-initial[i].x,b.z-initial[i].z)>.15))
 const replay=flock(id,seed)
 for(let i=0;i<15;i++)replay.advance(1/24)
 assert.deepEqual(sim.stock,replay.stock)
 const before=meanRadius()
 yard.feed()
 assert(model.children.at(-1).visible)
 for(let i=0;i<60;i++)yard.advance(.1)
 assert(meanRadius()<before*.86)
 assert(sim.stock.some(b=>b.intent==='eat'&&b.neck>.7))
 const paused=structuredClone(sim.stock)
 yard.advance(0)
 assert.deepEqual(sim.stock,paused)
 yard.advance(5)
 assert(!model.children.at(-1).visible)
 for(const part of model.children){
  assert.equal(part.count,part.instanceMatrix.count)
  assert(part.instanceMatrix.array.every(Number.isFinite))
 }
 for(const n of [seed,0,333,628]){
  const group=flock(id,n)
  for(let frame=0;frame<4800;frame++){
   if(frame%1200===243)group.feed()
   group.advance(1/60)
   group.stock.forEach((b,i)=>{
    assert(b.x>=left&&b.x<=right&&b.z>=back&&b.z<=front)
    for(let j=0;j<i;j++){
     const o=group.stock[j]
     assert((b.x-o.x)**2+(b.z-o.z)**2>=(b.radius+o.radius)**2)
    }
   })
  }
 }
 let disposed=0
 for(const part of model.children)part.addEventListener('dispose',()=>disposed++)
 yard.dispose()
 assert.equal(disposed,model.children.length)
 console.log(id,'movement, feeding, time steps, bounds, separation and mesh lifecycle OK')
}
