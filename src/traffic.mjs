import * as T from 'three'
import {fleet,itinerary,lane,siteName} from './freight.mjs'
import {carriage} from './carriage.mjs'
import {catalog} from './town.mjs'

const distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)
const limit=14
// The ledger already books production in cycle(). The street layer displays
// representative loads, never debiting stock or granting a second delivery.
export function traffic(parent,vehicle){
 const group=new T.Group()
 group.name='City freight';parent.add(group)
 const jobs=new Map(),onRoad=[],queued=new Map(),lastTrip=new Map()
 let city,now=0,clock=0,preview=false,serviceClock=0
 function rebuild(t,net,a,example=false){
  if(t!==city){
   group.clear();onRoad.length=0;queued.clear();lastTrip.clear()
   city=t;now=serviceClock=0
  }
  preview=example
  jobs.clear()
  for(const b of t.plots){
   if(b.id==='road')continue
   const trip=itinerary(b,t,net,a.reason)
   if(trip)jobs.set(b,trip)
  }
  for(const b of queued.keys())if(!jobs.has(b))queued.delete(b)
  for(const b of lastTrip.keys())if(!jobs.has(b))lastTrip.delete(b)
  for(const entry of [...onRoad]){
   const trip=jobs.get(entry.job.b)
   if(!trip||trip.partner!==entry.job.partner||trip.path.length!==entry.job.path.length||
      trip.path.some((p,i)=>distance(p,entry.job.path[i])>.01))retire(entry)
  }
  services()
  start()
 }
 function services(){
  for(const [b,job] of jobs){
   if(!preview){
    const c=catalog[b.id]
    if(c.make||c.cash)continue
    if(['silo','home','flat'].includes(b.id)&&!city.stock.food)continue
    if(b.id==='depot'&&!['wood','stone','steel','ore','coal'].some(k=>city.stock[k]))continue
   }
   if(now-(lastTrip.get(b)??-Infinity)>(preview?3:19)&&!queued.has(b))queued.set(b,job.id)
  }
 }
 function produced(sent){
  // Keep the load that was actually built if the player changes tank orders
  // while the loading bay is still occupied.
  for(const b of sent)if(jobs.has(b)&&!queued.has(b))queued.set(b,jobs.get(b).id)
 }
 function retire(entry){
  group.remove(entry.car.obj)
  onRoad.splice(onRoad.indexOf(entry),1)
 }
 function start(){
  for(const [b,id] of queued){
   if(onRoad.length>=limit)break
   const job={...jobs.get(b),id}
   if(onRoad.some(e=>e.job.b===b||distance(e.car.obj.position,job.path[0])<7.3))continue
   queued.delete(b)
   const car=carriage(job.id,vehicle),route=lane(job.path)
   const entry={job,car,route,at:0,state:'load',wait:.83,blocked:0,speed:0}
   car.obj.name=job.id
   group.add(car.obj);onRoad.push(entry);lastTrip.set(b,now)
   pose(entry,0)
  }
 }
 function pose(e,step){
  const {route,at,car,state}=e,p=route.sample(at),q=route.sample(at+1.16),r=route.sample(at-1.16)
  const heading=Math.atan2(q.x-r.x,q.z-r.z)
  const delta=Math.atan2(q.x-p.x,q.z-p.z)-Math.atan2(p.x-r.x,p.z-r.z)
  const turn=Math.atan2(Math.sin(delta),Math.cos(delta))
  car.obj.rotation.y=heading
  car.obj.position.set(p.x,.302,p.z)
  const tilt=state==='drop'?Math.sin(Math.PI*e.wait/1.46):0
  car.update(step,Math.max(-.32,Math.min(.32,turn*.68)),
   state==='load'?e.wait<.48:state==='out'||state==='drop'&&e.wait>.73,tilt)
 }
 function advance(e,dt,walkers){
  const {state,car,route}=e
  if(state==='load'||state==='drop'){
   e.wait=Math.max(0,e.wait-dt)
   if(!e.wait)e.state=state==='load'?'out':'return'
   pose(e,0);return
  }
  const p=car.obj.position,yaw=car.obj.rotation.y,x=Math.sin(yaw),z=Math.cos(yaw)
  const ahead=(q,d,w)=>{
   const dx=q.x-p.x,dz=q.z-p.z,s=dx*x+dz*z
   return s>.03&&s<d&&Math.abs(dx*z-dz*x)<w
  }
  const pedestrian=walkers.some(w=>ahead(w,4.86,1.52))
  const traffic=onRoad.some(other=>{
   if(other===e)return false
   const b=other.car.obj
   return ahead(b.position,7.55,2.39)&&Math.cos(b.rotation.y-yaw)>-.75
  })
  e.blocked=traffic?e.blocked+dt:0
  // Priority at a mutual standstill goes to the older trip.
  if(pedestrian||traffic&&(e.blocked<2.7||onRoad.some(o=>o!==e&&o.blocked>2&&onRoad.indexOf(o)<onRoad.indexOf(e)))){
   e.speed=0;return
  }
  const end=state==='out'?route.unload:route.length
  const turning=e.at>=route.unload&&e.at<route.unload+5.3||end-e.at<5.3
  const speed=turning?2.16:car.bed.position.z<-3.3?4.24:5.18
  e.speed=Math.min(speed,e.speed+dt*5.4)
  const step=Math.min(end-e.at,dt*e.speed)
  e.at+=step
  if(e.at>=end-.001){
   if(state==='return'){retire(e);return}
   e.state='drop';e.speed=0;e.wait=1.46
  }
  pose(e,step)
 }
 function animate(time,walkers,near){
  let dt=Math.min(3,Math.max(0,time-clock));clock=time
  group.visible=near
  if(!near)return
  while(dt>0){
   const step=Math.min(.08,dt);dt-=step;now+=step
   for(let i=onRoad.length-1;i>=0;i--)advance(onRoad[i],step,walkers)
   if(now>=serviceClock){services();serviceClock=now+2.4}
   if(queued.size)start()
  }
 }
 function info(b){
  const job=jobs.get(b)
  if(!job)return ''
  const active=onRoad.find(e=>e.job.b===b)
  const state=active?({load:'装载中',out:'在途',drop:'卸货中',return:'返程'})[active.state]:queued.has(b)?'等待发车':'待命'
  return fleet[active?.job.id||queued.get(b)||job.id].name+' · '+state+'<br>'+siteName(job.source)+' → '+siteName(job.dest)
 }
 function locate(b){
  return onRoad.find(e=>e.job.b===b)?.car.obj
 }
 return {rebuild,produced,animate,info,locate}
}
