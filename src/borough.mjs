import * as T from 'three'
import {catalog,point,key,size,pitch} from './town.mjs'
const cube=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(.5,.5,1,16),cap=new T.ConeGeometry(.5,1,16),bush=new T.IcosahedronGeometry(.5,1)
const asphalt=0x42484c,cream=0xf3dfad,tile=0xae4930,glass=0x284453,steel=0x62747c,brick=0xb95638,trim=0xe8e3cc,dark=0x303c42,amber=0xffbd51,slate=0x405563
const growth={value:1}
const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.86})
mat.onBeforeCompile=s=>{
 s.uniforms.growing=growth
 s.vertexShader='uniform float growing;attribute float crop;varying vec3 localP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalP=position; if(crop>.5){float maturity=smoothstep(0.,.8,growing);transformed.y=.3+(position.y-.3)*(.3+.7*maturity);vColor.rgb=mix(vec3(.14,.28,.032),vColor.rgb,maturity);}')
 s.fragmentShader='varying vec3 localP;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 gr=floor(localP*9.);
 float grain=fract(sin(dot(gr,vec3(7.143,31.715,55.23)))*4315.1);
 diffuseColor.rgb*=.88+.18*grain;`)
}
const cache=new Map()
function geometry(id,variant){
 const plants=[],trees=[]
 let crop=0
 const positions=[],normals=[],colors=[],obj=new T.Object3D(),p=new T.Vector3(),n=new T.Vector3(),rgb=new T.Color()
 let seed=variant*199+735
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function part(x,y,z,w,h,d,c,g=cube,rz=0,rx=0,ry=0){
  obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,ry,rz);obj.updateMatrix()
  rgb.set(c)
  const a=g.attributes
  for(let i=0;i<(g.index||a.position).count;i++){
   const j=g.index?g.index.array[i]:i
   p.fromBufferAttribute(a.position,j).applyMatrix4(obj.matrix)
   n.fromBufferAttribute(a.normal,j).applyQuaternion(obj.quaternion)
   const ao=(.76+.24*Math.min(1,p.y*.9))*(.87+.23*a.position.getY(j))
   plants.push(crop);positions.push(p.x,p.y,p.z);normals.push(n.x,n.y,n.z);colors.push(rgb.r*ao,rgb.g*ao,rgb.b*ao)
  }
 }
 function tree(x,z,h){
  part(x,h*.33,z,.23,h*.65,.23,0x654937,cylinder)
  trees.push([x,z,h*1.42,r()])
 }
 function lamp(x,z){
  part(x,1.9,z,.11,3.8,.11,dark);part(x,.55,z,.25,1,.25,steel)
  part(x,3.9,z,.42,.48,.42,0xffdf8c);part(x,4.23,z,.68,.29,.68,dark,cap)
 }
 function gable(x,y,z,w,d,c){
  for(const side of [-1,1]){
   part(x+w*.25*side,y+w*.11,z,w*.573,.24,d,c,cube,-side*.42)
   for(let i=0;i<7;i++)part(x+w*side*(i+.5)/14,y+w*(7-i-.5)*.0318+.15,z,.12,.12,d,c===tile?0xd57747:steel)
  }
  for(let i=0;i<8;i++)part(x,y+i*w*.027,z,w*(1-i/8),.32,d-.76,cream)
  part(x,y+w*.225,z,.36,.26,d,c)
 }
 function windows(x,y,z,w,d,num){
  for(let s of [-1,1]){
   for(let j=0;j<num;j++){
    const u=x+w*((j+.5)/num-.5),v=z+s*(d/2+.045)
    part(u,y,v,1.46,1.66,.16,trim);part(u,y,v+s*.09,1.19,1.39,.09,r()<.21?amber:glass)
    part(u,y,v+s*.18,.075,1.41,.07,cream);part(u,y-.86,v,1.7,.15,.5,trim)
   }
   for(let j=-1;j<=1;j++)part(x+s*(w/2+.03),y,z+j*d*.31,.14,1.56,1.34,glass)
  }
 }
 function silo(x,z,h,w,c){
  part(x,h*.5,z,w,h,w,c,cylinder)
  for(let j=0;j<5;j++)part(x,.46+(h-.9)*j/4,z,w+.16,.16,w+.16,steel,cylinder)
  part(x,h+.68,z,w+.32,1.55,w+.32,slate,cap)
  part(x,h*.5,z+w*.5,.46,h,.21,dark)
  for(let j=1;j<h;j+=.54)part(x,j,z+w*.5+.11,.52,.09,.08,trim)
 }
 function shed(x,z,w,d,h,c,roof){
  part(x,h/2,z,w,h,d,c);part(x,.57,z,w+.21,.8,d+.24,steel)
  for(let s of [-1,1]){
   for(let j=-2;j<=2;j++)part(x+w*.5*s,h*.49,z+j*d*.23,.24,h,.21,trim)
   part(x+s*(w*.5-.36),h*.5,z+d*.5,.3,h,.32,trim)
  }
  part(x,h*.38,z+d*.5,w*.55,h*.76,.25,asphalt)
  for(let j=0;j<6;j++)part(x,.65+j*h*.11,z+d*.5+.15,w*.52,.12,.1,steel)
  part(x,h*.8,z+d*.5+.19,w*.5,.21,.34,amber)
  gable(x,h,z,w+.82,d+.92,roof)
 }
 function stack(x,z,h){
  part(x,h/2,z,1.9,h,1.9,brick,cylinder)
  for(let j=1;j<=3;j++)part(x,h-j*1.9,z,1.98,1,1.98,trim,cylinder)
  part(x,h,z,2.2,.5,2.2,dark,cylinder)
  part(x,h/2,z+.96,.32,h,.23,steel)
  for(let j=1;j<h;j+=.48)part(x,j,z+1.11,.45,.084,.15,trim)
 }
 const {w=1,d=1}=catalog[id]||{},a=w*pitch/2,b=d*pitch/2
 if(id==='grove'){
  for(let j=0;j<7;j++)tree((r()-.5)*12,(r()-.5)*12,4+r()*8)
 }else if(id==='truck'){
  part(0,.76,0,1.7,.46,4,dark);part(0,1.29,1.46,1.75,1.11,1.25,brick)
  part(0,1.82,1.45,1.78,.64,1.27,glass);part(0,2.2,1.42,1.86,.18,1.4,cream)
  part(0,1.48,-.64,1.86,1.24,2.68,0xd8af68)
  for(const x of [-.84,.84])for(const z of [-1.3,1.38])part(x,.58,z,.4,.84,.84,dark,cylinder,1.57)
 }else if(id==='road'){
  part(0,.13,0,7.6,.21,7.6,asphalt)
  for(let j=0;j<4;j++){
   const x=[0,1,0,-1][j],z=[-1,0,1,0][j]
   if(variant&(1<<j)){
    if([7,11,13,14,15].includes(variant)){
     for(let stripe=-3;stripe<=3;stripe++)
      part(x*4.67+z*stripe*.82,.254,z*4.67+x*stripe*.82,x?1.17:.37,.04,x?.37:1.17,trim)
    }
    part(x*5.9,.13,z*5.9,x?4.22:7.6,.21,x?7.6:4.22,asphalt)
    part(x*6,.244,z*6,x?2.7:.115,.03,x?.115:2.7,cream)
    for(let s of [-1,1]){
     part(x*5.9+s*z*3.87,.24,z*5.9+s*x*3.87,x?4.22:.42,.28,x?.42:4.22,trim)
     part(x*5.9+s*z*3.25,.25,z*5.9+s*x*3.25,x?4.22:.12,.04,x?.12:4.22,trim)
    }
   }else part(x*5.83,.13,z*5.83,x?4:7.7,.18,x?7.7:4,0xaaa48e)
  }
  for(const x of [-1,1])for(const z of [-1,1]){
   part(x*6,.15,z*6,3.9,.19,3.9,0x78843e)
   if(x===z&&x===1)lamp(x*5,z*5)
   else if(x===z||variant===10&&z<0)tree(x*6,z*6,4.1+r())
   else part(x*6,.43,z*6,2.9,.69,2.9,0x607836,bush)
  }
 }else if(['home','flat','hall','market'].includes(id)){
  part(0,.14,0,a*2-.4,.24,15.6,0x839043)
  part(0,.26,4,3,.14,8,0xd5c6a1)
  for(let s of [-1,1]){
   part(s*(a-.55),.64,0,.48,.96,14.7,0x46642c)
   part(s*(a/2+.78),.53,7.33,a-2.1,.67,.43,0x536a31)
   tree(s*(a-1.9),4.95,4.8+r()*2)
  }
  const hall=id==='hall',flat=id==='flat',market=id==='market',h=flat?13:hall?9:4.5,wide=hall?21:flat?10:8.6
  part(0,h/2,-1,wide,h,8.5,hall?trim:variant===1?0xd9a877:cream)
  for(let j=0;j<Math.floor(h/3);j++){
   part(0,.6+3*j,-1,wide+.28,.37,8.82,j?trim:steel)
   windows(0,2.48+3*j,-1,wide,8.5,hall?8:flat?4:3)
  }
  gable(0,h,-1,wide+.83,9.6,hall||variant===1?slate:tile)
  part(0,1.54,3.51,1.66,2.61,.4,0x734735);part(0,3.05,3.98,2.54,.19,1.74,slate)
  if(!hall&&!market){
   for(let j=0;j<5;j++){
    part(-3.2+j*1.6,.64,3.51,.52,.52,.52,variant?tile:amber,bush)
    part(-2.1+j*1.13,.41,6.55,.84,.09,.65,trim)
   }
   for(let side of [-1,1])for(let j=0;j<4;j++)
    part(side*2.7,.74,5.32+j*.44,1.81,.78,.5,0x5c762f,bush)
   if(flat)for(let level of [3,6,9])for(let sign of [-1,1]){
    part(sign*2.6,level+1,3.87,4.2,.26,1.47,trim)
    part(sign*2.6,level+1.68,4.57,4.2,.87,.15,steel)
   }
  }
  part(-2.38,h+1.14,-3.52,.88,3,.95,brick)
  if(hall){
   for(let i=-2;i<=2;i++)part(i*2,4,4.91,.73,8,.73,trim,cylinder)
   part(0,8,4.26,11,.53,3.1,steel)
   part(0,11,0,4,9,4,trim);part(0,17,0,6,4,6,slate,cap)
   part(0,13,2.1,2,.25,2,dark,cylinder,0,1.57)
  }
  if(market)for(let j=-4;j<=4;j++){
   part(j,3.36,4.86,.99,.23,3.4,j%2?trim:tile,cube,0,.22)
   part(j,.78,5.49,.98,1.13,1.33,j%2?0xbf883e:0x81552f)
   part(j,1.44,5.49,.9,.38,1.26,[0xee8732,0x849623,0xb53823][(j+4)%3],bush)
  }
 }else if(['wheat','corn','veg','cow','hen'].includes(id)){
  const big=w===2,animal=id==='cow'||id==='hen'
  part(0,.18,0,2*a-.29,.24,2*b-.29,animal?0x839143:0x86603b)
  for(let s of [-1,1]){
   for(let i=-a+1;i<a;i+=3){
    part(i,.89,(a-.62)*s,.19,1.4,.19,cream);part((a-.62)*s,.89,i,.19,1.4,.19,cream)
   }
   for(let y of [.74,1.31]){
    part(0,y,(a-.62)*s,2*a-.8,.12,.14,cream)
    part((a-.62)*s,y,0,.14,.12,2*a-.8,cream)
   }
  }
  if(big){
   shed(-9,-9,8,8,5,brick,slate);silo(-2,-10,7,4,trim)
   tree(-13,-2,6);tree(13,13,6)
  }else if(animal)shed(-2,-3,6,5,3,cream,tile)
  if(big){
   part(-6,1,-3,2.3,1.15,2,0x4b773b)
   part(-6.6,1.92,-3,1.38,1.34,1.84,glass);part(-6.6,2.72,-3,1.58,.22,2.04,trim)
   part(-4.9,1.28,-3,1.56,.81,1.62,0x4b773b)
   for(let i of [-1,1])for(let j of [-1,1]){
    const w=i===1?.93:1.63
    part(-5.9+i,.37+w*.5,-3+j*.97,w,.48,w,dark,cylinder,0,1.57)
    part(-5.9+i,.37+w*.5,-3+j*1.23,w*.57,.15,w*.57,amber,cylinder,0,1.57)
   }
  }
  if(animal)for(let j=0;j<13;j++){
   const x=(r()-.5)*(2*a-5),z=1+r()*(b-3),s=big?1:.35
   part(x,1.1*s+.36,z,1.24*s,1.21*s,2.16*s,j%3?trim:0x755138)
   part(x,1.5*s+.36,z+s,1*s,s,s,big?dark:tile)
   for(let k of [-1,1])for(let l of [-1,1])part(x+l*.41*s,.62*s+.33,z+k*.79*s,.23*s,1*s,.26*s,dark)
   if(big)part(x,1.71*s+.35,z-.22,.88,.15,.62,dark,bush)
  }else{
   crop=1
   const color=id==='corn'?[0x78912d,0xaabb36]:big?[0xd7982e,0xffcf58]:[0x52862c,0x88ae35]
   for(let x=1.65-a;x<a-1.4;x+=1.28){
    const low=x<1&&big?-2:1.52-b
    for(let z=low;z<b-2;z+=1.64){
     const h=(id==='corn'?1.8:big?1.05:.62)+r()*.32
     part(x,.3+h*.5,z,1,h,1.6,color[0])
     part(x+.2*r(),.3+h,z,1.12,.38,1.84,r()<.82?color[1]:color[0],bush)
    }
   }
  }
 }else{
  part(0,.16,0,2*a-.24,.29,2*b-.24,0x918d7e)
  for(let s of [-1,1])part(0,.32,(b-.49)*s,a*2-.93,.1,.15,amber)
  lamp(a-1,b-1)
  if(id==='air'){
   part(0,.34,7,46,.21,12,asphalt)
   for(let i=-21;i<=21;i+=4)part(i,.46,7,2,.04,.24,trim)
   for(let x of [-16,-2])shed(x,-7,12,11,6,steel,slate)
   part(16,5,-8,4,10,4,trim);part(16,10,-8,6,2,6,glass);part(16,11.3,-8,6.4,.55,6.4,brick)
   part(5,1.2,7,10,.89,1.4,trim);part(4,1.3,7,4,.44,8,steel,cube,0,0,.22)
   part(1,2,7,2,1.6,.36,brick)
  }else if(id==='gun'){
   for(let i=0;i<4;i++)part(0,.65+i,0,11-i,1.2,11-i,i===2?brick:dark,cylinder)
   part(0,5,0,6,3,6,steel)
   for(let x of [-1.6,1.6])part(x,6,3,1,1,8,dark,cube,0,-.24)
  }else if(id==='silo'||id==='water'){
   for(let x of [-3.42,3.42])silo(x,-2.34,id==='water'?8:11,5.8,id==='water'?0x7fabb0:trim)
   shed(-2,4,7,4,3,cream,slate)
  }else{
   const military=catalog[id].category===3,heavy=['power','mill','tank'].includes(id)
   shed(heavy?-6:-1.9,-1,heavy?14:8.3,10,heavy?7:5,military?steel:brick,military?tile:slate)
   for(let i=0;i<5;i++){
    const x=i*.82-a+1
    part(x,.34,5.67,.38,.04,2.1,amber,cube,0,0,.38)
   }
   for(let j=0;j<4;j++)part(a-1.18,.58+Math.floor(j/2)*.78,4.2+j%2*.87,.86,.72,.84,0xbc8d51)
   if(heavy){
    for(let x of [5,11]){
     if(id!=='tank'){stack(x,-4,16);silo(x,2,6,4.84,id==='mill'?steel:trim)}
     else shed(x,-.7,5,9,5,slate,steel)
    }
   }else if(id==='mine'||id==='quarry'||id==='wood'){
    for(let i=0;i<13;i++)part(4+r()*2,.6+r()*2,r()*10-5,2,1.85,id==='wood'?5:2.6,id==='mine'?0x4c4343:id==='wood'?0xac7340:0xb8afa5,id==='wood'?cylinder:bush,0,1.57)
    if(id==='wood')for(let j=0;j<3;j++)tree(-6+j*4,-6.6,6+r()*3)
    if(id==='mine'){
     for(let x of [3,6])part(x,5,0,.44,10,.44,dark)
     part(4.5,10,0,5,.53,4,brick)
    }
   }else if(id==='food')silo(4.58,-2,6,4,trim)
   else{
    for(let i=0;i<3;i++)part(4.5,1.29,i*3.6-4,3,2,3,id==='army'?0x576339:id==='repair'?amber:0x997449)
    if(id==='camp')for(let j=-1;j<=1;j++)tree(6,j*4,4.8)
    if(military){part(-6,5,6,.13,10,.13,steel);part(-4.45,9,6,3,1.84,.1,brick)}
   }
  }
 }
 const geo=new T.BufferGeometry()
 for(const [name,arr] of [['position',positions],['normal',normals],['color',colors]])geo.setAttribute(name,new T.Float32BufferAttribute(arr,3))
 geo.userData.trees=trees;geo.setAttribute('crop',new T.Float32BufferAttribute(plants,1))
 geo.computeBoundingSphere()
 return geo
}
function mesh(id,v=0){
 const tag=id+v
 if(!cache.has(tag))cache.set(tag,geometry(id,v))
 const o=new T.Mesh(cache.get(tag),mat)
 o.castShadow=o.receiveShadow=true
 return o
}


export function thumbnails(gpu){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,150)
 const sun=new T.DirectionalLight(0xffefcd,3)
 sun.position.set(-4,8,6);scene.add(new T.HemisphereLight(0xe2f2ff,0xbd9779,1.7),sun)
 const images={}
 gpu.setSize(200,112,false)
 for(const c of Object.values(catalog)){
  if(c.id==='road')continue
  const m=mesh(c.id),v=m.geometry.boundingSphere.center
  scene.add(m)
  const h=Math.max(10.8,6.3*Math.max(c.w,c.d)+3.7)
  Object.assign(cam,{left:-h*1.8,right:h*1.8,top:h,bottom:-h})
  cam.position.set(24,36,52).add(v);cam.lookAt(v);cam.updateProjectionMatrix()
  gpu.render(scene,cam);images[c.id]=gpu.domElement.toDataURL()
  scene.remove(m)
 }
 return images
}
function locate(o,b){
 const [w,d]=size(b),p=point(b.x+(w-1)/2,b.z+(d-1)/2)
 o.position.set(p.x,0,p.z);o.rotation.y=b.rot*Math.PI/2
}
export function township(world,canopy){
 const leaves=[canopy(1),canopy(2),canopy(3)],instances=[]
 const group=new T.Group(),lines=[],cars=[],blocks=new T.Group()
 world.add(group);group.add(blocks)
 for(let j=-4;j<0;j++){
  const o=mesh('road',5);locate(o,{x:0,z:j,rot:0,id:'road'});group.add(o)
 }
 const P=(x,z)=>{const p=point(x,z);return new T.Vector3(p.x,.49,p.z)}
 for(let x=-4.5;x<=16.5;x++)lines.push(P(x,-.5),P(x,18.5))
 for(let z=-.5;z<=18.5;z++)lines.push(P(-4.5,z),P(16.5,z))
 const grid=new T.LineSegments(new T.BufferGeometry().setFromPoints(lines),new T.LineBasicMaterial({color:0xffedbc,transparent:true,opacity:.54}))
 const tile=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({transparent:true,opacity:.42,depthTest:false,depthWrite:false}))
 tile.renderOrder=20
 const ghost=new T.Mesh(cube,new T.MeshBasicMaterial({transparent:true,opacity:.65,vertexColors:true}))
 group.add(grid,tile,ghost)
 function hint(b,bad=false,build=false){
  grid.visible=build;tile.visible=!!b;ghost.visible=!!b&&build&&!bad
  if(!b)return
  const [w,d]=size(b),p=point(b.x+(w-1)/2,b.z+(d-1)/2)
  tile.position.set(p.x,.44,p.z);tile.scale.set(pitch*w-.23,.15,pitch*d-.23)
  tile.material.color.set(bad?0xff3827:build?0x61ffac:0xffbf48)
  if(ghost.visible){ghost.geometry=mesh(b.id,b.id==='road'?15:0).geometry;locate(ghost,b);ghost.position.y=.38}
 }
 function rebuild(t,net){
  for(const o of instances)o.dispose()
  instances.length=0
  blocks.clear();cars.length=0
  for(let x=-4;x<17;x++)for(let z=0;z<19;z++){
   if(net.tiles.has(key(x,z))||Math.sin(x*12.4-z*29.3)<.15)continue
   if(x>=-2&&x<=11&&z>=2&&z<=10)continue
   const grove=mesh('grove',Math.abs(x+z)%4)
   locate(grove,{id:'home',x,z,rot:0});blocks.add(grove)
  }
  for(const b of t.plots){
   let v=0
   if(b.id==='road'){
    for(const [i,[x,z]] of [[0,-1],[1,0],[0,1],[-1,0]].entries())if(net.tiles.get(key(b.x+x,b.z+z))?.id==='road')v|=1<<i
    if(b.z===0&&b.x===0)v|=1
   }else if(b.id==='home')v=Math.abs(b.x+b.z)%2
   const o=mesh(b.id,v);locate(o,b);blocks.add(o)
   o.scale.y=1+.17*(b.lv-1)
   if(b.id==='road'||!net.links.has(b)||cars.length>=7||!catalog[b.id].make)continue
   const route=[]
   for(let a=net.links.get(b);a;a=net.roads.get(a))route.push(point(a.x,a.z))
   if(route.length>3){
    const car=mesh('truck');blocks.add(car);cars.push({car,route})
   }
  }
  const foliage=[[],[],[]]
  for(const item of blocks.children)for(const [x,z,h,r] of item.geometry.userData.trees){
   const v=new T.Vector3(x,0,z).applyQuaternion(item.quaternion).add(item.position)
   const matrix=new T.Matrix4().makeRotationY(r*6).scale(new T.Vector3(h*.86,h,h*.86)).setPosition(v)
   foliage[r<.35?0:r<.84?1:2].push(matrix)
  }
  foliage.forEach((arr,i)=>{
   if(!arr.length)return
   const o=new T.InstancedMesh(...leaves[i],arr.length)
   arr.forEach((v,j)=>o.setMatrixAt(j,v))
   o.castShadow=true;blocks.add(o);instances.push(o)
  })
 }
 function animate(t,phase=1){
  growth.value=phase
  cars.forEach(({car,route},i)=>{
   const n=route.length-1,k=(t*.52+3.47*i)%(n*2),u=k<n?k:2*n-k
   const index=Math.min(n-1,Math.floor(u)),a=route[index],b=route[index+1],sign=k<n?1:-1
   const angle=Math.atan2((b.x-a.x)*sign,(b.z-a.z)*sign)
   car.rotation.y=angle
   car.position.set(a.x+(b.x-a.x)*(u-index)+Math.cos(angle)*1.46,.27,a.z+(b.z-a.z)*(u-index)-Math.sin(angle)*1.46)
  })
 }
 hint(null)
 return {hint,rebuild,animate}
}
