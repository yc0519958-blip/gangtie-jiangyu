import {shelterbelt} from './countryside.mjs'
import {meadow} from './meadow.mjs'
import {traffic} from './traffic.mjs'
import {animalYard} from './livestock.mjs'
import {dispatchScene} from './dispatch.mjs'
import {stations as facilities} from './utilities.mjs'
import {municipal} from './municipal.mjs'
import {coach,axle} from './motorpool.mjs'
import {boulevard} from './boulevard.mjs'
import {residence} from './residences.mjs'
import {crops} from './economy.mjs'
import {farmstead} from './farmstead.mjs'
import {grow} from './harvest.mjs'
import {district,worksIds} from './industrial.mjs'
import {patina} from './patina.mjs'
import {workshops} from './crafts.mjs'
import {streetKit,surfacing,masonry,flags,boards} from './oldtown.mjs'
import {streetLife} from './residents.mjs'
import * as T from 'three'
import {catalog,point,key,size,pitch} from './town.mjs'
const cube=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(.5,.5,1,16),cap=new T.ConeGeometry(.5,1,16),bush=new T.IcosahedronGeometry(.5,1)
const asphalt=0x42484c,cream=0xf3dfad,tile=0xae4930,glass=0x284453,steel=0x62747c,brick=0xb95638,trim=0xe8e3cc,dark=0x303c42,amber=0xffbd51,slate=0x405563
const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.86})
mat.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 localP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalP=position;')
 s.fragmentShader='varying vec3 localP;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 gr=floor(localP*9.);
 float grain=fract(sin(dot(gr,vec3(7.143,31.715,55.23)))*4315.1);
 diffuseColor.rgb*=.88+.18*grain;`)
 surfacing(s)
}
const cache=new Map()
export function geometry(id,variant){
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
   n.fromBufferAttribute(a.normal,j).divide(obj.scale).normalize().applyQuaternion(obj.quaternion)
   const ao=(id==="rotor"?1:.76+.24*Math.max(0,Math.min(1,p.y*.9)))*(.87+.23*a.position.getY(j))
   const u=Math.abs(a.normal.getX(j))>.7?d:w,v=Math.abs(a.normal.getY(j))>.7?d:h
   facade.push((a.uv?.getX(j)||0)*(tag>=12?1:u),(a.uv?.getY(j)||0)*(tag>=12?1:v),tag)
   plants.push(crop);positions.push(p.x,p.y,p.z);normals.push(n.x,n.y,n.z);colors.push(rgb.r*ao,rgb.g*ao,rgb.b*ao)
  }
 }
 function tree(x,z,h){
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
 const {w=1,d=1}=catalog[id]||{},a=w*pitch/2,b=d*pitch/2
 if(facilities[id]){
  municipal(id,part,kit,tree,plumes)
 }else if(worksIds.has(id)){
  district(id,variant,part,kit,tree,plumes,r)
 }else if(id==='truck'){
  coach(part,variant)
 }else if(id==='axle'){
  axle(part)
 }else if(['rotor','wind','garden'].includes(id)){
  workshops(id,part,tree,kit,r)
 }else if(id==='road'){
  kit.street(variant)
 }else if(id==='home'||id==='flat'){
  residence(id,variant,part,kit,tree,r)
 }else if(['hall','market','tailor','loom','bakery'].includes(id)){
  kit.building(id,variant)
 }else if(['wheat','corn','flax','veg','cow','hen'].includes(id)){
  farmstead(id,a,part,tree,r,v=>crop=v)
 }else{
  part(0,.16,0,2*a-.24,.29,2*b-.24,0x918d7e,cube,0,0,0,flags)
  for(let s of [-1,1])part(0,.32,(b-.49)*s,a*2-.93,.1,.15,amber)
  kit.lantern(a-1,b-1)
   if(id==='water'){
    // Brick pump house, riveted header tank and a maintenance gallery.
    const copper=0x396761,ochre=0xc4a06d
    const band=(y,w,h,c,tag=0)=>part(-2,y,-1.95,w,h,w,c,cylinder,0,0,0,tag)
    band(5.08,7.4,9.97,0xb0563b,masonry)
    for(let i=0;i<12;i++){
     const a=i*Math.PI/6
     function radial(y,r,w,h,d,c,delta=0,tag=0){
      part(-2+r*Math.sin(a+delta),y,-1.95+r*Math.cos(a+delta),w,h,d,c,cube,0,0,a+delta,tag)
     }
     radial(4.78,3.59,.396,8.94,.52,ochre)
     radial(1.27,3.61,.638,1.58,.694,0xab8e71)
     for(let y of [2.99,6.46]){
      const da=Math.PI/12
      radial(y,3.672,1.223,2.369,.19,cream,da)
      radial(y,3.79,1.02,2.105,.079,dark,da)
      radial(y,3.857,.876,1.931,.073,0x395261,da,8)
      radial(y,3.936,.065,2.07,.069,ochre,da)
      for(const h of [-.34,.38])radial(y+h,3.92,1.076,.075,.098,ochre,da)
      radial(y+1.213,3.708,1.364,.17,.391,ochre,da)
     }
     radial(8.23,3.85,.563,.83,.691,cream)
     radial(10.777,4.192,.158,3.329,.172,dark,0,7)
     for(const v of [9.51,10.33,11.38,12.04])radial(v,4.315,.123,.135,.088,ochre,0,7)
    }
    for(const y of [.72,4.62,8.62])band(y,7.976,.292,cream)
    band(10.68,8.44,3.61,copper,7)
    band(8.91,9.64,.196,dark,7)
    for(const y of [9.26,10.91,12.31])band(y,8.712,.154,0x273939,7)
    for(let i=0;i<32;i++){
     const a=i*Math.PI/16
     part(-2+4.653*Math.sin(a),9.47,-1.95+4.653*Math.cos(a),.081,1.143,.081,dark)
     for(const y of [9.32,10.05]){
      const b=a+Math.PI/32
      part(-2+4.636*Math.sin(b),y,-1.95+4.636*Math.cos(b),.935,.083,.075,y>10?amber:dark,cube,0,0,b)
     }
    }
    part(-2,14.17,-1.95,9.25,3.49,9.25,slate,cap,0,0,0,2)
    for(let i=0;i<16;i++){
     const a=i*Math.PI/8
     part(-2+2.353*Math.sin(a),14.213,-1.95+2.353*Math.cos(a),.117,5.85,.107,0x756747,cube,0,-.925,a,7)
    }
    band(12.49,9.42,.143,ochre)
    band(15.929,1.861,1.536,copper,7)
    band(16.637,2.176,.177,ochre)
    part(-2,17.28,-1.95,2.275,1.206,2.275,slate,cap)
    band(18.014,.159,1.224,amber)
    part(-2,18.56,-1.95,.416,.483,.416,amber,bush)
    silo(4.5,-3,5,3.81,steel)

   }else for(let x of [-3.42,3.42])silo(x,-2.34,11,5.8,trim)
   shed(-2,4,7,4,3,cream,slate)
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
 const geo=cache.get(tag)
 if((facilities[id]||worksIds.has(id)||['home','flat','truck','axle','corn','wheat','flax','cow','hen'].includes(id))&&!geo.userData.finish)geo.userData.finish=patina(geo)
 const o=new T.Mesh(geo,geo.userData.finish||mat)
 if(id==='hen'||id==='cow')o.add(meadow(id==='cow'))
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
  const animals=['hen','cow'].includes(c.id)?animalYard({id:c.id,x:0,z:0}):null
  if(animals){animals.model.position.y=.31;m.add(animals.model)}
  scene.add(m)
  const h=Math.max(10.8,6.3*Math.max(c.w,c.d)+3.7,v.y+2.6,worksIds.has(c.id)?m.geometry.boundingSphere.radius*.846:0)
  Object.assign(cam,{left:-h*1.8,right:h*1.8,top:h,bottom:-h})
  cam.position.set(24,36,52).add(v);cam.lookAt(v);cam.updateProjectionMatrix()
  gpu.render(scene,cam);images[c.id]=gpu.domElement.toDataURL()
  scene.remove(m);animals?.dispose()
 }
 return images
}
function locate(o,b){
 const [w,d]=size(b),p=point(b.x+(w-1)/2,b.z+(d-1)/2)
 o.position.set(p.x,0,p.z);o.rotation.y=b.rot*Math.PI/2
}
export function township(world,canopy,close,vehicle,footprint){
 const leaves=[...boulevard(),canopy(1),canopy(2),canopy(3)],instances=[]
 const group=new T.Group(),lines=[],blocks=new T.Group()
 world.add(group);group.name="Dawn Borough";group.add(blocks)
 const crowd=streetLife(group),dispatch=dispatchScene(group,mesh)
 const yards=new Map()
 const sources=[],rotors=[],fields=[],stations=[]
 const ropeGeo=new T.CylinderGeometry(.045,.045,1,6)
 const ropePaint=new T.MeshStandardMaterial({color:0x38322a})
 function station(o,x,z,mode,working){
  // Reuse the battlefield hull and turret meshes without creating combat units.
  const slot=new T.Group()
  slot.position.set(x,.46,z);o.add(slot)
  const cables=[]
  if(mode==='lift')for(const s of [-1,1]){
   const rope=new T.Mesh(ropeGeo,ropePaint)
   rope.position.set(x+s*1.28,6,z-1.49)
   o.add(rope);cables.push(rope)
  }
  stations.push({slot,z,mode,cables,working})
 }
 function animateLine(t,near){
  for(const q of stations){
   const {slot,z,mode,cables}=q
   slot.visible=near
   for(const rope of cables)rope.visible=near
   if(!near)continue
   if(q.order!==city.order){
    q.order=city.order
    const {obj,axis,body}=vehicle(city.order==='heavy'?5:0,0,1)
    if(mode==='fixture'){
     body.visible=false
     obj.scale.setScalar(.39)
     obj.position.y=.14
    }else{
     obj.scale.setScalar(.827)
     const shade=footprint()
     shade.position.y=-.034
     shade.scale.set(1.22,1.17,1)
     obj.add(shade)
    }
    slot.clear();slot.add(obj);q.axis=axis
   }
   if(mode==='fixture')continue
   const cycle=q.working?T.MathUtils.smoothstep(.5-.5*Math.cos(.54*t),.13,.87):0
   if(mode==='exit')slot.position.z=z+cycle*3.55
   else{
    q.axis.position.y=cycle*1.81
    const bottom=3.46+q.axis.position.y*.827
    for(const rope of cables){
     rope.scale.y=9.59-bottom
     rope.position.y=(9.59+bottom)/2
    }
   }
  }
 }
 const smoke=new T.InstancedMesh(new T.IcosahedronGeometry(.5,1),new T.MeshBasicMaterial({color:0xd3c7ad,transparent:true,opacity:.114,depthWrite:false}),192)
 smoke.frustumCulled=false;smoke.count=0;group.add(smoke)
 const puff=new T.Object3D()
 const transport=traffic(group,vehicle)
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
 const frame=new T.LineLoop(new T.BufferGeometry().setFromPoints([[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([x,z])=>new T.Vector3(x,0,z))),new T.LineBasicMaterial({color:0xffdd81,transparent:true,opacity:.94,depthTest:false}))
 frame.renderOrder=21;group.add(frame)
 const ghost=new T.Mesh(cube,new T.MeshBasicMaterial({transparent:true,opacity:.65,vertexColors:true}))
 group.add(grid,tile,ghost)
 function hint(b,bad=false,build=false){
  grid.visible=build;tile.visible=!!b&&build;frame.visible=!!b&&!build;ghost.visible=!!b&&build&&!bad
  if(!b)return
  const [w,d]=size(b),p=point(b.x+(w-1)/2,b.z+(d-1)/2)
  tile.position.set(p.x,.44,p.z);tile.scale.set(pitch*w-.23,.15,pitch*d-.23)
  frame.position.copy(tile.position);frame.scale.copy(tile.scale)
  tile.material.color.set(bad?0xff3827:build?0x61ffac:0xffbf48)
  if(ghost.visible){ghost.geometry=mesh(b.id,b.id==='road'?15:['home','flat','market','hall','bakery','loom','tailor'].includes(b.id)?Math.abs(b.x+2*b.z+1)%4:0).geometry;locate(ghost,b);ghost.position.y=.38}
 }
 function rebuild(t,net,a,example=false){
  const retained=new Set(t.plots)
  for(const [b,yard] of yards)if(!retained.has(b)){yard.dispose();yards.delete(b)}
  dispatch.update(t,a)
  stations.length=0;fields.length=0;rotors.length=0;city=t;crowd.rebuild(t,net,a.reason);sources.length=0
  for(const o of instances)o.dispose()
  instances.length=0
  blocks.clear();transport.rebuild(t,net,a,example)
  for(const b of t.plots){
   let v=0
   if(b.id==='road'){
    for(const [i,[x,z]] of [[0,-1],[1,0],[0,1],[-1,0]].entries()){
     const neighbor=net.tiles.get(key(b.x+x,b.z+z))
     if(neighbor?.id==='road')v|=1<<i
     if(neighbor&&worksIds.has(neighbor.id)&&!['school','college'].includes(neighbor.id))v|=16<<i
    }
    if(b.z===0&&b.x===0)v|=1
   }else if(['flat','home','market','hall','bakery','tailor','loom'].includes(b.id)){
    v=(Math.abs(b.x+2*b.z+1)%4)+4*(b.lv-1)
   }
   if(worksIds.has(b.id))v=b.lv-1
   const o=mesh(b.id,v);locate(o,b);blocks.add(o)
   if(!worksIds.has(b.id)&&!['home','flat','hall','market','bakery','loom','tailor'].includes(b.id))o.scale.y=1+.14*(b.lv-1)
   if(b.id==='hen'||b.id==='cow'){
    if(!yards.has(b))yards.set(b,animalYard(b))
    const {model}=yards.get(b)
    // Keep physical proportions as higher level buildings become taller.
    model.position.y=.311;model.scale.y=1/o.scale.y
    o.add(model)
   }
   if(b.id==='tank'){
    if(b.compact)o.scale.set(2/3,.74,.5)
    const running=!a.reason.has(b)
    station(o,-8,5.11,'exit',running)
    station(o,8,9.89,'lift',running)
   }
   if(b.id==='turret')station(o,0,4.08,'fixture',false)
   if(crops[b.id])fields.push({o,b,stopped:a.reason.has(b)})
   if(b.id==='wind'){
    const blades=mesh('rotor')
    blades.position.set(0,10.5,4.24);blades.rotation.z=.39;o.add(blades)
    if(!a.reason.has(b))rotors.push(blades)
   }
   if(!a.reason.has(b))for(const [x,y,z] of o.geometry.userData.plumes){
    const origin=new T.Vector3(x,y,z).multiply(o.scale).applyQuaternion(o.quaternion).add(o.position)
    if(worksIds.has(b.id))sources.unshift(origin)
    else sources.push(origin)
   }
  }
  const foliage=new Map()
  function plant(v,h,r,far){
   const tint=.5+.5*Math.sin(v.x*1.31+v.z*.472)
   const broad=h*(far&&h<6?.99:.73+.16*tint)
   const matrix=new T.Matrix4().makeRotationY(r*6+v.z).scale(new T.Vector3(broad,h,broad*(.85+.23*r))).setPosition(v)
   const roll=Math.abs(Math.sin(v.x*73+v.z*31))**2
   const i=far?3+(h<6.17?1:r<.28?0:r<.89?1:2):(roll<.52?0:roll<.94?1:2)
   const key=[i,Math.floor(v.x/76),Math.floor(v.z/76)].join('/')
   if(!foliage.has(key))foliage.set(key,{i,arr:[]})
   foliage.get(key).arr.push(matrix)
  }
  for(const item of blocks.children)for(const [x,z,h,r] of item.geometry.userData.trees){
   plant(new T.Vector3(x,0,z).applyQuaternion(item.quaternion).add(item.position),h,r,false)
  }
  for(const [x,z,h,r] of shelterbelt(net))plant(new T.Vector3(x,0,z),h,r,true)
  foliage.forEach(({arr,i})=>{
   const o=new T.InstancedMesh(...leaves[i],arr.length)
   arr.forEach((v,j)=>{
    o.setMatrixAt(j,v)
    const seed=Math.sin(v.elements[12]*1.31+v.elements[14]*.472)
    o.setColorAt(j,new T.Color(seed>.74?0xffe5ad:seed<-.57?0xbfd6c1:0xecf3df).multiplyScalar(1.06+seed*.16))
   })
   o.castShadow=o.receiveShadow=true;blocks.add(o);instances.push(o)
  })
 }
 function animate(t,phase=1){
  dispatch.animate(t,phase)
  grow(fields,t,phase,mat)
  for(const blades of rotors)blades.rotation.z=.421+t*.47
  const near=close()
  animateLine(t,near)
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
  if(near&&dt>0)for(const yard of yards.values())yard.advance(Math.min(dt,1))
  transport.animate(t,crowd.walkers,near)
 }
 hint(null)
 return {hint,rebuild,animate,transport,dispatch,feed:b=>yards.get(b)?.feed()}
}
