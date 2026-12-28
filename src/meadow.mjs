import * as T from 'three'

const fields=new Map()
let terrain
export function fieldTextures(t){terrain=t}
export function soil(shader){
 if(!terrain)return
 for(const key of ['turfD','earthD','turfN'])shader.uniforms[key]=terrain[key]
 shader.fragmentShader='uniform sampler2D turfD,earthD,turfN;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 if(facade.z>6.19 && facade.z<6.4){
  vec2 field=localP.xz+localP.y*vec2(.37,1.);
  vec2 rotated=mat2(.8,.6,-.6,.8)*field;
  float broad=texture2D(turfD,rotated*.055).g;
  float fine=texture2D(turfD,field*.209).g;
  float chalk=texture2D(earthD,rotated*.126).g;
  float coverageLevel=smoothstep(.19,.52,broad*.71+fine*.48-.192*chalk);
  vec3 earth=vec3(.228,.133,.059)*pow(max(.05,2.46*chalk),1.7);
  vec3 grass=mix(vec3(.194,.204,.046),vec3(.045,.103,.023),coverageLevel);
  float wear=1.-smoothstep(.14,.87,abs(field.x+1.43*sin(field.y*.51)+.77)+1.32*(broad-.38));
  float dirt=clamp(.64*wear+.68*step(.301,localP.y)+smoothstep(.49,.71,chalk+.32*(.45-fine)),0.,.94);
  diffuseColor.rgb=mix(earth,grass*pow(max(.15,2.56*fine),1.49),1.-dirt)*(.56+.44*smoothstep(.0,.29,localP.y));
  vec2 slopes=texture2D(turfN,field*.209).rg-.5;
  normal=normalize(normal+mat3(viewMatrix)*vec3(slopes.x,0.,slopes.y)*.67);
 }`)
}
// Separate grass from the building's baked occlusion volume. Each clump has
// a shaded root and a mixture of bent green and dry blades.
const green=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
green.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;')}
export function meadow(big){
 if(!fields.has(big)){
  let seed=big?24611:421
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const p=[],c=[],n=[]
  function blade(x,z,y,dx,dz,h,w,color){
   const u=dz*w,v=-dx*w
   p.push(x-u,y,z-v,x+u,y,z+v,x+dx*h*.55,y+h,z+dz*h*.55)
   const col=new T.Color(color)
   for(const a of [.47,.56,1.49]){
    n.push(dx*.21,.94,dz*.21)
    c.push(a*col.r,a*col.g,a*col.b)
   }
  }
  const width=big?15:7
  for(let i=0;i<(big?4600:1520);i++){
   const x=(r()*2-1)*width,z=(width+(big?4:0))*r()-(big?4:0)
   const border=width-Math.max(Math.abs(x),z)
   const lush=.5+.25*Math.sin(x*2+Math.sin(z*2))+.25*Math.sin(z*2.3+x*.64)
   if(border>1.25&&r()>lush*.88||Math.abs(x+1.43*Math.sin(z*.51)+.77)<.47)continue
   const h=(big?1:.68)*(border<1.2?.21+r()*.35:.055+lush*r()*.171)
   const color=[0x646d29,0x849039,0x9b943d,0x687733,0x445b22][Math.floor(r()*5)]
   for(let j=0;j<6;j++){
    const a=r()*6.28
    blade(x+r()*.24,z+r()*.24,.303,Math.sin(a),Math.cos(a),h*(.56+r()*.79),.014+r()*.016,color)
   }
   if(h>.185&&r()<.146){
    const tint=r()<.62?0xf4ecd2:0xe3ad2d
    blade(x,z,.305,0,1,h,.01,color)
    for(let j=0;j<5;j++)blade(x,z,.305+h,Math.cos(j*1.257)*2,Math.sin(j*1.257)*2,.044,.012,tint)
   }
  }
  const g=new T.BufferGeometry()
  for(const [name,values] of [['position',p],['color',c],['normal',n]])g.setAttribute(name,new T.Float32BufferAttribute(values,3))
  fields.set(big,g)
 }
 const mesh=new T.Mesh(fields.get(big),green)
 mesh.receiveShadow=true
 return mesh
}
