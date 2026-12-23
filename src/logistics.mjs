// A break in the main road cuts off all forward stations beyond it.
// The final objective ends the battle and is never a deployment point.
export function supplyBase(forts,forward){
 let i=0
 if(forward)while(i<3&&forts[i+1].team===0)i++
 return forts[i]
}

export function findLanding(base,units,passable){
 // Look for a vacant, connected approach. Do not stack reinforcements
 // inside a factory, on another unit, or behind an impassable cliff.
 const origin=base.big?126:40
 for(let band=0;band<5;band++){
  for(const dz of [0,-14,14,-28,28,-42,42]){
   for(const dir of base.big?[1]:[1,-1]){
    const x=base.x+dir*(origin+14*band),z=base.z+dz
    if(passable(x,z)&&!units.some(u=>(u.x-x)**2+(u.z-z)**2<13**2))return {x,z}
   }
  }
 }
 return null
}

export function besieged(forts,units,range){
 // Report direct fire threats, not every passing scout. Prioritize HQ,
 // then the most damaged friendly position if several are under attack.
 let worst=null
 for(const b of forts){
  if(b.team||b.hp<=0)continue
  const danger=units.some(u=>u.team&&u.hp>0&&Math.hypot(u.x-b.x,u.z-b.z)<=b.r+range(u,b))
  if(!danger)continue
  if(b.big)return b
  if(!worst||b.hp/b.max<worst.hp/worst.max)worst=b
 }
 return worst
}
