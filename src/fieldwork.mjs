import {villageLanes,river, bridges, bank, hill, roads, rng, ix, heights, N} from './region.mjs'

// Static perimeter fittings. All parts join the existing scenery instance batches.
export function dressField({part,cube,drum,beam}){
 const box=(...v)=>part(cube,...v),pole=(...v)=>part(drum,...v)
 const steel=0x555955,black=0x252828,warm=0xffcc6c,silver=0xb1ad9f,yellow=0xe2a03e
 const sides=[-1,1]
 function lightTower(x,z,face){
  const h=11
  pole(x,1,z,1.4,2,1.4,steel)
  pole(x,h/2,z,.31,h,.31,black)
  for(let i of [-1,0,1]){
   box(x+i*.93,h,z,.86,1.18,.62,black)
   box(x+i*.93,h,z+.32*face,.67,.79,.086,0xffe4a8)
   box(x+i*.93,h+.53,z,.97,.095,1.03,steel)
  }
  for(const k of sides)beam([x,h-2,z],[x+k*1.13,h-.41,z],.14,steel)
  box(x,h-.71,z,3.1,.22,.34,steel)
  pole(x,h+.74,z,.27,.47,.27,0xf04316)
 }
 for(const [x,z,s] of [[-1896,496,1],[1897,-580,-1]]){
  const red=s===1?0xbc3322:0x226fb6
  for(const a of sides){
   for(const b of sides){
    const u=x+40*a,v=z+40*b
    lightTower(u,v,-b)
    for(const j of sides)box(u+j*1.27,.46,v,1.14,.77,2.4,0x7b766c)
    for(let i=0;i<3;i++){
     let X=x+a*(16+i*10),Z=z+b*46
     // Angled braces across the outside of the precast panels.
     for(let sign of sides){
      const u1=X+sign*1.62*a,u2=X+sign*3.12*a
      beam([u1,3.18,Z+b*1.26],[u2,.33,Z+b*1.45],.32,steel,.3)
      beam([x+a*47.3,3.18,z+b*(16+i*10+sign*1.61)],[x+a*47.6,.33,z+b*(16+i*10+sign*3.15)],.32,steel,.3)
     }
    }
    // Raised service walkway and warning lights along ramparts.
    for(let i=0;i<7;i++){
     const q=15.3+i*4.8
     box(x+a*q,4.7,z+b*46,.102,1.18,.102,black)
     box(x+a*46,4.7,z+b*q,.102,1.18,.102,black)
    }
    for(let h of [4.58,5.12]){
     box(x+a*29.8,h,z+b*46,29.5,.12,.13,steel)
     box(x+a*46,h,z+b*29.8,.13,.12,29.5,steel)
    }
    pole(x+a*46,3.22,z+b*46,3.3,6.42,3.3,steel)
    pole(x+a*46,6.48,z+b*46,3.6,.33,3.6,red)
    pole(x+a*46,6.95,z+b*46,.5,.57,.5,warm)
   }
   // Manifold from storage tanks to the refinery yard.
   for(let i=0;i<2;i++){
    let u=x-s*(41.3+i*.85)
    beam([u,1.62,z+a*9],[u,1.62,z+a*39],.56,i?silver:0x925130)
    for(let j=0;j<6;j++)box(u,1.62,z+a*(10+5.5*j),.75,.76,.28,black)
    for(let j=0;j<3;j++){
     let v=z+a*(14+j*10)
     pole(u,.81,v,.45,1.61,.45,steel)
     if(i===0)beam([u,1.62,v],[x-s*35,1.62,v],.55,steel)
    }
   }
   for(const h of [0,.83,1.66]){
    for(let j=0;j<3;j++){
     const u=x+s*(33+j*1.25),v=z+a*(35+1.42*h)
     pole(u,.78,v,1.05,1.46,1.05,j%2?red:0x71654d)
     for(let y of [.3,1.14])pole(u,y,v,1.09,.112,1.09,black)
    }
   }
   for(let j=0;j<6;j++){
    let u=x+s*(15+j*4.47),v=z+a*6.94
    pole(u,.56,v,.32,.84,.32,black)
    pole(u,1.08,v,.32,.28,.32,warm)
   }
  }
 }
 for(const z of bridges){
  const x=river(z)
  for(const b of sides){
   // Truss girders, cable anchors, footings, approach guide rails.
   for(let j=0;j<15;j++){
    let u=x-45+j*6,v=z+b*11.52
    beam([u,j%2?-1.56:-.32,v],[u+6,j%2?-.32:-1.56,v],.22,steel)
    box(u,-.88,v,.21,1.78,.24,black)
    box(u,.68,v,.44,.18,.14,warm)
   }
   for(const a of sides){
    for(let j=0;j<5;j++){
     const u=x+a*(46+j*3.7),v=z+b*(10-j*.49)
     if(bank(u,v)<5||hill(u,v)>.38)continue
     box(u,.68,v,.19,1.34,.19,black)
     box(u,1.39,v,.29,.26,.24,yellow)
     if(j<4)beam([u,1.02,v],[u+a*3.7,1.02,v-b*.49],.26,silver,.17)
    }
    if(z===0){
     const u=x+a*22,v=z+b*9.98
     box(u,1.5,v,3.7,2.4,2.8,steel)
     for(const t of sides)beam([u+t*3.5,.94,v],[u+t*.58,8,v],.63,silver)
     for(let j=0;j<6;j++){
      box(u,3.8+j*3.44,v,1.85,.24,1.9,black)
      box(u,3.93+j*3.44,v,1.91,.098,1.96,silver)
     }
    }
   }
  }
 }
 // Delineators and guardrails are fitted only to level road edges.
 const random=rng(8145)
 for(let route of roads){
  for(let i=1;i<route.length;i++){
   const [x,z]=route[i-1],[a,b]=route[i],d=Math.hypot(a-x,b-z)
   const dx=(a-x)/d,dz=(b-z)/d
   if(d<44)continue
   for(let j=11;j<d-5;j+=20){
    for(let s of sides){
     const u=x+dx*j+dz*8.3*s,v=z+dz*j-dx*8.3*s
     if(bank(u,v)<10||Math.abs(u-river(v))<66||hill(u,v)>.13)continue
     const index=ix(u+dz*18*s,v-dx*18*s)
     if(heights[index]>2||heights[index+N]<0){
      beam([u-8*dx,.84,v-8*dz],[u+8*dx,.84,v+8*dz],.28,steel,.17)
      for(let m of [-8,-4,0,4,8])box(u+dx*m,.56,v+dz*m,.17,1.11,.18,black)
     }else if(random()<.57){
      box(u,.56,v,.26,1.12,.26,silver)
      box(u,.88,v,.286,.26,.286,black)
      box(u,1.09,v,.296,.14,.296,warm)
     }
    }
   }
  }
 }
}


// Cut narrow access tracks from village doorsteps to the closest road shoulder.
// Distances are stored on the terrain grid, so the dirt follows slopes.
export function approachTracks(towns,fields,locations,X,Z,step){
 const tracks=new Float32Array(heights.length).fill(30)
 function grade(x,z,u,v,radius){
  const dx=u-x,dz=v-z,dd=dx*dx+dz*dz||1
  for(let row=Math.max(0,Math.floor((Math.min(z,v)+Z-12)/step));row*step-Z<Math.max(z,v)+12&&row*step<=2*Z;row++){
   for(let col=Math.max(0,Math.floor((Math.min(x,u)+X-12)/step));col*step-X<Math.max(x,u)+12&&col<N;col++){
    let i=row*N+col,a=col*step-X-x,b=row*step-Z-z,t=Math.min(1,Math.max(0,(a*dx+b*dz)/dd))
    tracks[i]=Math.min(tracks[i],Math.hypot(a-t*dx,b-t*dz)-radius)
   }
  }
 }
 for(const lane of villageLanes)grade(...lane,3.24)
 for(let [x,z,w,d] of towns){
  grade(x-w*.36,z,x+w*.36,z,d*.5+.48)
  let start=z+d*.5+1,closest=96,best
  if(x>-1280&&x<-1210&&z>110&&z<237){
   if(z>154&&z<190||z>=198&&z<210)grade(x,start,x,z<190?190:211,1.55)
   else grade(x,start,-1250,start,1.38)
   continue
  }
  for(let route of roads)for(let j=1;j<route.length;j++){
   const [a,b]=route[j-1],[c,e]=route[j],dx=c-a,dz=e-b
   const t=Math.min(1,Math.max(0,((x-a)*dx+(start-b)*dz)/(dx*dx+dz*dz||1)))
   const u=a+t*dx,v=b+t*dz,length=Math.hypot(x-u,start-v)
   if(length<closest){closest=length;best=[u,v]}
  }
  if(!best)continue
  const [u,v]=best
  if(v<z-d*.45){
   let side=x+Math.sign(u-x||1)*(w/2+2.5)
   grade(x,start,side,start,1.45);grade(side,start,side,z,1.45)
   grade(side,z,u,v,1.48)
  }else grade(x,start,u,v,1.5)
 }
 for(let [x,z,u,v] of fields){
  grade(x-5,z,x+5,z,6)
  grade(x,z,u,v,2.3)
 }
 for(let [x,z,name] of locations){
  if(!name.endsWith('主城'))continue
  const u=x+(x<0?4:-3)
  for(let a of [-1,1]){
   grade(u+a*46,z-46,u+a*46,z+46,3.7)
   grade(u-46,z+a*46,u+46,z+a*46,3.7)
  }
 }
 return tracks
}

export function villageFittings(towns,{part,cube,drum,beam}){
 const box=(...v)=>part(cube,...v)
 for(let [x,z,w,d,H] of towns){
  const front=z+d/2
  box(x,.053,z,w+2.1,.132,d+2.2,0x817b70)
  box(x,.109,front+1.17,3.3,.21,1.44,0x746c60)
  box(x,.214,front+.844,2.93,.287,1.09,0x968776)
  if(H>10)continue
  let h=H*.756
  for(let k of [-1,1]){
   // Rain gutters, entry columns, stone sills and wooden shutters.
   box(x+k*(w*.5+.195),h*.5,front-.41,.15,h,.16,0x575448)
   box(x+k*1.18,1.45,front+1.58,.16,2.89,.16,0x4f4636)
   for(let n=0;n<Math.ceil(h/3)-1;n++){
    let y=2.39+n*2.394,u=x+k*w*.293
    box(u,y-.66,front+.21,2.12,.13,.41,0xc4b8a1)
    for(let side of [-1,1]){
     box(u+side*1.1,y,front+.1,.32,1.24,.115,0x51544d)
     box(u+side*.45,y,front+.193,.783,.076,.09,0x78624f)
    }
   }
   let side=x+k*(w*.5+1.92)
   for(let j=0;j<4;j++){
    const a=z-d*.5-1.4+j*(d+1)/3
    if(hill(side,a)>.27||bank(side,a)<6)continue
    box(side,.57,a,.14,1.19,.14,0x594c38)
    if(j<3)for(let off of [.37,.94])box(side,off,a+(d+1)/6,.121,.16,(d+1)/3,0x907455)
   }
  }
  const a=x+w*.38,b=z-d*.38
  part(drum,a,h+2.06,b,.068,3.96,.068,0x4c4941)
  for(let i=0;i<3;i++)box(a,h+3.37+i*.26,b,1.41-i*.18,.067,.064,0x484943)
  box(x,2.47,front+.4,.41,.24,.19,0xffd477)
 }
}
