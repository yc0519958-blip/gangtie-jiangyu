import * as T from 'three'
import {flock} from './flock.mjs'

import {shapes,fur} from './stock-models.mjs'
const shadowPlane=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
const contact=new T.ShaderMaterial({transparent:true,depthWrite:false,
 vertexShader:`varying vec2 st;
 void main(){st=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 st;
 void main(){gl_FragColor=vec4(.075,.041,.012,.45*(1.-smoothstep(.04,.5,length(st))));}`})
const kernel=new T.IcosahedronGeometry(.036,0)
const grains=new T.MeshStandardMaterial({color:0xffca54})
const hay=new T.MeshStandardMaterial({color:0xb49a49})
export function animalYard(b){
 const big=b.id==='cow',model=new T.Group(),sim=flock(b.id,1931+b.x*293+b.z*17)
 model.name=big?'Grazing herd':'Poultry run'
 const batches={},base=new T.Object3D(),pose=new T.Object3D(),matrix=new T.Matrix4()
 for(const style of new Set(sim.stock.map(a=>a.style))){
  const n=sim.stock.filter(a=>a.style===style).length,parts=batches[style]={}
  for(const [name,g] of Object.entries(shapes(style))){
   const m=new T.InstancedMesh(g,fur,n*(name==='leg'||name==='hind'?2:1))
   m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.castShadow=m.receiveShadow=true
   // Use the whole pen: instance transforms keep changing after the first draw.
   m.boundingSphere=new T.Sphere(new T.Vector3(0,1,big?6:3.2),big?17:8.5)
   model.add(m);parts[name]=m
  }
 }
 const shade=new T.InstancedMesh(shadowPlane,contact,sim.stock.length)
 shade.frustumCulled=false;model.add(shade)
 const scatter=new T.InstancedMesh(kernel,big?hay:grains,big?576:96)
 for(let i=0;i<scatter.count;i++){
  const d=(big?.716:.258)*Math.sqrt(i%96),a=(i%96)*2.4+(big?.004*Math.floor(i/96):0)
  pose.position.set(d*Math.cos(a),.045,(big?5.85:3.26)+d*Math.sin(a)*.59)
  pose.rotation.y=i*1.85;pose.scale.set(big?2.7+1.72*Math.sin(i):1,big?.61:1,big?.41:1);pose.updateMatrix()
  scatter.setMatrixAt(i,pose.matrix)
 }
 scatter.visible=false;model.add(scatter)
 function put(m,x,y,z,rx=0,ry=0,rz=0){
  pose.position.set(x,y,z);pose.rotation.set(rx,ry,rz,'YXZ');pose.scale.setScalar(1);pose.updateMatrix()
  m.setMatrixAt(m.count++,matrix.multiplyMatrices(base.matrix,pose.matrix))
 }
 function draw(){
  shade.count=0;shade.instanceMatrix.needsUpdate=true
  scatter.visible=sim.feeding>0
  for(const parts of Object.values(batches))for(const m of Object.values(parts))m.count=0
  for(const a of sim.stock){
   const parts=batches[a.style],t=sim.time+a.phase
   const cycle=a.step,weight=a.gait
   const hop=Math.abs(Math.sin(cycle))*weight*(big?.034:.046)
   base.position.set(a.x,0,a.z);base.rotation.y=a.angle;base.scale.setScalar(a.size);base.updateMatrix()
   pose.position.set(0,.009,.04);pose.rotation.set(0,0,0)
   pose.scale.set(big?1.86:1.1,1,big?3.95:1.6);pose.updateMatrix()
   shade.setMatrixAt(shade.count++,matrix.multiplyMatrices(base.matrix,pose.matrix))
   put(parts.body,0,hop,0,0,0,.042*Math.sin(cycle)*weight)
   if(big){
    put(parts.head,0,1.373+hop,.749,.068+.033*Math.sin(t*2)+a.neck*1.013,.126*Math.sin(t*1.3),.05*Math.sin(t))
    put(parts.tail,0,1.767+hop,-1.224,.066,0,.124*Math.sin(t*2.4)+.47*Math.pow(Math.max(0,Math.sin(t*1.48)),6))
   }else{
    const peck=Math.pow(.5+.5*Math.sin(t*8.2),2)
    put(parts.head,0,.683+hop,.242+.064*weight*Math.sin(cycle*2),
     .084*weight*Math.cos(cycle*2)+a.neck*(.67+1.43*peck),.201*Math.sin(t*2.2))
    put(parts.tail,0,.724+hop,-.344,.103*Math.sin(t*3.43),.084*Math.cos(t*2))
    const flutter=.087+.065*weight+.744*Math.pow(Math.max(0,Math.sin(t*1.31)),18)*Math.abs(Math.sin(t*14))
    for(const side of [-1,1])put(side===1?parts.right:parts.left,.282*side,.731+hop,.04,0,0,side*flutter)
   }
   for(const side of [-1,1])for(let k=0;k<(big?2:1);k++){
    const phase=cycle+(side<0?Math.PI:0)+k*Math.PI*.59
    const lift=Math.max(0,Math.cos(phase))*weight
    const pitch=-weight*Math.sin(phase)*(big?.228:.351)
    // Rotate about the supporting toe or heel, not through the turf.
    const contactLift=Math.max(0,Math.sin(pitch)*(pitch>0?(big?.182:.173):(big?-.079:-.092))-.005)
    put(big&&k?parts.hind:parts.leg,side*(big?.348:.129),lift*(big?.124:.102)+contactLift,
     (big?(k?-.904:.715):0)+weight*(big?.29:.138)*Math.sin(phase),pitch)
   }
  }
  for(const parts of Object.values(batches))for(const m of Object.values(parts))m.instanceMatrix.needsUpdate=true
 }
 draw()
 return {model,sim,advance(dt){sim.advance(dt);draw()},feed(){sim.feed();draw()},
  dispose(){model.removeFromParent();for(const m of model.children)m.dispose()}}
}
