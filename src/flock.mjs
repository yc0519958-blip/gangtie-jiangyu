// Positions are in the pasture's local coordinates. Keep the ramp, tractor,
// feed shed, hedges and fence outside the area swept by a turning animal.
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const tau=2*Math.PI
function random(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
export const ranges={hen:[-6.07,6.07,.95,5.61],cow:[-12.9,12.9,.51,12.08]}
export function flock(id,seed){
 const big=id==='cow',r=random(seed),[left,right,back,front]=ranges[id]
 const stock=[],count=big?12:15
 const step=1/60
 let feedLeft=0,clock=0,remainder=0
 function choose(b){
  for(let j=0;j<10;j++){
   b.tx=left+r()*(right-left)
   b.tz=back+r()*(front-back)
   if(Math.hypot(b.tx-b.x,b.tz-b.z)>(big?4:2))break
  }
  b.duration=(big?5:2)+r()*(big?7:4)
  b.intent='walk'
 }
 function rest(b,eat){
  b.intent=eat?'eat':'look'
  b.duration=(eat?1.6:.55)+r()*(big?3:1.62)
 }
 for(let i=0;i<count;i++){
  const chick=!big&&i>=12,rooster=!big&&i===1
  const size=(chick?.5:rooster?1.14:big&&i>=10?.69:1)*(.88+r()*.115)
  const cols=big?4:5
  const x=(i%cols-(cols-1)*.5)*(big?6.1:2.53)+(r()-.5)*.64
  const z=(big?1.51:1.28)+Math.floor(i/cols)*(big?4.64:1.91)+r()*.38
  const b={x,z,size,radius:size*(big?1.57:.589),angle:r()*tau,step:r()*tau,
   style:big?(i>=10?'calf':i%3?'dairy':'brown'):chick?'chick':rooster?'rooster':i%3?'white':'rust',
   phase:r()*tau,gait:0,neck:0,pace:(big?.94:1.17)*(.79+r()*.41)}
  choose(b)
  if(i%3===0)rest(b,true)
  stock.push(b)
 }
 function feed(){
  feedLeft=10
  stock.forEach((b,i)=>{
   const a=i*2.39996,d=(big?2.2:.86)*Math.sqrt(i+.25)
   b.tx=clamp(Math.cos(a)*d,left,right)
   b.tz=clamp((big?5.85:3.26)+Math.sin(a)*d*(big?.71:.59),back,front)
   b.intent='come';b.duration=8.4+r()*1.5
  })
 }
 function tick(){
  clock+=step;feedLeft=Math.max(0,feedLeft-step)
  for(const b of stock){
   b.duration-=step
   const moving=b.intent==='walk'||b.intent==='come'
   let speed=0
   if(moving){
    let dx=b.tx-b.x,dz=b.tz-b.z
    const distance=Math.hypot(dx,dz)
    // Once over the scattered food, stop to eat even when another
    // animal has reached the original target first.
    const onFood=b.intent==='come'&&feedLeft<8.65&&
     Math.hypot(b.x,(b.z-(big?5.85:3.26))/.64)<(big?6.7:2.65)
    if(onFood||distance<.16||b.duration<=0)rest(b,b.intent==='come'||r()<.78)
    else{
     dx/=distance;dz/=distance
     for(const o of stock)if(o!==b){
      const x=b.x-o.x,z=b.z-o.z,d=Math.hypot(x,z),gap=b.radius+o.radius
      if(d>0&&d<gap*1.55){
       const force=(1.55-d/gap)*1.96
       dx+=force*(x-.26*z)/d;dz+=force*(z+.26*x)/d
      }
     }
     const turn=Math.atan2(dx,dz)-b.angle,max=(big?1.27:3.9)*step
     b.angle+=clamp(Math.atan2(Math.sin(turn),Math.cos(turn)),-max,max)
     speed=b.pace*(b.intent==='come'?1.53:1)*Math.max(0,Math.cos(turn))*Math.min(1,distance*2.1)
    }
   }else if(b.duration<=0){
    if(feedLeft>0)rest(b,true)
    else choose(b)
   }
   const x=b.x,z=b.z
   b.x=clamp(x+Math.sin(b.angle)*speed*step,left,right)
   b.z=clamp(z+Math.cos(b.angle)*speed*step,back,front)
   // Hold position when another animal is in the way. Only advance the
   // foot cycle for actual ground travel, including when the herd is called.
   for(const o of stock)if(o!==b&&(b.x-o.x)**2+(b.z-o.z)**2<(b.radius+o.radius)**2){
    b.x=x;b.z=z;break
   }
   const travel=Math.hypot(b.x-x,b.z-z)
   b.step+=tau*travel/(b.size*(big?1.27:.682))
   b.gait+=(Math.min(1,travel/step*1.39)-b.gait)*.27
   b.neck+=((b.intent==='eat'?1:0)-b.neck)*(big?.07:.19)
  }
 }
 return {stock,feed,get time(){return clock},get feeding(){return feedLeft},
  advance(dt){
   remainder+=Math.max(0,dt)
   while(remainder>=step-1e-10){tick();remainder-=step}
  }}
}
