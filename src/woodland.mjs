import * as T from 'three'

const V=T.Vector3,pi=Math.PI
function stream(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}

// Four small material swatches. Each leafy swatch represents one spray,
// so the silhouette of a whole tree comes from the placement of its limbs.
function sprays(){
 const canvas=document.createElement('canvas'),rand=stream(4386)
 canvas.width=canvas.height=768
 const c=canvas.getContext('2d')
 function paint(light){
  c.fillStyle=c.strokeStyle='rgb('+[light*1.04,light,light*.88].map(v=>Math.min(255,Math.round(v))).join(',')+')'
 }
 function stem(x,y,X,Y,d){
  c.lineWidth=d;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
 }
 paint(193);c.fillRect(384,384,384,384)
 for(let i=0;i<540;i++){
  paint(85+rand()*150)
  const x=384+rand()*384,y=384+rand()*384
  stem(x,y,x+rand()*3,y+rand()*78,rand()*6)
 }
 for(let k=0;k<3;k++){
  c.save();c.translate((k%2)*384,k===2?384:0)
  if(k===0){
   paint(83);stem(192,379,192,23,6)
   for(let i=0;i<39;i++)for(const s of [-1,1]){
    const y=349-i*8.3,x=192+s*Math.sin(i*.67)*4
    const l=(.54+rand()*.46)*Math.pow(Math.sin((i+4)/44*pi),.68)*169
    const m=Math.min(y-21,l*(.3+.51*rand()))
    paint(114);stem(x,y,x+s*l,y-m,3)
    for(let j=0;j<42;j++){
     const t=rand(),a=x+s*t*l,b=y-t*m
     const shade=93+t*62+(1-y/384)*42+rand()*41
     for(const f of [-1,1]){
      const length=(8+rand()*28)*(1-t*.61)
      paint(shade+rand()*31);stem(a,b,a+s*length*(1+f*.5),b+length*(f*.82-.28),2+rand()*2.56)
     }
    }
   }
  }else{
   const clusters=[]
   for(let i=0;i<53;i++){
    const angle=i*2.4,r=Math.sqrt(rand())*(128+19*Math.sin(5*angle+k)+9*Math.cos(3*angle+k))
    const x=192+r*Math.cos(angle),y=192+r*Math.sin(angle)
    paint(85);stem(192,192,x,y,3.5)
    clusters.push([x,y,16+rand()*24])
   }
   for(const [x,y,r] of clusters.sort((a,b)=>b[1]-a[1])){
    const base=85+rand()*44+(332-y)*.21
    for(let j=0;j<77;j++){
     const t=Math.sqrt(rand()),angle=rand()*pi*2
     const u=t*Math.cos(angle),v=t*Math.sin(angle)
     paint(base+rand()*107-v*51-23)
     const length=4+rand()*7,half=length*(k===1?.39:.54)
     c.save();c.translate(x+r*u,y+r*v);c.rotate(angle+rand()*1.3)
     c.beginPath();c.moveTo(0,-length)
     c.bezierCurveTo(half*1.5,-length*.33,half,length*.56,0,length)
     c.bezierCurveTo(-half,length*.28,-half*1.52,-length*.47,0,-length)
     c.fill()
     paint(base+rand()*61+7);stem(0,length,0,-length*.65,.93);c.restore()
    }
   }
  }
  c.restore()
 }
 const texture=new T.CanvasTexture(canvas)
 texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=2
 return texture
}

export function treeGeometry(kind){
 const fir=kind<2,rand=stream(8238+kind*311)
 const p=[],n=[],uv=[],col=[],indices=[]
 const bark=new T.Color(0x765238)
 const shade=new T.Color([0x203f35,0x314a31,0x304821,0x783d25][kind])
 const sun=new T.Color([0x9bbb86,0xabc988,0xbac86e,0xf5ab46][kind])
 function vertex(point,normal,cell,u,v,c){
  const i=p.length/3
  p.push(...point);n.push(...normal)
  uv.push(((cell%2)+.009+u*.982)*.5,((cell>>1)+.009+v*.982)*.5)
  col.push(c.r,c.g,c.b);return i
 }
 function branch(a,b,r,t,count){
  const d=b.clone().sub(a).normalize()
  const x=new V().crossVectors(d,new V(0,0,1)).normalize(),z=new V().crossVectors(d,x)
  const start=p.length/3
  for(let i=0;i<=count;i++){
   const angle=i*pi*2/count
   const normal=x.clone().multiplyScalar(Math.cos(angle)).addScaledVector(z,Math.sin(angle))
   const k=vertex(a.clone().addScaledVector(normal,r),normal,1,i/count,0,bark)
   vertex(b.clone().addScaledVector(normal,t),normal,1,i/count,1,bark)
   if(k>start)indices.push(k-2,k,k-1,k-1,k,k+1)
  }
 }
 branch(new V(0,-.065,0),new V(0,fir?.984:.77,0),fir?.021:.029,.005,7)
 if(fir){
  // Spiral whorls. Every bough dips at the root, then turns toward the sky.
  const count=kind?51:57
  for(let j=0;j<count;j++){
   const f=j/count,y=.29+.708*f+rand()*.028
   const angle=j*2.4+rand()*.49
   const D=new V(Math.cos(angle),0,Math.sin(angle)),W=new V(-D.z,0,D.x)
   const len=(kind?.351:.297)*(.66+rand()*.61)*Math.pow(1-f,.71)+.019
   const width=.72*len+.046,drop=(.049+.18*rand())*(1-f)+.034
   const cell=2,base=p.length/3
   const color=shade.clone().lerp(sun,.03+f*.51+rand()*.24)
   for(let row=0;row<=2;row++){
    const a=row*.5
    for(let side=-1;side<=1;side+=2){
     const point=D.clone().multiplyScalar(a*len-.018).addScaledVector(W,side*width*(row===1?.59:.37))
     point.y=y-drop*a+(row===1?.004:row===2?.048:0)
     const norm=D.clone().multiplyScalar(.7).addScaledVector(W,side*.38).setY(.69).normalize()
     vertex(point,norm,cell,.5+side*.5,a,color.clone().multiplyScalar(.35+.99*a))
    }
    if(row){
     const k=base+2*row;indices.push(k-2,k-1,k,k,k-1,k+1)
    }
   }
  }
 }else{
  for(let j=0;j<16;j++){
   const f=j/15,angle=2.4*j+rand()*.51
   const radial=new V(Math.cos(angle),0,Math.sin(angle)),side=new V(-radial.z,0,radial.x)
   const center=radial.clone().multiplyScalar((.206+.085*rand())*Math.sqrt(1-f))
   center.y=.435+f*.472+(rand()-.5)*.134
   center.x+=.069*f*Math.sin(2.9*f+kind)
   const radius=.13+rand()*.096
   branch(new V(0,.175+f*.37,0),center,.014,.005,3)
   // Three overlapping convex tufts per branch. Face normals follow
   // the outside of the crown rather than the individual leaf surfaces.
   for(let m=0;m<3;m++){
    const tilt=m===0?.12+rand()*.36:1.06+rand()*.37,az=angle+(m===1?-.88:.88)
    const dir=new V(Math.cos(az)*Math.sin(tilt),Math.cos(tilt),Math.sin(az)*Math.sin(tilt))
    const u=m===0?side:new V(-Math.sin(az),0,Math.cos(az)),v=new V().crossVectors(dir,u)
    const c=shade.clone().lerp(sun,rand()*.34+f*.36+.16*dir.y)
    const top=vertex(center.clone().addScaledVector(dir,radius*.62),dir,m%2?0:3,.5,.5,c.clone().multiplyScalar(1.19))
    for(let k=0;k<4;k++){
     const x=k===0||k===3?-1:1,y=k<2?-1:1
     const off=u.clone().multiplyScalar(x).addScaledVector(v,y)
     const tip=center.clone().addScaledVector(off,radius*(.79+rand()*.42)).addScaledVector(dir,radius*(.04+rand()*.18))
     const norm=dir.clone().addScaledVector(off,.62).addScaledVector(radial,.24).normalize()
     vertex(tip,norm,m%2?0:3,.5+x*.5,.5+y*.5,c.clone().multiplyScalar(.64+norm.y*.37))
     indices.push(top,top+1+k,top+1+(k+1)%4)
    }
   }
  }
 }
 const g=new T.BufferGeometry()
 for(const [name,values,size] of [['position',p,3],['normal',n,3],['color',col,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(values,size))
 g.setIndex(indices);g.computeBoundingSphere()
 return g
}

let material
const models=[]
export function canopy(i){
 if(!material){
  material=new T.MeshLambertMaterial({map:sprays(),vertexColors:true,side:T.DoubleSide,alphaTest:.38})
  material.onBeforeCompile=s=>{
   s.vertexShader='varying vec2 growth;\n'+s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    growth=vec2(position.y,0.);
    #ifdef USE_INSTANCING
     growth.y=smoothstep(1600.,2340.,-instanceMatrix[3].z*2.);
    #endif
    `)
   s.fragmentShader='varying vec2 growth;\n'+s.fragmentShader.replace('#include <map_fragment>',`
    vec4 spray=texture2D(map,vMapUv,-1.05);
    float l=smoothstep(.04,.97,growth.x);
    diffuseColor*=spray;
    diffuseColor.rgb*=.46+.96*l;
    diffuseColor.rgb+=vec3(.53,.61,.69)*growth.y*smoothstep(.52,.89,spray.g)*(.15+.85*l);
   `).replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
    normal*=faceDirection;`).replace('#include <opaque_fragment>',`outgoingLight+=diffuseColor.rgb*.126;
    #include <opaque_fragment>`)
  }
 }
 return models[i]??=[treeGeometry(i),material]
}
