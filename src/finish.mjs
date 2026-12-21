import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

// Reproducible paint abrasion mask, independent of simulation RNG.
function abrasions(){
 let seed=712407
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const sheet=document.createElement('canvas')
 sheet.width=sheet.height=1024
 const c=sheet.getContext('2d')
 c.fillStyle='#000';c.fillRect(0,0,1024,1024)
 for(let i=0;i<1450;i++){
  let x=rnd()*1024,y=rnd()*1024,a=rnd()*6.28
  c.save();c.translate(x,y);c.rotate(a)
  c.fillStyle='rgba(255,255,255,'+(.18+rnd()*.67)+')'
  for(let k=0;k<8;k++)c.fillRect((rnd()-.5)*24,(rnd()-.5)*6,rnd()*2.4,rnd()*1.36)
  if(i%5===0){
   c.beginPath();c.moveTo(0,0);c.lineTo(12,.47);c.lineTo(25+rnd()*51,0);c.lineTo(13,-.4);c.fill()
  }
  c.restore()
 }
 const map=new T.CanvasTexture(sheet)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
 return map
}
let markings
export function prepareFinish(gpu,world,studio){
 const pmrem=new T.PMREMGenerator(gpu),room=new RoomEnvironment()
 const env=pmrem.fromScene(room,.042, .1,100,{size:128})
 world.environment=studio.environment=env.texture
 world.environmentIntensity=.125
 studio.environmentIntensity=.29
 room.dispose();pmrem.dispose()
 markings=abrasions()
}

export function enamel(team,kind,tex){
 const city=kind===2
 const m=new T.MeshStandardMaterial({map:tex,side:T.DoubleSide,vertexColors:true,roughness:.56,metalness:.28})
 m.customProgramCacheKey=()=> 'enamel'+team+'-'+kind
 m.onBeforeCompile=s=>{
  s.uniforms.abrasion={value:markings}
  s.vertexShader='attribute float lamp; varying float lightCode; varying vec3 plateP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlightCode=lamp;plateP=position;')
  s.fragmentShader='uniform sampler2D abrasion; varying vec3 plateP; varying float lightCode;\n'+s.fragmentShader
  .replace('#include <map_fragment>',`
    bool mapped=vMapUv.x>=0.;
    if(mapped)diffuseColor.rgb=texture2D(map,vMapUv).rgb;
  `)
  .replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 axisP=abs(normalize(cross(dFdx(plateP),dFdy(plateP))));
    vec2 flatUV=axisP.y>.67?plateP.xz:axisP.x>axisP.z?plateP.zy:plateP.xy;
    flatUV*=${city?".29":".43"};
    float scuff=texture2D(abrasion,flatUV).r;
    float flake=texture2D(abrasion,flatUV.yx*.43).r;
    float gloss=clamp(dot(diffuseColor.rgb,vec3(.4,.43,.17)),0.,1.);
    float exposed=1.-smoothstep(.04,.26,gloss);
    float wear=clamp(scuff+.63*flake,0.,1.)*(1.-step(.05,lightCode));
    ${team?`if(diffuseColor.r>diffuseColor.g*2.05 && diffuseColor.r>.076 && lightCode<.4)diffuseColor.rgb=vec3(.012+.035*diffuseColor.r,.36*diffuseColor.r,1.52*diffuseColor.r);`:""}
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.32,.298,.25),wear*.75);
    diffuseColor.rgb*=1.-.13*exp(-max(0.,plateP.y)*1.28);
    bool canopy=lightCode>.105&&lightCode<.4;
    bool lit=lightCode>.42;
  `)
  .replace('#include <roughnessmap_fragment>',`
    float roughnessFactor=canopy?.142:lit?.58:clamp(.59-.16*exposed-.24*wear+.12*flake,.23,.78);
  `)
  .replace('#include <metalnessmap_fragment>',`
    float metalnessFactor=canopy?.43:lit?.0:min(.77,.1+.29*exposed+.48*wear);
  `)
  .replace('#include <opaque_fragment>',`
    float grazing=pow(clamp(1.-abs(dot(normal,normalize(vViewPosition))),0.,1.),3.);
    if(mapped)outgoingLight=mix(outgoingLight,diffuseColor.rgb,${city?".27":".33"});
    if(canopy)outgoingLight=outgoingLight*.32+vec3(.009,.035,.062)+vec3(.18,.39,.63)*grazing;
    else outgoingLight+=vec3(.047,.062,.078)*grazing;
    if(lit)outgoingLight+=diffuseColor.rgb*lightCode*2.16;
    if(diffuseColor.b>.44&&diffuseColor.g>.46&&diffuseColor.r<.22)outgoingLight+=vec3(.0,.57,.47);
    #include <opaque_fragment>
  `)
 }
 return m
}

// Painted masks for the concrete apron, in metres relative to the headquarters.
export function apron(scene,x,z,side){
 const sheet=document.createElement('canvas');sheet.width=sheet.height=1536
 const ctx=sheet.getContext('2d')
 ctx.translate(768,768);ctx.scale(1536/91,1536/91)
 const ivory='#e9e3c5',ochre='#ecac36',coal='#292e2d'
 function stripe(a,b,c,d,w,color,pattern=[]){
  ctx.strokeStyle=color;ctx.lineWidth=w;ctx.setLineDash(pattern)
  ctx.beginPath();ctx.moveTo(a*side,b);ctx.lineTo(c*side,d);ctx.stroke()
 }
 function stencilled(text,u,v,size,color){
  ctx.fillStyle=color;ctx.font='900 '+size+'px Arial';ctx.textAlign='center'
  ctx.fillText(text,side*u,v)
 }
 function hatch(u,v,len){
  stripe(u,v,u+len,v,1.6,coal)
  for(let j=0;j<len-1;j+=1.35)stripe(u+j,v+.79,u+j+.64,v-.79,.61,ochre)
 }
 // truck lanes, parking boxes and restricted bays
 for(let s of [-1,1]){
  stripe(19,6*s,43,6*s,.19,ivory)
  stripe(s*6,18,s*6,42,.19,ivory)
  stripe(-40,42*s,39,42*s,.16,ochre)
  stripe(17+s*5,-14,17+s*5,-6,.19,ivory)
  stripe(26+s*4,6,26+s*4,39,.16,ochre)
  stripe(42*s,-39,42*s,39,.16,ochre)
 }
 stripe(18,0,44,0,.2,ochre,[2.2,1.3])
 stripe(0,17,0,44,.2,ochre,[2.2,1.3])
 stripe(26,7,26,39,.17,ivory,[1.6,1.2])
 hatch(9,-14,15);hatch(-13,17,26);hatch(-27,-16,13)
 for(let i=0;i<4;i++){
  const u=-30+i*5
  stripe(u,22,u,37,.18,ivory)
  stripe(u,22,u+4.95,22,.16,ivory)
  stripe(u,37,u+4.95,37,.16,ivory)
  stencilled('0'+(i+1),u+2.5,36,1.6,ivory)
 }
 for(let i=0;i<5;i++){
  stripe(31,9+i*6,42,9+i*6,.15,ivory)
  stripe(32,9.42+i*6,32,14.5+i*6,.41,ochre)
 }
 ctx.setLineDash([])
 ctx.beginPath();ctx.arc(side*14.6,28.7,6.9,0,Math.PI*2);ctx.lineWidth=.29;ctx.strokeStyle=ivory;ctx.stroke()
 stencilled('H',14.6,31.5,8,ivory)
 stencilled(side===1?'A-01':'B-04',-21,-9.4,3.5,ivory)
 for(let i=0;i<3;i++)for(let d of [-1,1])stripe(33+i*2,-1.9*d,34.3+i*2,0,.49,ivory)
 // Curved rubber scuff marks
 ctx.globalAlpha=.185
 for(let i=0;i<6;i++){
  ctx.beginPath();ctx.moveTo(side*(i*.2-1.6),43)
  ctx.bezierCurveTo(-2*side,4+1.7*i,13*side,(-3+i)*.7,43*side,(-3+i)*.9)
  ctx.strokeStyle=coal;ctx.lineWidth=.47;ctx.stroke()
 }
 ctx.globalCompositeOperation='destination-out';ctx.globalAlpha=.63
 for(let i=0;i<22000;i++)ctx.fillRect(Math.sin(i*121.35)*45,Math.sin(i*32.271)*45,.05+.15*(i%4),.078)
 const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const mesh=new T.Mesh(new T.PlaneGeometry(91,91),new T.MeshLambertMaterial({map,transparent:true,opacity:.81,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
 mesh.rotation.x=-Math.PI/2;mesh.position.set(x,.136,z);mesh.receiveShadow=true;scene.add(mesh)
}

export function turntable(scene,tar){
 const platform=new T.Group()
 scene.add(platform)
 const alloy=new T.MeshStandardMaterial({color:0x2c383e,metalness:.46,roughness:.78})
 const deck=new T.MeshStandardMaterial({color:0x67777e,map:tar,metalness:.2,roughness:.82})
 const lamp=new T.MeshBasicMaterial({color:0xffc460})
 const add=(geo,mat,h)=>{
  const o=new T.Mesh(geo,mat)
  o.position.y=h;o.receiveShadow=true;platform.add(o);return o
 }
 add(new T.CylinderGeometry(1,.97,.052,96),alloy,-.034)
 add(new T.CylinderGeometry(.937,.95,.016,96),deck,-.01)
 for(let r of [.58,.83,.892,.934,.983]){
  const ring=add(new T.RingGeometry(r,r+.003,128),r===.892?lamp:alloy,.0003)
  ring.rotation.x=-Math.PI/2
 }
 for(let i=0;i<64;i++){
  const a=i*Math.PI/32
  let o=add(new T.BoxGeometry(.005,.003,i%4?.019:.037),i%4?deck:lamp,.0002)
  o.rotation.y=a;o.position.x=Math.sin(a)*.865;o.position.z=Math.cos(a)*.865
  if(i%8===0){
   let strip=add(new T.BoxGeometry(.17,.013,.009),lamp,-.029)
   strip.rotation.y=a;strip.position.x=Math.sin(a)*.998;strip.position.z=Math.cos(a)*.998
  }
 }
 return platform
}
