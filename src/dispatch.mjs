import * as T from 'three'
import {point} from './town.mjs'
import {rate} from './utilities.mjs'

// Soft billows, flame cores and airborne sparks share a single procedural atlas.
function plume(marker){
 const c=document.createElement('canvas')
 c.width=c.height=128
 const g=c.getContext('2d'),fade=g.createRadialGradient(64,64,0,64,64,64)
 fade.addColorStop(0,'#fff');fade.addColorStop(.38,'#ffffffbf');fade.addColorStop(.79,'#ffffff32');fade.addColorStop(1,'#ffffff00')
 g.fillStyle=fade;g.fillRect(0,0,128,128)
 const map=new T.CanvasTexture(c)
 const particles=Array.from({length:56},(_,i)=>{
  const m=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false}))
  m.renderOrder=i<16?2:3
  marker.add(m)
  return m
 })
 return (t,on)=>particles.forEach((m,i)=>{
  m.visible=on
  if(!on)return
  const smoke=i<16,spark=i>=44
  const u=(i*.618+t*(smoke?.27:spark?.68:.84+(i%5)*.076))%1
  const a=i*2.4+u*.83,r=(.32+(i%7)*.34)*(1-u*.42)
  const size=smoke?2.73+u*4:spark?.19:2.87*(1-u*.84)
  m.position.set(-1+Math.cos(a)*r+u*u*(smoke?5:1),7.42+u*(smoke?12:spark?8:5.65),1.26+Math.sin(a)*r)
  m.scale.set(size,size*(smoke?1.21:1.94),1)
  m.material.opacity=smoke?.64*Math.sin(Math.PI*u):1-u*u
  m.material.color.set(smoke?(i%2?0x433532:0x74695a):spark?0xffed8e:u<.29?0xffea70:u<.62?0xff8927:0xd9390b)
 })
}

export function dispatchScene(group,mesh){
 const fleet=[],marks=new T.InstancedMesh(new T.PlaneGeometry(5.2,5.2).rotateX(-Math.PI/2),
  new T.MeshBasicMaterial({transparent:true,opacity:.58,depthWrite:false}),1197)
 marks.frustumCulled=false;marks.count=0
 const marker=new T.Group(),matrix=new T.Matrix4(),color=new T.Color()
 const triangle=new T.ConeGeometry(1.135,2.15,5).rotateX(Math.PI)
 const alert=new T.Mesh(triangle,new T.MeshBasicMaterial({color:0xff742f}))
 marker.add(alert);marker.visible=false
 const flames=plume(marker)
 group.add(marks,marker)
 let layer='',report,incident
 function zones(id=layer){
  layer=id;marks.count=0
  const zone=report?.coverage[id]
  if(!zone)return
  const keys=new Set([...zone].map(b=>b.x+','+b.z))
  function paint(x,z,w,d){
   marks.setMatrixAt(marks.count,matrix.makeScale(w,1,d).setPosition(x,.369,z))
   marks.setColorAt(marks.count++,color.set({fire:0xff9e44,clinic:0x48ecb7,police:0x63cfff}[id]))
  }
  for(const road of zone){
   const p=point(road.x,road.z)
   paint(p.x,p.z,1,1)
   if(keys.has((road.x+1)+','+road.z))paint(p.x+8,p.z,10.8/5.2,.54)
   if(keys.has(road.x+','+(road.z+1)))paint(p.x,p.z+8,.54,10.8/5.2)
  }
  marks.instanceMatrix.needsUpdate=true
  if(marks.count)marks.instanceColor.needsUpdate=true
 }
 function update(t,a){
  report=a.city;incident=t.incident;zones()
  for(const f of fleet)f.car.visible=false
  let count=0
  function send(style,route,distance,speed){
   if(!route.length)return
   let f=fleet[count]
   if(!f||f.style!==style){
    if(f)group.remove(f.car)
    const car=mesh('truck',style)
    const wheels=[-1.51,1.53].map(z=>{
     const axle=mesh('axle');axle.position.set(0,.47,z);car.add(axle);return axle
    })
    group.add(car)
    f=fleet[count]={car,wheels,style}
   }
   count++;f.car.visible=true
   Object.assign(f,{route,distance,speed})
  }
  for(const d of report.deliveries)if(d.load)send(3,d.route,d.load.distance,rate)
  if(report.response){
   const {id,route,speed}=report.response
   send({fire:4,clinic:5,police:6}[id],route,incident.distance,speed)
  }
  marker.visible=!!incident
  if(incident){
   const p=point(incident.x,incident.z)
   marker.position.set(p.x,0,p.z)
   alert.material.color.set({fire:0xff6526,clinic:0x54ffc8,police:0x72caff}[incident.kind])
  }
 }
 function animate(t,phase){
  if(marker.visible){
   alert.position.y=22+Math.sin(t*3)
   alert.rotation.y=t
   flames(t,incident.kind==='fire')
  }
  for(const {car,wheels,route,distance,speed} of fleet){
   if(!car.visible)continue
   const d=Math.min(route.length-1,distance+phase*speed)
   const k=Math.max(0,Math.min(route.length-2,Math.floor(d)))
   const p=route[k],q=route[k+1]||p
   const at=point(p.x+(q.x-p.x)*(d-k),p.z+(q.z-p.z)*(d-k))
   const theta=Math.atan2(q.x-p.x,q.z-p.z)
   car.rotation.y=theta
   car.position.set(at.x+1.49*Math.cos(theta),.289,at.z-1.49*Math.sin(theta))
   for(const w of wheels)w.rotation.x=d*16/.469
  }
 }
 return {update,zones,animate}
}
