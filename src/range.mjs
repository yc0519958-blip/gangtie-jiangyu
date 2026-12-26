import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {strikeFX} from './strike.mjs'
import {launch,fly,lift,recoil} from './ordnance.mjs'

function trainingGround(scene,maps,canopy){
 const sun=new T.DirectionalLight(0xffdfb9,3.45)
 sun.position.set(34,50,23)
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.026;sun.shadow.bias=-.00018
 Object.assign(sun.shadow.camera,{left:-48,right:48,top:48,bottom:-48,far:160})
 sun.shadow.camera.updateProjectionMatrix()
 const rim=new T.DirectionalLight(0xc0deff,1.22)
 rim.position.set(-4,2,-7)
 scene.add(new T.HemisphereLight(0xd6e5ff,0xbe9873,1.21),sun,rim)
 scene.background=new T.Color(0xb5b4a0)
 const mat=new T.MeshStandardMaterial({roughness:.95})
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,maps)
  s.vertexShader='varying vec2 lane;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlane=position.xy;')
  s.fragmentShader=`varying vec2 lane;
   uniform sampler2D earthD,tarD,turfD,screeD;
   `+s.fragmentShader.replace('#include <map_fragment>',`
   vec3 gravel=texture2D(screeD,lane/23.).rgb,asphalt=texture2D(tarD,lane/18.).rgb;
   vec3 soil=texture2D(earthD,lane/46.).rgb,grass=texture2D(turfD,lane/15.).rgb;
   vec3 land=mix(grass*vec3(.88,.96,.75),soil*vec3(1.,.84,.63),smoothstep(.19,.46,soil.g));
   float z=abs(lane.y);
   vec3 road=asphalt*vec3(.86,.83,.78)*(.63+.94*soil.r);
   float seam=min(abs(fract(lane.x/6.)-.5),abs(fract(lane.y/5.)-.5));
   road*=.66+.34*smoothstep(.001,.012,seam);
   road*=.81+.19*smoothstep(.32,.63,abs(z-3.));
   float mark=step(abs(z-6.7),.076)+step(abs(z-6.46),.037)+step(abs(z-5.7),.26)*step(.94,fract(lane.x/3.));
   float pad=step(abs(abs(lane.x)-16.),6.)*step(abs(z-4.85),.1);
   road=mix(road,vec3(.93,.65,.26),min(1.,mark+pad)*smoothstep(.19,.54,gravel.g));
   road=mix(road,gravel*vec3(.9,.85,.77),smoothstep(7.42,7.62,z+soil.g*.15));
   vec3 albedo=mix(road,land,smoothstep(8.,11.,z+gravel.r*2.-soil.g*3.));
   diffuseColor.rgb=pow(albedo,vec3(2.1));`)
 }
 const field=new T.Mesh(new T.PlaneGeometry(400,400),mat)
 field.rotation.x=-Math.PI/2;field.receiveShadow=true;scene.add(field)
 let seed=824
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let j=0;j<4;j++){
  const tree=new T.InstancedMesh(...canopy(j),62),o=new T.Object3D()
  for(let i=0;i<62;i++){
   o.position.set(rand()*138-69,0,i%4?-(rand()*31+23):rand()*19+33)
   o.scale.setScalar(6+rand()*11)
   o.rotation.y=rand()*6;o.updateMatrix();tree.setMatrixAt(i,o.matrix)
  }
  tree.receiveShadow=tree.castShadow=true;scene.add(tree)
 }
 const blocks=[]
 function box(x,y,z,w,h,d,col){
  const g=new T.BoxGeometry(w,h,d).translate(x,y,z),c=new T.Color(col),data=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<data.length;i+=3)c.toArray(data,i)
  g.setAttribute('color',new T.BufferAttribute(data,3));blocks.push(g)
 }
 for(let x=-60;x<=60;x+=5){
  for(const side of [-1,1]){
   box(x,.15,side*8.3,.54,.3,.43,0x393737)
   box(x,.34,side*8.3,.34,.14,.27,0xffb632)
  }
  if(x%25===0)continue
  box(x,.25,-15,4.87,.5,1.31,0x76736a)
  box(x,.94,-15,4.81,1,1,0x948f80)
  box(x,1.39,-15,4.82,.15,1.02,0x4f4f47)
  for(let n=-1;n<=1;n++)box(x+n*1.65,1.39,-15,.83,.16,1.04,0xd8a347)
 }
 const rails=new T.Mesh(mergeGeometries(blocks),new T.MeshStandardMaterial({vertexColors:true}))
 rails.castShadow=rails.receiveShadow=true;scene.add(rails)
}

const $=id=>document.getElementById(id)
const names=['主炮穿甲弹','空空导弹','对地火箭弹','速射机炮','远程火箭弹','双炮齐射','防空导弹']
const flat=()=>0
export function createRange({gpu,environment,maps,canopy,roster,vehicle,footprint,thumbs,sound}){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,450)
 scene.environment=environment;scene.environmentIntensity=.17
 trainingGround(scene,maps,canopy)
 const fx=strikeFX(scene,sound)
 const actors=new Map()
 let u,b,time,shots,rate=.35,paused=false,current,vsAir
 function actor(id,team){
  const key=id+team*10
  if(!actors.has(key)){
   const a={...vehicle(id,team),id,air:roster[id].air,team,r:4.6,shade:footprint(),angle:team?-1.78:1.57,flash:0}
   a.obj.add(a.shade);scene.add(a.obj);actors.set(key,a)
  }
  return actors.get(key)
 }
 function select(id,air=id===1||id===6){
  current=id;vsAir=air
  for(const a of actors.values())a.obj.visible=false
  u=actor(id,0);b=actor(air?2:0,1)
  for(const a of [u,b]){
   a.obj.visible=true;a.z=0;a.flash=0
   a.x=(a.team?1:-1)*(id===4||id===6?21:16)
   a.angle=a.team?-1.78:Math.PI/2;a.aim=a.angle
   recoil(a,0)
  }
  $('rangeUnit').textContent=roster[id].name+' · '+roster[id].role
  $('rangeWeapon').textContent=(!air&&[1,6].includes(id)||air&&id===2?'速射机炮':names[id])+'　/　'+(air?'空中靶标':'装甲靶标')
  $('rangeTarget').hidden=![1,2,3,6].includes(id)
  $('rangeTarget').textContent=air?'切换对地':'切换对空'
  for(const [i,button] of [...$('rangePicks').children].entries())button.classList.toggle('chosen',i===id)
  shots=[];time=0;fx.reset();pause(false)
 }
 function pause(v){
  paused=v;$('rangePause').textContent=v?'继续':'暂停'
 }
 function step(dt){
  const before=time
  time+=dt;fx.tick(dt);recoil(u,dt)
  if(b.air)b.z=3*Math.sin(time*.92)
  if(u.id===1)u.x=-16+Math.sin(time*1.82)*3.2
  const interval=Math.max(1.32,roster[u.id].cd*.73)
  if(Math.floor((before-.28)/interval)<Math.floor((time-.28)/interval))launch(u,b,1,time,flat,shots,fx)
  shots=shots.filter(p=>{
   if(!fly(p,dt,time,flat,fx))return true
   fx.hit(p,0);return false
  })
 }
 function draw(dt){
  if(!paused)for(let t=dt*rate;t>0;t-=.01)step(Math.min(.01,t))
  for(const a of [u,b]){
   const h=lift(a,time)
   a.obj.position.set(a.x,h,a.z);a.shade.position.y=.042-h
   a.obj.rotation.y=a.angle;a.axis.rotation.y=a.aim-a.angle
   for(const r of a.rotors)r.rotation.y=time*r.userData.dir*23
  }
  const ratio=gpu.domElement.width/gpu.domElement.height
  const high=!!(u.air||b.air||u.id===4)
  const h=Math.max(high?19:12,(Math.abs(u.x)+12)/ratio)
  Object.assign(cam,{left:-h*ratio,right:h*ratio,top:h,bottom:-h})
  const y=(u.air&&b.air?11:high?8.5:2.5)-.075*h
  cam.position.set(29,y+53,96);cam.lookAt(0,y,0);cam.updateProjectionMatrix();cam.updateMatrixWorld()
  fx.render(shots,cam);gpu.render(scene,cam)
 }
 $('rangePicks').innerHTML=roster.map((r,i)=>'<button><img src="'+thumbs[i]+'">'+r.name+'</button>').join('')
 for(const [id,el] of [...$('rangePicks').children].entries())el.onclick=()=>select(id)
 $('rangeSpeed').onclick=()=>{
  rate=rate===1?.35:rate===.35?.15:1
  $('rangeSpeed').textContent=rate===1?'正常 1×':'慢放 '+rate+'×'
 }
 $('rangeTarget').onclick=()=>select(current,!vsAir)
 $('rangePause').onclick=()=>pause(!paused)
 $('rangeReplay').onclick=()=>select(current,vsAir)
 return {draw,select,step}
}
