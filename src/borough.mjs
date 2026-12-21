import {workshops,livestock} from './crafts.mjs'
import {streetKit,surfacing,masonry,flags,boards} from './oldtown.mjs'
import {streetLife} from './residents.mjs'
import * as T from 'three'
import {catalog,point,key,size,pitch} from './town.mjs'
const cube=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(.5,.5,1,16),cap=new T.ConeGeometry(.5,1,16),bush=new T.IcosahedronGeometry(.5,1)
const asphalt=0x42484c,cream=0xf3dfad,tile=0xae4930,glass=0x284453,steel=0x62747c,brick=0xb95638,trim=0xe8e3cc,dark=0x303c42,amber=0xffbd51,slate=0x405563
const cropHead=new T.IcosahedronGeometry(.5,0)
const growth={value:1}
const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.86})
mat.onBeforeCompile=s=>{
 s.uniforms.growing=growth
 s.vertexShader='uniform float growing;attribute float crop;varying vec3 localP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalP=position; if(crop>.5){float maturity=smoothstep(0.,.8,growing);transformed.y=.3+(position.y-.3)*(.3+.7*maturity);vColor.rgb=mix(vec3(.14,.28,.032),vColor.rgb,maturity);}')
 s.fragmentShader='varying vec3 localP;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 gr=floor(localP*9.);
 float grain=fract(sin(dot(gr,vec3(7.143,31.715,55.23)))*4315.1);
 diffuseColor.rgb*=.88+.18*grain;`)
 surfacing(s)
}
const cache=new Map()
function geometry(id,variant){
 const plants=[],trees=[],facade=[],plumes=[]
 let crop=0
 const positions=[],normals=[],colors=[],obj=new T.Object3D(),p=new T.Vector3(),n=new T.Vector3(),rgb=new T.Color()
 let seed=variant*199+735
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function part(x,y,z,w,h,d,c,g=cube,rz=0,rx=0,ry=0,tag=0){
  obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,ry,rz,"YXZ");obj.updateMatrix()
  rgb.set(c)
  const a=g.attributes
  for(let i=0;i<(g.index||a.position).count;i++){
   const j=g.index?g.index.array[i]:i
   p.fromBufferAttribute(a.position,j).applyMatrix4(obj.matrix)
   n.fromBufferAttribute(a.normal,j).applyQuaternion(obj.quaternion)
   const ao=(id==="rotor"?1:.76+.24*Math.max(0,Math.min(1,p.y*.9)))*(.87+.23*a.position.getY(j))
   const u=Math.abs(a.normal.getX(j))>.7?d:w,v=Math.abs(a.normal.getY(j))>.7?d:h
   facade.push((a.uv?.getX(j)||0)*u,(a.uv?.getY(j)||0)*v,tag)
   plants.push(crop);positions.push(p.x,p.y,p.z);normals.push(n.x,n.y,n.z);colors.push(rgb.r*ao,rgb.g*ao,rgb.b*ao)
  }
 }
 function tree(x,z,h){
  part(x,h*.33,z,.23,h*.65,.23,0x654937,cylinder)
  trees.push([x,z,h*1.42,r()])
 }
  const kit=streetKit(part,tree,r,plumes)
 function silo(x,z,h,w,c){
  part(x,h*.5,z,w,h,w,c,cylinder,0,0,0,id==="water"?masonry:boards)
  for(let j=0;j<5;j++)part(x,.46+(h-.9)*j/4,z,w+.16,.16,w+.16,steel,cylinder)
  part(x,h+.68,z,w+.32,1.55,w+.32,slate,cap)
  part(x,h*.5,z+w*.5,.46,h,.21,dark)
  for(let j=1;j<h;j+=.54)part(x,j,z+w*.5+.11,.52,.09,.08,trim)
 }
 function shed(x,z,w,d,h,c,roof){
  part(x,h/2,z,w,h,d,c,cube,0,0,0,masonry);part(x,.57,z,w+.21,.8,d+.24,steel)
  for(let s of [-1,1]){
   for(let j=-2;j<=2;j++)part(x+w*.5*s,h*.49,z+j*d*.23,.24,h,.21,trim)
   for(let j=-1.5;j<=1.5;j++){
    const u=x+w*.5*s,v=z+j*d*.23
    part(u,h*.55,v,.27,h*.54,d*.17,cream)
    part(u+s*.17,h*.55,v,.16,h*.48,d*.14,glass)
    part(u+s*.27,h*.58,v,.073,.124,d*.14,steel)
    part(u+s*.27,h*.55,v,.064,h*.48,.115,steel)
   }
   for(let k of [-1,1]){
    const u=x+s*w*.365
    part(u,h*.55,z+d*.5*k,w*.112,h*.44,.17,glass)
    part(u,h*.55,z+(d*.5+.12)*k,w*.115,.13,.1,cream)
   }
   part(x+s*(w*.5-.36),h*.5,z+d*.5,.3,h,.32,trim)
  }
  const barn=['cow','wheat','corn','flax','hen'].includes(id)
  if(barn){
   part(x,h*.38,z+d*.5,w*.55,h*.76,.25,0x75402b,cube,0,0,0,boards)
   for(const s of [-1,1]){
    part(x+s*w*.141,h*.38+.13,z+d*.5+.15,w*.252,h*.72,.14,0x814026,cube,0,0,0,boards)
    part(x+s*w*.141,h*.38+.13,z+d*.5+.25,.17,Math.hypot(w*.23,h*.64),.094,cream,cube,s*Math.atan2(w*.23,h*.64))
    part(x+s*w*.266,h*.39,z+d*.5+.25,.15,h*.78,.12,cream)
   }
   part(x,h*.41,z+d*.5+.26,.18,h*.79,.099,cream)
   part(x,h+.42,z+d*.5+.14,w*.55,.24,.29,cream)
  }else{
  part(x,h*.38,z+d*.5,w*.55,h*.76,.25,asphalt)
  for(let j=0;j<6;j++)part(x,.65+j*h*.11,z+d*.5+.15,w*.52,.12,.1,steel)
  part(x,h*.8,z+d*.5+.19,w*.5,.21,.34,amber)
  }
  kit.roof(x,h,z,w+.82,d+.92,Math.min(3.4,d*.29),roof,c)
 }
 function stack(x,z,h){
  part(x,h/2,z,1.9,h,1.9,brick,cylinder,0,0,0,masonry);plumes.push([x,h+.3,z])
  for(let j=1;j<=3;j++)part(x,h-j*1.9,z,1.98,1,1.98,trim,cylinder)
  part(x,h,z,2.2,.5,2.2,dark,cylinder)
  part(x,h/2,z+.96,.32,h,.23,steel)
  for(let j=1;j<h;j+=.48)part(x,j,z+1.11,.45,.084,.15,trim)
 }
 const {w=1,d=1}=catalog[id]||{},a=w*pitch/2,b=d*pitch/2
 if(id==='grove'){
  for(let j=0;j<7;j++)tree((r()-.5)*12,(r()-.5)*12,4+r()*8)
 }else if(['truck','rotor','wind','garden'].includes(id)){
  workshops(id,part,tree,kit,r)
 }else if(id==='road'){
  kit.street(variant)
 }else if(['home','flat','hall','market','tailor','loom','bakery'].includes(id)){
  kit.building(id,variant)
 }else if(['wheat','corn','flax','veg','cow','hen'].includes(id)){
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
  if(animal){
   livestock(part,big,r)
  }else{
   crop=1
   const color=id==='flax'?[0x60914c,0x767fd7]:id==='corn'?[0x78912d,0xaabb36]:big?[0xd7982e,0xffcf58]:[0x52862c,0x88ae35]
   for(let x=1.65-a;x<a-1.4;x+=1.28){
    const low=x<1&&big?-2:1.52-b
    for(let z=low;z<b-2;z+=1.64){
     const h=(id==='corn'?1.8:big?1.05:.62)+r()*.32
     if(big){
      part(x,.3+h*.46,z,1.14,h*.93,1.81,color[0],bush)
      for(let row=0;row<3;row++)part(x+.21*(r()-.5),.29+h,z+(row-1)*.54,1.02+r()*.15,.4+r()*.22,.69,r()<.93?color[1]:color[0],cropHead)
     }else{
      for(const s of [-1,1])part(x,.57,z+s*.45,.89,.89,.91,color[s>0?1:0],bush)
     }
    }
   }
  }
 }else{
  part(0,.16,0,2*a-.24,.29,2*b-.24,0x918d7e,cube,0,0,0,flags)
  for(let s of [-1,1])part(0,.32,(b-.49)*s,a*2-.93,.1,.15,amber)
  kit.lantern(a-1,b-1)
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
   if(id==='water'){
    kit.barrel(-2,5.08,-1.95,7.4,9.97,brick)
    for(let i=0;i<10;i++){
     const theta=i*Math.PI/5,x=-2+3.54*Math.sin(theta),z=-1.95+3.54*Math.cos(theta)
     part(x,5.14,z,.59,9.46,.54,0xc9a478,cube,0,0,theta)
     part(-2+3.64*Math.sin(theta+.31),6.3,-1.95+3.64*Math.cos(theta+.31),1.03,2.15,.22,glass,cube,0,0,theta+.31)
    }
    for(const y of [.72,4.7,8.62])kit.barrel(-2,y,-1.95,7.91,.32,cream)
    kit.barrel(-2,10.7,-1.95,8.44,3.61,0x527677)
    for(const y of [9.22,10,11,12.33])kit.barrel(-2,y,-1.95,8.65,.124,0x324439)
    part(-2,14.17,-1.95,9.25,3.49,9.25,slate,cap)
    kit.barrel(-2,16,-1.95,.31,1.8,amber)
    silo(4.5,-3,5,3.81,steel)
   }else for(let x of [-3.42,3.42])silo(x,-2.34,11,5.8,trim)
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
 geo.setAttribute('facingUV',new T.Float32BufferAttribute(facade,3));geo.userData.plumes=plumes;geo.userData.trees=trees;geo.setAttribute('crop',new T.Float32BufferAttribute(plants,1))
 geo.computeBoundingSphere()
 return geo
}
function mesh(id,v=0){
 const tag=id+':'+v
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
  const m=mesh(c.id,c.id==='home'?2:c.id==='tailor'?1:c.id==='loom'?3:0),v=m.geometry.boundingSphere.center
  if(c.id==="wind"){const blades=mesh("rotor");blades.position.set(0,10.5,4.24);blades.rotation.z=.48;m.add(blades)}
  scene.add(m)
  const h=Math.max(10.8,6.3*Math.max(c.w,c.d)+3.7,v.y+2.6)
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
export function township(world,canopy,close){
 const leaves=[canopy(1),canopy(2),canopy(3)],instances=[]
 const group=new T.Group(),lines=[],cars=[],blocks=new T.Group()
 world.add(group);group.name="Dawn Borough";group.add(blocks)
 const crowd=streetLife(group)
 const sources=[],rotors=[]
 const smoke=new T.InstancedMesh(new T.IcosahedronGeometry(.5,1),new T.MeshBasicMaterial({color:0xd3c7ad,transparent:true,opacity:.114,depthWrite:false}),192)
 smoke.frustumCulled=false;smoke.count=0;group.add(smoke)
 const puff=new T.Object3D()
 let city,lastTime=0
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
  if(ghost.visible){ghost.geometry=mesh(b.id,b.id==='road'?15:['home','flat','market','hall','bakery','loom','tailor'].includes(b.id)?Math.abs(b.x+2*b.z+1)%4:0).geometry;locate(ghost,b);ghost.position.y=.38}
 }
 function rebuild(t,net,a){
  rotors.length=0;city=t;crowd.rebuild(t,net,a.reason);sources.length=0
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
   }else if(['flat','home','market','hall','bakery','tailor','loom'].includes(b.id)){
    v=(Math.abs(b.x+2*b.z+1)%4)+4*(b.lv-1)
   }
   const o=mesh(b.id,v);locate(o,b);blocks.add(o)
   if(!['home','flat','hall','market','bakery','loom','tailor'].includes(b.id))o.scale.y=1+.14*(b.lv-1)
   if(b.id==='wind'){
    const blades=mesh('rotor')
    blades.position.set(0,10.5,4.24);blades.rotation.z=.39;o.add(blades)
    if(!a.reason.has(b))rotors.push(blades)
   }
   if(!a.reason.has(b))for(const [x,y,z] of o.geometry.userData.plumes){
    sources.push(new T.Vector3(x,y*o.scale.y,z).applyQuaternion(o.quaternion).add(o.position))
   }
   if(b.id==='road'||!net.links.has(b)||cars.length>=7||!catalog[b.id].make)continue
   const route=[]
   for(let a=net.links.get(b);a;a=net.roads.get(a))route.push(point(a.x,a.z))
   if(route.length>3){
    const car=mesh('truck');blocks.add(car);cars.push({car,route,at:cars.length*3.47})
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
  for(const blades of rotors)blades.rotation.z=.421+t*.47
  const near=close()
  crowd.animate(t,city.pop,near)
  smoke.count=0
  if(near)sources.slice(0,24).forEach((v,i)=>{
   for(let k=0;k<8;k++){
    const u=(t*.245+k*.125+i*.348)%1
    puff.position.set(v.x+u*u*5,v.y+u*5.3,v.z+.3*Math.sin(i+u*5)-u*1.4)
    puff.scale.setScalar((.41+u*2.4)*Math.min(1,(1-u)*3.5))
    puff.updateMatrix();smoke.setMatrixAt(smoke.count++,puff.matrix)
   }
  })
  smoke.instanceMatrix.needsUpdate=true
  const dt=Math.max(0,t-lastTime);lastTime=t
  cars.forEach(entry=>{
   const {car,route}=entry
   const sin=Math.sin(car.rotation.y),cos=Math.cos(car.rotation.y)
   const crossing=crowd.walkers.some(w=>{
    const dx=w.x-car.position.x,dz=w.z-car.position.z
    const ahead=dx*sin+dz*cos
    return ahead>.1&&ahead<4.34&&Math.abs(dx*cos-dz*sin)<1.77
   })
   if(!crossing)entry.at+=dt*.29
   const n=route.length-1,k=entry.at%(n*2),u=k<n?k:2*n-k
   const index=Math.min(n-1,Math.floor(u)),a=route[index],b=route[index+1],sign=k<n?1:-1
   const angle=Math.atan2((b.x-a.x)*sign,(b.z-a.z)*sign)
   car.rotation.y=angle
   car.position.set(a.x+(b.x-a.x)*(u-index)+Math.cos(angle)*1.46,.27,a.z+(b.z-a.z)*(u-index)-Math.sin(angle)*1.46)
  })
 }
 hint(null)
 return {hint,rebuild,animate}
}
