import assert from 'node:assert/strict'
import {snapshotBattle,validateBattle} from '../src/campaign.mjs'

const rules={width:5040,depth:3024,fortCount:5,pitCount:2,bridges:5,
 roster:[{hp:195},{hp:110},{hp:175}],reserve:{0:'armor',1:'jet'}}
const forts=Array.from({length:5},(_,i)=>({team:i?1:0,hp:450,cd:-2}))
const unit={team:0,hp:68,cd:.5,id:1,x:22,z:-34,order:'focus',goal:forts[3],aim:1,angle:-2}
const enemy={...unit,team:1,order:'move',goal:{x:42,z:56}}
const shot={x:30,z:-40,y:8,initial:8,travel:20,target:enemy,team:0,damage:17}
const source={clock:12,started:true,seed:17,gold:650,lvl:2,cd:13,wallBonus:100,
 casualties:2,enemyWave:63,preferred:1,chosen:0,works:true,forts,units:[unit,enemy],
 selection:new Set([unit]),production:[{id:2,at:16}],bombs:[shot],
 pits:[{i:0,plant:{},phase:2.5},{i:1}],project:{pit:{i:1},end:18}}
const json=()=>JSON.parse(JSON.stringify(snapshotBattle(source)))
const valid=json()
assert.equal(validateBattle(valid,rules),valid)
assert.equal(valid.units[0].goal,3)
assert.equal(valid.units[0].selected,true)
assert.equal(valid.bombs[0].target,6)
assert.deepEqual(valid.mines,[2.5,null])
for(const corrupt of [
 s=>s.version++,s=>s.gold=-1,s=>s.lvl=4,s=>s.forts[0].team=1,
 s=>s.units[0].goal=0,s=>s.units[1].goal=null,s=>s.units[1].hp=400,
 s=>s.units[1].id=8,s=>s.units[0].x=Infinity,s=>s.units[0].angle=null,
 s=>s.production[0].at=11,s=>s.production[0].id=1,s=>s.bombs[0].target=12,
 s=>s.mines[0]=null,s=>s.project.mine=-1,s=>s.project.mine=0,
 s=>s.units.push(...Array(20).fill(s.units[0]))
]){
 const invalid=json()
 corrupt(invalid)
 assert.throws(()=>validateBattle(invalid,rules))
}
// A saved order or projectile can still point at an enemy killed on this tick.
unit.goal=enemy;source.units.pop()
const clean=validateBattle(json(),rules)
assert.equal(clean.units[0].order,'push')
assert.equal(clean.bombs.length,0)
console.log('Campaign references, invalid saves, destroyed targets and queue limits passed')
