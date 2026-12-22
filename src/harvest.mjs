import * as T from 'three'
import {phaseOf} from './economy.mjs'

const clock={value:0},stepTime={value:0},stages=new Map()
const deform=`
 if(crop>.5){
  float f=(season+stepTime)*.25;
  float h=smoothstep(.015,.77,f);
  float ripeness=smoothstep(.38,.82,f);
  transformed.y=.33+(position.y-.33)*(.036+.964*h);
  transformed.x+=max(0.,transformed.y-.41)*(.05*sin(clock*1.8+position.z*.6+position.x*.48)+.024*cos(clock*3.7+position.x));
  #ifdef USE_COLOR
   vColor.rgb=mix(vec3(.085,.244,.035),vColor.rgb,ripeness);
  #endif
 }
`
// The field and its shadow use the same deformation. Share materials across plots.
function materials(base,stage,stopped){
 const key=stage+(stopped?4:0)
 if(stages.has(key))return stages.get(key)
 const surface=base.clone(),shadow=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
 for(const m of [surface,shadow]){
  m.onBeforeCompile=s=>{
   if(m===surface)base.onBeforeCompile(s)
   s.uniforms.season={value:stage}
   s.uniforms.clock=clock
   s.uniforms.stepTime=stopped?{value:0}:stepTime
   const header='attribute float crop; uniform float season,clock,stepTime;\n'
   s.vertexShader=header+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+deform)
  }
  m.customProgramCacheKey=()=>m===surface?'field-surface':'field-shadow'
 }
 const pair={surface,shadow};stages.set(key,pair);return pair
}
export function grow(fields,t,phase,base){
 clock.value=t;stepTime.value=phase
 for(const {o,b,stopped} of fields){
  const m=materials(base,phaseOf(b),stopped)
  o.material=m.surface;o.customDepthMaterial=m.shadow
 }
}

const stem=new T.CylinderGeometry(.12,.5,1,3,1,true)
const ear=new T.IcosahedronGeometry(.5,0),roll=new T.CylinderGeometry(.5,.5,1,16)
export function beds(id,part,r,plant){
 const big=id!=='veg',flax=id==='flax',corn=id==='corn'
 const straw=flax?0x729653:corn?0x86a23e:0xc3933b
 const rows=big?22:9
 for(let i=0;i<rows;i++){
  const x=(i-(rows-1)/2)*(big?1.28:1.36),lo=big?(x<1.75?-1.26:-14.31):-6.56
  const end=big?14.42:6.42,mid=(lo+end)*.5,len=end-lo
  part(x,.355,mid,1.02,.16,len,i%3?0x71462b:0x825633)
  part(x-.52,.36,mid,.11,.116,len,0x4a321c)
  if(i%5===1)part(x+.62,.336,mid,.167,.046,len,0x526761)
  plant(1)
  for(let z=lo+.37;z<end-.27;z+=big?.61:.83){
   if(!big){
    const green=z<0?0x578a37:0x689d46
    for(let j=0;j<4;j++)part(x+(j%2-.5)*.41,.62,z+(.5-Math.floor(j/2))*.32,.59,.54+r()*.34,.56,green,ear,r())
    part(x,.85,z,.46,.47,.44,i%2?0xb0be49:0xce6b26,ear)
    continue
   }
   for(let k of [-1,1]){
    const a=x+k*(.21+r()*.14),v=z+.19*(r()-.5),h=(corn?1.95:flax?.93:1.18)+r()*.44,w=.38+.18*r()
    part(a,.34+h*.5,v,w,h,.7,straw,stem,(r()-.5)*.28,0,r()*2)
    if(corn){
     for(let j of [-1,1])part(a+j*.219,.37+h*.57,v,.32,h*.52,.51,j>0?0x668029:0x73933a,stem,-j*.55)
     part(a,.4+h,v,.16,.46,.18,0xd0a34b,stem)
    }else{
     part(a,h+.36,v,flax?.51:.29,flax?.38:.65,.41,flax?(r()>.24?0x898ce5:0xb8b8eb):(r()>.21?0xf0c350:0xcf9c34),ear,(r()-.5)*.39)
    }
   }
  }
  plant(0)
 }
 if(big)for(let j=0;j<3;j++){
  const x=-12.94+j*1.86
  part(x,1.09,-3.56,1.52,1.42,1.52,0xc59547,roll,0,1.57)
  for(let k of [-1,1])part(x,1.09,-3.56+k*.45,1.56,.061,1.56,0x7a562a,roll,0,1.57)
 }
}
