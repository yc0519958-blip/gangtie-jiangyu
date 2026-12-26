// Local sockets are measured from the model root (+Z forward). Aircraft
// alternate pylons, while both barrels of the heavy tank share one salvo.
export function profile(id,air){
 switch(id){
 case 0:return 'cannon'
 case 1:return air?'interceptor':'gun'
 case 2:return air?'gun':'rocket'
 case 3:return 'gun'
 case 4:return 'barrage'
 case 5:return 'twin'
 case 6:return air?'sam':'gun'
 default:return 'cannon'
 }
}
export const powered=k=>k==='sam'||k==='rocket'||k==='interceptor'||k==='barrage'
export const lift=(u,time)=>u.air?u.air+Math.sin(time*2+u.id)*.32:0
function sockets(id,air,side){
 switch(id){
 case 0:return [[0,3.86,7.54]]
 case 1:return air?[[3.81*side,-.44,-1.16]]:[[.85*side,0,4.7]]
 case 2:return air?[[0,-1.33,5.97]]:[[2.76*side,-.51,1.63]]
 case 3:return [[0,4.26,3.04]]
 case 4:return [[1.334*side,4.53,1.04]]
 case 5:return [[-.732,3.48,8.33],[.732,3.48,8.33]]
 case 6:return air?[[1.743*side,5.67,.82]]:[[0,3.82,1.72]]
 default:return [[0,8,6]]
 }
}

export function recoil(u,dt){
 if(u.id!==0&&u.id!==5)return
 u.flash=Math.max(0,u.flash-dt)
 // Fast travel to the buffer, slower return to battery.
 const f=u.flash/.32
 u.gun.position.z=1.9-(u.id===5?.49:.37)*Math.min(f*f*1.35,(1-f)*9)
}

export function launch(u,target,damage,time,ground,shots,fx){
 const angle=Math.atan2(target.x-u.x,target.z-u.z)
 if(!u.base){
  u.aim=angle
  if(u.air)u.angle=angle
  u.flash=.32
 }
 u.port=-(u.port||1)
 const mounts=sockets(u.id,target.air,u.port)
 const sin=Math.sin(angle),cos=Math.cos(angle)
 for(const [side,height,fwd] of mounts){
  const y=ground(u)+lift(u,time)+height
  // The turret pivots behind the centre of the hull.
  const pivot=u.axis?.position.z||0
  const x=u.x+sin*(fwd-pivot)+cos*side+pivot*Math.sin(u.angle||0)
  const z=u.z+cos*(fwd-pivot)-sin*side+pivot*Math.cos(u.angle||0)
  const travel=Math.max(1,Math.hypot(x-target.x,z-target.z))
  const p={x,y,z,initial:y,travel,target,team:u.team,id:u.id,damage:damage/mounts.length}
  shots.push(p)
  fx.fire(p,angle)
 }
}

// Only the existing campaign fields are needed to continue a flight after load.
// The tangent and smoke trail are transient and never enter the save.
export function fly(p,dt,time,ground,fx){
 const b=p.target,k=profile(p.id,b.air)
 const x=b.x-p.x,z=b.z-p.z,d=Math.hypot(x,z),radius=b.r*(b.air?.38:.7)
 const run=Math.max(1,p.travel-radius),left=Math.max(0,d-radius)
 const stage=Math.max(0,1-left/run)
 const speed=k==='barrage'?52+42*stage:k==='sam'?64+96*stage:
  k==='interceptor'?86+85*stage:k==='rocket'?67+75*stage:k==='gun'?138:115
 const step=Math.min(left,dt*speed),t=Math.max(0,1-(left-step)/run)
 const end=ground(b)+lift(b,time)+(b.base?5:b.air?0:2.18)
 const arc=k==='barrage'?Math.min(17,run*.31):k==='sam'?Math.min(6,run*.15):
  k==='interceptor'?-1.3:k==='rocket'?1.5:k==='gun'?0:.28
 const y=p.initial+(end-p.initial)*t+Math.sin(t*Math.PI)*arc
 const dx=x*step/(d||1),dz=z*step/(d||1),dy=y-p.y
 fx.trail(p,k,dx,dy,dz,dt)
 p.x+=dx;p.z+=dz;p.y=y
 return left<=step
}
