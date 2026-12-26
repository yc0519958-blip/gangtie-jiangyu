import assert from 'node:assert/strict'
import {launch,fly,profile,recoil,lift} from '../src/ordnance.mjs'
const ground=u=>u.team?2:1
const fx={fire(){},trail(){}}
function fire(id,air=0){
 const shooter={team:0,x:0,z:0,angle:0,air:id===1?15:id===2?10:0,id,gun:{position:{z:1.9}}}
 const target={team:1,x:0,z:44,r:4.6,id:air?2:0,air}
 const shots=[]
 launch(shooter,target,38,0,ground,shots,fx)
 return {shooter,target,shots}
}
for(const [id,air,kind] of [[0,0,'cannon'],[1,10,'interceptor'],[1,0,'gun'],[2,10,'gun'],
 [2,0,'rocket'],[3,10,'gun'],[4,0,'barrage'],[5,0,'twin'],[6,10,'sam'],[6,0,'gun']]){
 const {shooter,target,shots}=fire(id,air)
 assert.equal(profile(id,air),kind)
 assert.equal(shots.reduce((s,p)=>s+p.damage,0),38)
 if(id===5){
  assert.equal(shots.length,2)
  assert.equal(shots[0].x,-shots[1].x)
 }
 if(id===0||id===5){
  recoil(shooter,.04)
  assert(shooter.gun.position.z<1.8)
  recoil(shooter,.4)
  assert.equal(shooter.gun.position.z,1.9)
 }
 for(const p of shots){
  let peak=0,t=0
  for(;;){
   t+=.01
   if(air)target.x+=.12
   assert(t<2)
   if(fly(p,.01,t,ground,fx))break
   peak=Math.max(p.y,peak)
  }
  if(id===4)assert(peak>12)
  assert(Math.abs(p.y-ground(target)-(air?lift(target,t):2.18))<1e-6)
  assert(Math.abs(Math.hypot(p.x-target.x,p.z-target.z)-target.r*(air?.38:.7))<1e-6)
 }
}
const {shooter,target,shots}=fire(1,10)
launch(shooter,target,38,0,ground,shots,fx)
assert.equal(shots[0].x,-shots[1].x)
console.log('Weapon sockets, twin damage, recoil, moving targets and terminal altitude passed')
