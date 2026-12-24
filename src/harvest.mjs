import * as T from 'three'
import {phaseOf} from './economy.mjs'

const clock={value:0},stepTime={value:0},stages=new Map()
const deform=`
 if(crop>.5){
  float f=(season+stepTime)*.25;
  float h=smoothstep(.0,.72,f);
  float ripeness=smoothstep(.38,.82,f);
  transformed.y=.33+(position.y-.33)*(.158+.842*h);
  transformed.x+=max(0.,transformed.y-.41)*(.05*sin(clock*1.8+position.z*.6+position.x*.48)+.024*cos(clock*3.7+position.x));
  #ifdef USE_COLOR
   float lightness=smoothstep(.38,2.24,position.y);
   vec3 green=mix(vec3(.043,.115,.022),vec3(.39,.59,.086),lightness);
   vColor.rgb=mix(green,vColor.rgb,ripeness)*(.81+.23*lightness+.06*cos(position.z+position.x*.43));
  #endif
 }
`
// The field and its shadow use the same deformation. Share materials across plots.
function materials(base,stage,stopped){
 const key=base.uuid+':'+(stage+(stopped?4:0))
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
  m.customProgramCacheKey=()=>m===surface?'field-surface'+base.customProgramCacheKey():'field-shadow'
 }
 const pair={surface,shadow};stages.set(key,pair);return pair
}
export function grow(fields,t,phase,base){
 clock.value=t;stepTime.value=phase
 for(const {o,b,stopped} of fields){
  const m=materials(o.geometry.userData.finish||base,phaseOf(b),stopped)
  o.material=m.surface;o.customDepthMaterial=m.shadow
 }
}

const stem=new T.CylinderGeometry(.19,.5,1,3,1,true)
const grain=new T.OctahedronGeometry(.5),bud=new T.IcosahedronGeometry(.5,0),roll=new T.CylinderGeometry(.5,.5,1,16)
// Folded blades arch away from the stalk. A double winding keeps both sides
// visible under the same front-sided material as the barn.
const blade=new T.BufferGeometry()
blade.setAttribute('position',new T.Float32BufferAttribute([
 0,0,0, .41,.63,-.5, .54,.77,0, .41,.63,.5, 1,.4,0
],3))
blade.setIndex([0,1,2,0,2,3,1,4,2,2,4,3,2,1,0,3,2,0,2,4,1,3,4,2])
blade.setAttribute('normal',new T.Float32BufferAttribute([-.72,.69,0,-.26,.78,-.57,-.2,.98,0,-.26,.78,.57,.5,.866,0],3))

export function beds(id,part,r,plant){
 const veg=id==='veg',flax=id==='flax',corn=id==='corn'
 const rows=veg?8:corn?16:20
 const stride=(veg?12.8:28.12)/rows
 for(let i=0;i<rows;i++){
  const x=(i-(rows-1)/2)*stride
  const lo=veg?-6.04:x<1.42?-.82:-13.78
  const end=veg?6.08:13.81,mid=(lo+end)*.5,len=end-lo
  part(x,.37,mid,stride*.87,.195,len,i%3?0x87512d:0x9e6536)
  part(x-stride*.45,.357,mid,.14,.122,len,0x55311e)
  if(i%4===1)part(x+stride*.494,.345,mid,.125,.087,len,0x517675)
  plant(1)
  for(let z=lo+.52;z<end-.31;z+=veg?1.28:corn?.95:.56){
   // Cross paths leave broad strips of exposed soil between planted sections.
   if(!veg&&Math.abs(z-6.23)<.73)continue
   if(veg){
    const u=x+(r()-.5)*.18
    for(let j=0;j<6;j++){
     const t=j*1.047
     part(u+Math.cos(t)*.32,.69,z+Math.sin(t)*.32,.85,.42+r()*.26,.54,j%2?0x4b813d:0x70a549,bud,.51,0,-t)
    }
    part(u,.93,z,.82,.77,.81,i%3===0?0xf48a29:i%3===1?0xc8d669:0x8fbf50,bud,.31)
    continue
   }
   const swell=.13*Math.cos(z*.89+x*.53)+.08*Math.sin(x*1.63-z*.37)
   for(const k of [-1,1]){
    const a=x+k*stride*(.114+r()*.119),v=z+.29*(r()-.5)
    const h=(corn?2.39:flax?1.03:1.42)+swell+r()*.46
    const t=r()*Math.PI*2
    if(corn){
     part(a,.41+h*.5,v,.24,h,.27,0x667931,stem)
     for(let j=0;j<5;j++){
      part(a,.41+h*(.18+j*.141),v,.88-j*.046,.85,.57-j*.032,
       [0x3d672e,0x528734,0x709332,0x8aab3e,0xa7b744][j],blade,.06*j,0,t+j*2.68)
     }
     part(a+.158,.41+h*.69,v,.36,.87,.34,0xffbd32,bud,-.31)
     part(a,.43+h,v,.26,.55,.31,0xe7b95b,grain,.17)
    }else if(flax){
     part(a,.39+h*.5,v,.68,h,.83,r()>.5?0x578446:0x699c59,stem,0,0,t)
     part(a,.32+h,v,.57,.51,.56,0x649c63,grain)
     part(a,.56+h,v,.59,.33,.53,[0x788bf6,0xaea4fc,0x5264d4,0xb4bcff][i%2+Math.floor(r()*3)],bud,.25,0,t)
    }else{
     const lean=.14*Math.sin(v*.46+a*.21)+.25*(r()-.5)
     const top=a-Math.sin(lean)*h
     part((a+top)*.5,.39+h*.5,v,.65,h,.69,i%3?0xc98d2c:0xb97926,stem,lean,0,t)
     part(a,.39+h*.33,v,.48,h*.89,.63,0xe0ad35,grain,-k*.41)
     const gold=r()>.35+swell?0xffd359:0xf3ac32
     for(let j=0;j<5;j++){
      const sign=j%2?1:-1
      part(top+.061*sign-(j-2)*lean*.114,h+.19+j*.121,v,.197,.345,.24,j%2?gold:0xffd57b,grain,lean-sign*.45)
     }
     for(const s of [-1,1])part(top+.082*s-.27*lean,h+.822,v,.035,.464,.039,0xffe59f,stem,lean-s*.256)
     if(r()>.5)part(top-.094,h+.77,v,.17,.52,.16,0xffe8a1,stem,lean+.19)
    }
   }
  }
  plant(0)
 }
 if(!veg){
  part(0,.478,6.23,28.66,.04,1.09,0xc29158)
  for(const z of [6,6.54])part(0,.503,z,28.7,.023,.15,0x97653d)
  // Three bound round bales, with the end grain facing the yard.
  for(const [x,y] of [[-13.26,1.16],[-11.55,1.16],[-12.4,2.58]]){
   part(x,y,-3.47,1.62,1.91,1.62,0xd49a39,roll,0,Math.PI/2)
   for(const k of [-1,1]){
    part(x,y,-3.47+k*.59,1.67,.094,1.67,0x925b28,roll,0,Math.PI/2)
    part(x,y,-3.47+k*.96,1.26,.037,1.26,0xebb754,roll,0,Math.PI/2)
    part(x,y,-3.47+k*.99,.54,.042,.54,0xc48836,roll,0,Math.PI/2)
   }
  }
 }
}
