import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {profile,powered} from './ordnance.mjs'
const V=T.Vector3,pi=Math.PI,clamp=x=>Math.max(0,Math.min(1,x))
let atlas,rocketMesh
// Local, seeded noise keeps the renderer independent of the campaign RNG.
function randomStream(){
 let seed=73481
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
function makeAtlas(){
 const size=128,w=size*4,data=new Uint8ClampedArray(w*w*4)
 const rng=randomStream(),grid=Float32Array.from({length:65536},rng)
 function n(x,y){
  const i=Math.floor(x),j=Math.floor(y)
  let a=x-i,b=y-j;a*=a*(3-2*a);b*=b*(3-2*b)
  const p=(u,v)=>grid[(u&255)+((v&255)<<8)]
  return (p(i,j)*(1-a)+p(i+1,j)*a)*(1-b)+(p(i,j+1)*(1-a)+p(i+1,j+1)*a)*b
 }
 function turbulence(x,y){
  let a=.47,v=0
  for(let o=0;o<6;o++){v+=(n(x,y)-.5)*a;a*=.61;x*=2.07;y*=2.07}
  return v
 }
 for(let tile=0;tile<16;tile++)for(let i=0;i<size;i++)for(let j=0;j<size;j++){
  const x=(i+.5)*2/size-1,y=(j+.5)*2/size-1,r=Math.hypot(x,y)
  if(r>=.995)continue
  const q=4*((i+(tile%4)*size)+w*(j+(tile>>2)*size))
  let a=1,l=1,g=1,b=1
  if(tile===0)a=Math.pow(1-r,3.4)
  else if(tile===1)a=Math.exp(-r*r*5)*(1-r*r)
  else if(tile===2)a=clamp((1-r)*6)
  else if(tile===3)a=clamp(1-Math.abs(r-.78)*7)**2
  else{
   const f=turbulence(19*tile+x*4,7+y*4),v=.77-r+f*1.15
   if(tile<9){
    l=g=b=.8+.23*(y-x)+.54*f-.16*r
    a=clamp(v*2.1)*clamp((1-r)*5)
   }else if(tile<14){
    a=clamp(v*3.7)*clamp((1-r)*6)
    g=.12+v*1.25;b=Math.max(0,v-.34)*1.46
   }else{
    a=clamp(v*2.8)*clamp((1-r)*7)*(.43+rng()*.57)
    if(tile===15)a*=clamp((r-.39+f)*4)
   }
  }
  data[q]=l*255;data[q+1]=g*255;data[q+2]=b*255;data[q+3]=a*255
 }
 const map=new T.DataTexture(new Uint8Array(data.buffer),w,w)
 map.generateMipmaps=true;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true
 return map
}

// Two instanced draws, one for soot/dust and one for hot gases and tracers.
// Axes can span the image plane, follow a projectile, or lie on the terrain.
function sprites(group,hot){
 const max=3072,g=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry())
 const attrs={}
 for(const [name,size] of Object.entries({centre:3,horizontal:3,vertical:3,tint:4,cell:1})){
  attrs[name]=new T.InstancedBufferAttribute(new Float32Array(max*size),size).setUsage(T.DynamicDrawUsage)
  g.setAttribute(name,attrs[name])
 }
 const mat=new T.ShaderMaterial({
  uniforms:{sheet:{value:atlas??=makeAtlas()}},transparent:true,depthWrite:false,
  blending:hot?T.AdditiveBlending:T.NormalBlending,side:T.DoubleSide,forceSinglePass:true,
  vertexShader:`attribute vec3 centre,horizontal,vertical;
   attribute vec4 tint;
   attribute float cell;
   varying vec4 rgba;varying vec2 coord;
   void main(){
    coord=(uv*.984375+.0078125+vec2(mod(cell,4.),floor(cell*.25)))*.25;
    rgba=tint;
    vec3 p=centre+position.x*horizontal+position.y*vertical;
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`uniform sampler2D sheet;
   varying vec4 rgba;varying vec2 coord;
   void main(){gl_FragColor=texture2D(sheet,coord)*rgba;}`
 })
 const mesh=new T.Mesh(g,mat);mesh.frustumCulled=false;mesh.renderOrder=hot?45:44;group.add(mesh)
 let count=0
 return {
  add(cell,p,right,up,w,h,col,a){
   if(count>=max||a<.004)return
   attrs.centre.setXYZ(count,p.x,p.y,p.z)
   attrs.horizontal.setXYZ(count,right.x*w,right.y*w,right.z*w)
   attrs.vertical.setXYZ(count,up.x*h,up.y*h,up.z*h)
   attrs.tint.setXYZW(count,(col>>16)/255,((col>>8)&255)/255,(col&255)/255,Math.min(a,1))
   attrs.cell.setX(count++,cell)
  },
  flush(){
   g.instanceCount=count;mesh.visible=count>0
   if(count)for(const a of Object.values(attrs)){
    a.clearUpdateRanges();a.addUpdateRange(0,count*a.itemSize);a.needsUpdate=true
   }
   count=0
  }
 }
}

function missile(){
 const parts=[]
 function piece(g,color){
  const a=new Float32Array(g.attributes.position.count*3),c=new T.Color(color)
  for(let i=0;i<a.length;i+=3)c.toArray(a,i)
  g.setAttribute('color',new T.BufferAttribute(a,3));parts.push(g)
 }
 function section(r1,r2,z,len,color){
  piece(new T.CylinderGeometry(r2,r1,len,12).rotateX(pi/2).translate(0,0,z),color)
 }
 section(.18,.18,-1.47,1.98,0xe6e4d8)
 section(.18,.024,-.24,.48,0x353b40)
 section(.19,.19,-.68,.15,0xff8212)
 section(.19,.14,-2.58,.24,0x313237)
 for(let i=0;i<4;i++)piece(new T.BoxGeometry(.045,.42,.58).rotateX(-.42).translate(0,.31,-2.23).rotateZ(i*pi/2),0x50545b)
 return mergeGeometries(parts)
}

export function strikeFX(scene,sound){
 const group=new T.Group(),smoke=sprites(group,false),light=sprites(group,true),rand=randomStream()
 const missiles=new T.InstancedMesh(rocketMesh??=missile(),new T.MeshStandardMaterial({vertexColors:true}),96)
 missiles.frustumCulled=false;missiles.count=0;group.add(missiles)
 group.visible=false;scene.add(group)
 // Keep the shader's light count stable, even on frames between salvos.
 const bounce=new T.PointLight(0xff882f,0,15,2),screen=new V()
 scene.add(bounce)
 const up=new V(),right=new V(),eye=new V(),axis=new V(),side=new V(),temp=new V()
 const X=new V(1,0,0),Z=new V(0,0,1),dummy=new T.Object3D()
 const particles=[],max=3200
 let cursor=0
 function particle(type,p,v,life,size,color,alpha=1,gravity=0){
  const item={type,p:p.clone(),v,life,size,color,alpha,gravity,age:0,spin:rand()*6,cell:Math.floor(rand()*5)}
  if(particles.length<max)particles.push(item)
  else{particles[cursor%max]=item;cursor++}
  return item
 }
 function cloud(p,v,duration,w,c,alpha){
  return particle('cloud',p,v,duration,w,c,alpha)
 }
 function wave(p,r,count){
  particle('wave',p,new V(),.29,r*2.8,0xedc491,.095)
  for(let i=0;i<count;i++){
   const a=(i+rand())*2*pi/count,v=new V(Math.cos(a),.06+rand()*.14,Math.sin(a))
   cloud(p.clone().addScaledVector(v,r*.26),v.multiplyScalar(r*(1.1+rand())),.5+rand()*.58,r*(.7+rand()*.47),0xe7c292,.69)
  }
 }
 function fire(p,a){
  const k=profile(p.id,p.target.air),jet=powered(k),small=k==='gun'
  const o=new V().copy(p),dir=new V(Math.sin(a),0,Math.cos(a)),cross=new V(dir.z,0,-dir.x)
  const s=small?.32:k==='twin'?.77:jet?.48:1
  const port=o.clone().addScaledVector(dir,jet?-.7:.5)
  particle('flash',port,dir.clone(),small?.092:.17,s,0xffac47)
  if(!jet){
   for(let i=-1;i<=1;i++){
    if(small&&i)continue
    const v=dir.clone().multiplyScalar(i?3:18).addScaledVector(cross,i*12)
    particle('jet',port,v,.125,s*(i?2.7:5.5),0xffbf57)
   }
   for(let i=0;i<(small?4:13);i++){
    const v=dir.clone().multiplyScalar(10+18*rand()).addScaledVector(cross,(rand()-.5)*13)
    v.y=rand()*8-3
    particle('spark',port,v.multiplyScalar(s),.08+rand()*.18,.06*s,0xffca6d,.96,19)
   }
  }
  for(let i=0;i<(small?3:10);i++){
   const v=dir.clone().multiplyScalar((jet?-1:1)*s*(3+10*rand())).addScaledVector(cross,(rand()-.5)*10*s)
   v.y=rand()*4
   cloud(port,v,.5+rand()*.7,(3+rand()*3)*s,jet?0xf8eedb:0xc2b6a4,.62)
  }
  if(!small&&!jet&&p.id!==undefined)wave(new V(o.x,o.y-(p.id===5?3.37:3.75),o.z),4*s,10)
  sound(k,'fire',p)
 }
 function trail(p,k,x,y,z,dt){
  const dir=p.dir??=new V()
  const d=dir.set(x,y,z).length()
  if(!d)return
  dir.normalize()
  if(!powered(k))return
  const s=k==='rocket'?.74:1
  // Sample by travelled distance, not frame count, including the last step.
  let i=p.gap||0
  for(;i<d;i+=.52*s){
   const pos=new V().copy(p).addScaledVector(dir,i-1.96*s)
   const v=new V(.3+rand()*1.2,rand()*1.4,(rand()-.5)*1.8)
   const puff=particle('trail',pos,v,1.15+rand()*.48,s*(1.9+rand()*1.9),0xf2f1e8,.79)
   puff.age=dt*(1-i/d)
  }
  p.gap=i-d
 }
 function hit(p,floor,kill=false){
  const k=profile(p.id,p.target.air),air=!!p.target.air,o=new V().copy(p)
  const s=kill?1.55:k==='gun'?.39:k==='barrage'?1.29:k==='twin'?.73:powered(k)?1:.88
  const ground=new V(o.x,floor+.105,o.z)
  const kinetic=!kill&&!powered(k)
  if(!air){
   wave(ground,s*6.2,Math.ceil(18*s))
   particle('scar',ground,new V(),14,8.6*s,0x1e150f,.94)
   particle('heat',ground,new V(),.42,16*s,0xff7f18)
  }
  particle('flash',o,new V(),.245,(kinetic?1.36:1.68)*s,0xff812c)
  for(let i=0;i<Math.ceil((kinetic?9:13)*s);i++){
   const a=rand()*2*pi,r=(2+rand()*9)*s
   const v=new V(r*Math.cos(a),s*(rand()*10+(air?-4:1)),r*Math.sin(a))
   const origin=o.clone().addScaledVector(v,.08)
   particle('fire',origin,v,.28+rand()*.4,s*(3.3+rand()*5.6),0xfff5df)
   const soot=kill?1:kinetic?.56:.81
   cloud(origin,v.clone().multiplyScalar(.83).add(new V(1,3,0)),
    (.95+rand()*1.65)*soot,s*(5+rand()*5)*soot,
    i%3===0?0x71655a:0x332f2b,.92*soot)
  }
  for(let i=0;i<Math.ceil((kinetic?66:44)*s);i++){
   const a=rand()*2*pi,r=(7+rand()*(kinetic?49:34))*s
   const v=new V(r*Math.cos(a),s*(rand()*28-(air?15:3)),r*Math.sin(a))
   if(!kill&&p.dir)v.addScaledVector(p.dir,-rand()*(kinetic?24:13))
   const shard=i%5===0
   const part=particle(shard?'shard':'spark',o,v,(shard?.46:.19)+rand()*.46,shard?.11+rand()*.19:.045+rand()*.11,shard?0x231913:i%2?0xff9429:0xffdf85,1,31)
   part.floor=floor
  }
  sound(k,kill?'kill':'impact',p)
 }
 function tick(dt){
  for(let i=particles.length-1;i>=0;i--){
   const p=particles[i]
   p.age+=dt
   if(p.age>=p.life||p.p.y<p.floor){
    particles[i]=particles[particles.length-1];particles.pop();continue
   }
   p.p.addScaledVector(p.v,dt);p.v.y-=dt*p.gravity
   if(p.type==='cloud'||p.type==='fire'||p.type==='spark')p.v.multiplyScalar(Math.exp(-dt*2.25))
   if(p.type==='cloud')p.v.y+=dt*3
  }
 }

 function sprite(batch,id,p,w,c,a,rot=0){
  if(!rot)batch.add(id,p,right,up,w,w,c,a)
  else{
   const co=Math.cos(rot),si=Math.sin(rot)
   axis.copy(right).multiplyScalar(co).addScaledVector(up,si)
   side.copy(up).multiplyScalar(co).addScaledVector(right,-si)
   batch.add(id,p,axis,side,w,w,c,a)
  }
 }
 function streak(batch,id,p,v,len,w,col,a,offset=0){
  axis.copy(v).normalize();side.crossVectors(axis,eye).normalize()
  batch.add(id,temp.copy(p).addScaledVector(axis,offset),axis,side,len,w,col,a)
 }
 function render(shots,cam){
  bounce.intensity=0
  group.visible=particles.length+shots.length>0
  if(!group.visible)return
  const pixel=(cam.top-cam.bottom)/Math.max(1,innerHeight)
  right.setFromMatrixColumn(cam.matrixWorld,0);up.setFromMatrixColumn(cam.matrixWorld,1);eye.setFromMatrixColumn(cam.matrixWorld,2)
  missiles.count=0
  for(const p of shots){
   const k=profile(p.id,p.target.air),dir=p.dir||new V().subVectors(p.target,p).setY(0).normalize()
   const o=new V().copy(p)
   if(powered(k)){
    const s=k==='rocket'?.74:1
    if(missiles.count<96){
     dummy.position.copy(o);dummy.lookAt(temp.copy(o).add(dir));dummy.scale.setScalar(s);dummy.updateMatrix()
     missiles.setMatrixAt(missiles.count++,dummy.matrix)
    }
    o.addScaledVector(dir,-2.65*s)
    streak(light,1,o,dir,6*s,1.06*s,0xff791a,1,-1.85*s)
    streak(light,1,o,dir,4*s,.51*s,0xfffbbc,1,-1.19*s)
    sprite(light,0,o,Math.max(6*s,13*pixel),0xff9834,1)
   }else{
    const s=k==='gun'?.51:1
    for(let i=0;i<(k==='gun'?3:1);i++){
     if(i)o.addScaledVector(dir,-2.05)
     streak(light,1,o,dir,10*s,Math.max(.91*s,pixel*3),0xff6620,.94,-2.9*s)
     streak(light,1,o,dir,6*s,Math.max(.34*s,pixel*1.8),0xffef92,1,-1.5*s)
     sprite(light,1,o,Math.max(.64*s,pixel*3.3),0xfffdeb,1)
    }
   }
  }
  missiles.instanceMatrix.needsUpdate=true
  for(const {p,v,age,life,size:s,type,cell,spin,alpha,color:c} of particles){
   const f=age/life,h=1-f,a=alpha*h,rot=spin+f*.62
   switch(type){
   case 'cloud':
    sprite(smoke,4+cell,p,s*(.26+.94*Math.sqrt(f)),c,a,rot);break
   case 'trail':
    sprite(smoke,4+cell,p,s*(.29+1.27*Math.sqrt(f)),c,a*h,rot);break
   case 'fire':
    sprite(light,9+cell,p,s*(.47+f),f<.2?c:0xff6727,Math.min(1,1.44*h*h*h),rot);break
   case 'flash':{
    const energy=180*s*h*h
    if(energy>bounce.intensity){
     screen.copy(p).project(cam)
     if(Math.abs(screen.x)<1.1&&Math.abs(screen.y)<1.1){
      bounce.position.copy(p);bounce.position.y+=.88;bounce.intensity=energy
     }
    }
    sprite(light,0,p,Math.max(22*s,19*pixel),c,h)
    sprite(light,1,p,Math.max(4.7*s,7*pixel),0xffecaf,h*h)
    streak(light,1,p,right,14*s,.24*s,c,h*h);break
   }
   case 'jet':
    streak(light,9+cell,p,v,s*1.52,s*.72,c,h,.21*s)
    streak(light,1,p,v,s*1.37,s*.31,0xfffacc,h);break
   case 'spark':{
    const len=Math.min(4.3,v.length()*.087),width=Math.max(s,pixel*.67)
    streak(light,2,p,v,len,width,c,Math.sqrt(h),-len*.5)
    streak(light,1,p,v,len*1.4,width*4,0xff6918,a*.64,-len*.5);break
   }
   case 'shard':sprite(smoke,2,p,s,c,h,rot);break
   case 'heat':light.add(0,p,X,Z,s,s,c,h);break
   case 'scar':smoke.add(14,p,X,Z,s,s,c,a);break
   case 'wave':{
    const w=s*(1-h*h);light.add(3,p,X,Z,w,w,c,a);break
   }
   }
  }
  smoke.flush();light.flush()
 }
 return {fire,trail,hit,tick,render,reset(){bounce.intensity=0;particles.length=0;group.visible=false}}
}


// Short noise envelopes and a falling pressure pulse. Limit simultaneous
// transients when multiple batteries fire into the same area.
let noiseBuffer,last=-1
export function report(audio,k,event){
 if(!audio||audio.state!=='running')return
 const t=audio.currentTime
 if(t-last<.042)return
 last=t
 if(!noiseBuffer){
  const rng=randomStream()
  noiseBuffer=audio.createBuffer(1,audio.sampleRate,audio.sampleRate)
  const data=noiseBuffer.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=rng()*2-1
 }
 const launch=event==='fire',rocket=launch&&powered(k),small=k==='gun'&&event!=='kill'
 const d=event==='kill'?.91:small?.15:rocket?.51:launch?.47:.64
 const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),amp=audio.createGain()
 src.buffer=noiseBuffer
 filter.frequency.setValueAtTime(rocket?1800:small?4400:3100,t)
 filter.frequency.exponentialRampToValueAtTime(rocket?610:110,t+d*.74)
 amp.gain.setValueAtTime(.0001,t);amp.gain.linearRampToValueAtTime(small?.16:.34,t+(rocket?.05:.004))
 amp.gain.exponentialRampToValueAtTime(.0001,t+d)
 src.connect(filter).connect(amp).connect(audio.destination);src.start();src.stop(t+d)
 const osc=audio.createOscillator(),bass=audio.createGain()
 osc.frequency.setValueAtTime(small?235:launch?144:92,t)
 osc.frequency.exponentialRampToValueAtTime(35,t+d*.49)
 bass.gain.setValueAtTime(small||rocket?.043:.19,t)
 bass.gain.exponentialRampToValueAtTime(.0001,t+d)
 osc.connect(bass).connect(audio.destination);osc.start();osc.stop(t+d)
}
