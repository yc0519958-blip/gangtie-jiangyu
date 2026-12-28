import {fieldTextures} from './meadow.mjs'
import {fleet} from './freight.mjs'
import {catalog as buildings} from './town.mjs'
import {carriage} from './carriage.mjs'
import {canopy} from './woodland.mjs'
import {createRange} from './range.mjs'
import {strikeFX,report} from './strike.mjs'
import {launch,fly,lift as flightHeight,recoil} from './ordnance.mjs'
import {supplyBase,findLanding,besieged} from './logistics.mjs'
import {snapshotBattle,validateBattle} from './campaign.mjs'
import {homeland} from './homeland.mjs'
import {dressField,villageFittings,approachTracks} from './fieldwork.mjs'
import {reflect,waterUniforms} from './reflection.mjs'
import {escarpments} from './escarpment.mjs'
import {setupConsole,banner,pin,burst} from './command.mjs'
import {enamel,prepareFinish,turntable,apron} from './finish.mjs'
import {ix,ramp,heights,banks,distRoad,cover,edges,biome,N,M,step,shift,delta,townAt,
farms,trenches,fields,shore,X,Z,bridges,cross,river,width,bank,locations,roads,noise,hill,elevation,pass,roadDist,towns,reserved,occupied,scatter,rng} from './region.mjs'
import {twinCannon,missileDeck} from './twins.mjs'
import {forge,roster} from './fleet.mjs'
import {buildCity} from './capital.mjs'
import * as T from 'three'
const $=id=>document.getElementById(id),V=T.Vector3,cv=$('field'),fg=$('fx'),ctx=fg.getContext('2d'),mini=$('small'),radar=mini.getContext('2d')
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),PI=Math.PI,TAU=2*PI,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
let seed=4201
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const world=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.5,19800)
let gpu,W,H,scale=293,cx=-3716,cz=975,az=.28,tilt=.812,dirty=true
const sun=new T.DirectionalLight(0xffe3bb,3.27)
sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.058;sun.shadow.bias=-.00016
world.add(new T.HemisphereLight(0xb9d9ff,0x9a8e82,1.42),sun,sun.target)
world.background=new T.Color(0x1c272d)
let hqtex,tex,grass,geo={},mats={},tower=[],pieces={},prefabs={}
function bytes(s){return Uint8Array.from(atob(s),c=>c.charCodeAt(0))}
async function init(){
 gpu=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'})
 gpu.shadowMap.enabled=true;gpu.shadowMap.type=T.PCFShadowMap
 let compressed=new Blob([bytes('MODELS_DATA')]).stream().pipeThrough(new DecompressionStream('gzip'))
 let loader=new T.TextureLoader(),models
 ;[models,grass,tex,hqtex]=await Promise.all([new Response(compressed).json(),loader.loadAsync('GRASS_DATA'),loader.loadAsync('TANK_DATA'),loader.loadAsync('HQ_TEXTURE')])
 hqtex.colorSpace=T.SRGBColorSpace;hqtex.anisotropy=4;grass.wrapS=grass.wrapT=T.MirroredRepeatWrapping;grass.colorSpace=tex.colorSpace=T.SRGBColorSpace;tex.flipY=true;tex.anisotropy=4;grass.anisotropy=4
 for(let [name,d] of Object.entries(models)){
 let p=new T.BufferAttribute(new Float32Array(bytes(d.p).buffer),3),buf=new T.InterleavedBuffer(new Float32Array(bytes(d.a).buffer),9)
 geo[name]=d.ix.map(ix=>{
 let g=new T.BufferGeometry();g.setAttribute('position',p)
 for(let [n,k,o] of [['normal',3,0],['uv',2,3],['color',3,5],['lamp',1,8]])g.setAttribute(n,new T.InterleavedBufferAttribute(buf,k,o))
 g.setIndex(new T.BufferAttribute(new Uint32Array(bytes(ix).buffer),1));g.computeBoundingSphere();return g
 })
 }
 for(let name of ['Factory','Headquarters','Gate','TankFarm'])geo[name]=[buildCity(name)]
 for(let i=1;i<=7;i++)garage[i]=forge(i)
 garage[5].lite=forge(5,false);geo.Miner=[garage[7].hull]
 let occlusion=await new Response(new Blob([bytes('AO_CACHE')]).stream().pipeThrough(new DecompressionStream('gzip'))).json()
 for(let [name,d] of Object.entries(occlusion)){
 let list=garage[name]?[garage[name].hull,garage[name].head].filter(Boolean):[geo[name][0]]
 let a=bytes(d),offset=0
 for(let mesh of list){
 let col=mesh.attributes.color.array,glow=mesh.attributes.lamp.array
 for(let i=0;i<glow.length;i++){
 let t=glow[i]>0?1:a[offset+i]/255
 let scale=garage[name]?t:.58+.42*t
 for(let j=0;j<3;j++)col[i*3+j]*=scale
 }
 offset+=glow.length
 }
 if(offset!==a.length)throw Error('模型校验失败 '+name)
 }
 geo.twin=geo.gun.map(twinCannon)
 garage[4].head=missileDeck(garage[4].head);garage[4].origin=-1.84
 leafMap=await loader.loadAsync("NEEDLES");leafMap.colorSpace=T.SRGBColorSpace;leafMap.anisotropy=4
 await loadGround(loader);fieldTextures(terrainMaps);prepareFinish(gpu,world,studio);let before=world.children.length;terrain();scenery();
 let valley=new T.Group();valley.add(...world.children.slice(before));
 valley.traverse(o=>{if(o.isInstancedMesh&&o.castShadow||o.userData.bank) o.layers.enable(1)})
 for(let group of groves) group.layers.enable(1)
 for(let light of world.children) if(light.isLight)light.layers.enable(1)
 valley.scale.set(2,1.65,2);world.add(valley);strikes=strikeFX(world,battleSound);setup();mapGrid();museum();setupConsole();createTown();resize();if(mode==='fight')city.enter();else if(location.hash==='#world')$('world').click();else if(location.hash==='#battle')$('home').click();else if(location.hash!=='#cards')city.enter();if(location.hash==='#yard'||location.hash==='#country')$('yard').click();if(location.hash==='#cards'){document.body.classList.add('cards');show(0)};if(location.hash==='#forest')$('forestView').click();if(location.hash==='#homes')$('residenceView').click();setupRange();if(location.hash==='#freight')showFreight();$('load').hidden=true;requestAnimationFrame(frame)
}
function material(team,tank){
 let key=team+'_'+tank;if(mats[key])return mats[key]
 let m=enamel(team,tank,tank===2?hqtex:tex)
 return mats[key]=m
}
function model(name,team,x,z,size=1,angle=0){
 let mesh=new T.Mesh(geo[name][0],name=='Miner'?material(team,3):material(team,2))
 mesh.position.set(x,.16,z);mesh.rotation.y=angle;mesh.scale.setScalar(size);mesh.castShadow=mesh.receiveShadow=true;world.add(mesh);return mesh
}
const cube=new T.BoxGeometry(),stone=new T.DodecahedronGeometry(.5),pine=new T.ConeGeometry(.5,1,8),drum=new T.CylinderGeometry(.5,.5,1,16)
let ox=0,oz=0;function anchor(i){[ox,oz]=i==null?[0,0]:delta[i]}
function part(shape,x,y,z,w,h,d,color,a=0){
 let key=shape.uuid
 let entry=pieces[key]??={shape,arr:[]}
 let obj=new T.Object3D();obj.position.set(x+ox,y,z+oz);obj.scale.set(w,h,d);obj.rotation.y=a;obj.updateMatrix();entry.arr.push([obj.matrix,new T.Color(color)])
}
function cladding(mat,instanced){
 mat.onBeforeCompile=s=>{
 s.uniforms.masonry={value:terrainMaps.earthD.value}
 s.vertexShader='varying vec3 panelP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npanelP='+(instanced?'(instanceMatrix * vec4(position,1.)).xyz':'position')+';')
 s.fragmentShader='uniform sampler2D masonry;varying vec3 panelP;\n'+s.fragmentShader.replace('#include <color_fragment>',[
 '#include <color_fragment>',
 'vec3 np=abs(normalize(cross(dFdx(panelP),dFdy(panelP))));',
 'vec2 coord=np.y>.76?panelP.xz:(np.z>np.x?panelP.xy:panelP.zy);',
 'vec2 d=abs(fract(coord/vec2(2.5,1.5)+.5)-.5)*vec2(2.5,1.5);',
 'float pix=max(.002,length(fwidth(coord)));',
 'float g=fract(sin(dot(floor(coord*25.),vec2(13.01,74.19)))*4931.0);',
 'float m=fract(sin(dot(floor(coord/vec2(2.5,1.5)),vec2(13.14,65.31)))*1356.0);',
 'float edge=min(d.x,d.y);',
 'float damp=1.-smoothstep(.06,.24,pix);',
 'float seam=1.-smoothstep(.007,.015+pix,edge);',
 'float bolt=1.-smoothstep(.016,.027+pix,length(d-.097));',
 'float dust=smoothstep(.05,1.33,panelP.y);',
 'float mottling=texture2D(masonry,coord/11.3).g/.412;',
 'diffuseColor.rgb*=clamp(.59+.39*mottling,.59,1.29);',
 'diffuseColor.rgb*= (.77+.16*m+.26*(g-.45)*damp) * (.77+.23*dust) * (1.-damp*(.68*seam+.5*bolt));',
 'diffuseColor.rgb+=.042*damp*(1.-smoothstep(.004,.014+pix,abs(edge-.03)));'
 ].join('\n'))
 }
 mat.customProgramCacheKey=()=>instanced?'yard':'auxiliary'
 return mat
}
let contact
function footprint(){
 if(!contact){
 let pad=document.createElement('canvas');pad.width=pad.height=128
 let c=pad.getContext('2d'),g=c.createRadialGradient(64,64,10,64,64,64)
 g.addColorStop(0,'#160d07cf');g.addColorStop(.57,'#1d120a99');g.addColorStop(1,'#170e0800')
 c.fillStyle=g;c.fillRect(0,0,128,128)
 contact=new T.Mesh(new T.PlaneGeometry(11,17),new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(pad),depthWrite:false}))
 contact.rotation.x=-PI/2;contact.position.set(0,.042,-.76)
 }
 return contact.clone()
}
// Cull distant ore beds, buildings and rocks as spatial batches in street views.
function clusters(rows,xz){
 if(rows.length<360)return [rows]
 const bins=new Map()
 for(const row of rows){
  const [x,z]=xz(row),key=Math.floor(x/640)+32*Math.floor(z/640)
  if(!bins.has(key))bins.set(key,[])
  bins.get(key).push(row)
 }
 return bins.values()
}
function bake(){
 for(let {shape,arr:rows} of Object.values(pieces))for(const arr of clusters(rows,([m])=>[m.elements[12],m.elements[14]])){
 let m=new T.InstancedMesh(shape,(shape===cube||shape===drum)?cladding(new T.MeshLambertMaterial(),true):shape.userData.ore?new T.MeshStandardMaterial({roughness:.41,metalness:.42}):new T.MeshLambertMaterial(),arr.length)
 arr.forEach(([t,c],i)=>{m.setMatrixAt(i,t);m.setColorAt(i,c)});world.add(m);m.receiveShadow=true;m.castShadow=true
 }
 pieces={}
}
let leafMap,flowTime={value:0},groves=[],ambient=[],aero=[],treeFacing={value:new T.Vector3()}
let reliefMap
// Periodic multi-scale mineral grain for all three projection axes.
function grainMap(){
 const n=512,buf=new Uint8Array(n*n*4),r=rng(998)
 let layers=[8,16,32,64,128,256,512].map(d=>[d,Float32Array.from({length:d*d},r)])
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
 let val=.0
 for(let [d,p] of layers){
 let x=i*d/n,y=j*d/n,u=x|0,v=y|0,a=x-u,b=y-v
 let q=(s,t)=>p[((v+t)%d)*d+(u+s)%d]
 val+=((1-a)*((1-b)*q(0,0)+b*q(0,1))+a*((1-b)*q(1,0)+b*q(1,1))-.5)
 }
 let k=4*(j*n+i);buf[k]=255*r();buf[k+1]=Math.max(0,Math.min(255,121+val*82));buf[k+2]=255*r();buf[k+3]=255
 }
 let tex=new T.DataTexture(buf,n,n);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true;tex.needsUpdate=true;tex.minFilter=T.LinearMipMapLinearFilter;tex.magFilter=T.LinearFilter;return tex
}
function hardstand(x,z,w,d,y,tone,deck=false){
 const g=new T.PlaneGeometry(w,d).rotateX(-PI/2)
 const mat=new T.MeshLambertMaterial({map:terrainMaps.tarD.value,color:tone})
 mat.onBeforeCompile=s=>{
 s.uniforms.earthD=terrainMaps.earthD
 s.uniforms.yardSide={value:!deck&&w>85?(x<0?1:-1):0}
 s.uniforms.isDeck={value:deck?1:0}
 s.vertexShader='varying vec2 slab;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nslab=position.xz;')
 s.fragmentShader='varying vec2 slab;uniform sampler2D earthD;uniform float isDeck,yardSide;\n'+s.fragmentShader.replace('#include <map_fragment>',`
 float dirt=texture2D(earthD,slab/36.).g/.411;
 float tar=texture2D(map,slab/15.).g/.385;
 vec2 edge=abs(fract(slab/5.+.5)-.5)*5.;
 float px=clamp(fwidth(slab.x),.02,.4);
 float joint=1.-smoothstep(.023,.045+px*.6,min(edge.x,edge.y));
 float variation=fract(sin(dot(floor(slab/5.+.5),vec2(15.2,51.4)))*315.35);
 float lines=isDeck>0.?abs(abs(slab.y)-4.):min(abs(slab.x),abs(slab.y));
 float tire=(1.-smoothstep(.15,.79,abs(lines-1.3)))*.2;
 float grit=.43*dirt+.91*tar-.36;
 if(yardSide!=0.){
  vec2 p=vec2(slab.x*yardSide,slab.y);
  vec2 office=abs(p+vec2(4.,0.))-vec2(16.,12.);
  vec2 hangar=abs(p-vec2(15.,-29.))-vec2(12.,9.);
  float rim=45.-max(abs(p.x),abs(p.y));
  float zone=min(min(max(office.x,office.y),max(hangar.x,hangar.y)),rim);
  grit*=.51+.49*smoothstep(-.7,3.,zone+1.5*(dirt-1.));
 }
 diffuseColor.rgb*=clamp(grit*(.9+variation*.18)-tire,.29,1.61)*(1.-.53*joint*(1.-isDeck));
 `)
 }
 const plane=new T.Mesh(g,mat)
 plane.position.set(x,y,z);plane.receiveShadow=true;world.add(plane)
}

function pads(){
 for(let [i,[x,z]] of locations.entries()){
 let large=i===0||i===4
 if(large)x+=i===0?4:-3
 let w=large?91:35,d=large?91:26
 hardstand(x,z,w,d,.117,0x857f73)
 for(let s of [-1,1]){
 part(cube,x,.122,z+s*(d/2-1),w-2,.02,.23,0xe7be72)
 part(cube,x+s*(w/2-1),.122,z,.23,.02,d-2,0xe7be72)
 if(large)for(let k=-4;k<=4;k++){
 part(cube,x+1.32*k,.137,z+s*41,.58,.031,2.46,0xe2d6bb)
 part(cube,x+s*41,.137,z+1.32*k,2.46,.031,.58,0xe2d6bb)
 }
 }
 }
 for(let [x,z,a,b] of fields){
 part(cube,a,0,b,16,.206,14,0x766d5b)
 }
 part(cube,-1618,.01,-481,159,.23,26,0x5b5951)
 for(let i=-17;i<=17;i++)part(cube,-1618+i*4,.147,-481,2.46,.022,.39,0xf1e5b4)
}
function pickLand(x,y){
 let p=unproject(x,y),t=0
 // Walk down the orthographic ray to the first terrain intersection.
 let dx=Math.sin(az)/Math.tan(tilt),dz=Math.cos(az)/Math.tan(tilt)
 for(let h=540;h>=0;h-=3){
 let a=p.x+h*dx,b=p.z+h*dz
 if(h<=Whill(a,b)){
 let high=h+3;t=h
 for(let k=0;k<12;k++){
 let mid=(t+high)/2
 if(mid<=Whill(p.x+mid*dx,p.z+mid*dz))t=mid
 else high=mid
 }
 break
 }
 }
 return {x:p.x+t*dx,z:p.z+t*dz}
}


const terrainMaps={}
async function loadGround(loader){
 await Promise.all(Object.entries({"turfD":"__TILE_turfD__","turfN":"__TILE_turfN__","cragD":"__TILE_cragD__","cragN":"__TILE_cragN__","snowpackD":"__TILE_snowpackD__","snowpackN":"__TILE_snowpackN__","screeD":"__TILE_screeD__","screeN":"__TILE_screeN__","dunesD":"__TILE_dunesD__","dunesN":"__TILE_dunesN__","earthD":"__TILE_earthD__","tarD":"__TILE_tarD__","tarN":"__TILE_tarN__"}).map(async ([key,url])=>{
 let t=await loader.loadAsync(url)
 t.wrapS=t.wrapT=T.RepeatWrapping
 t.anisotropy=2
 terrainMaps[key]={value:t}
 }))
}

function terrain(){
 const tracks=approachTracks(towns,fields,locations,X,Z,step)
 let grain=grainMap();pads();makeDetails()
 const mat=new T.MeshLambertMaterial({map:grain,vertexColors:true})
 mat.onBeforeCompile=s=>{
 Object.assign(s.uniforms,terrainMaps)
 const link='varying vec3 pos3,attr,faceN; varying float occlusion,trackDist;\n'
 s.vertexShader='attribute float baked,track; attribute vec3 region; '+link+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npos3=position;attr=region;faceN=normal;occlusion=baked;trackDist=track;')
 s.fragmentShader=link+`
 uniform sampler2D turfD,turfN,earthD,cragD,cragN,snowpackD,snowpackN,screeD,screeN,dunesD,dunesN;
 `+s.fragmentShader.replace('#include <color_fragment>','').replace('#include <map_fragment>',`
 vec2 p=pos3.xz;
 vec3 n=normalize(faceN);
 float slope=1.-abs(n.y);
 float macro=texture2D(map,p/286.).g;
 float grainA=texture2D(map,p.yx/58.).g;
 float grainB=texture2D(map,p/14.).g;
 float breakup=macro*.32+grainA*.45+grainB*.23-.474;
 vec2 uv=p+vec2(macro,grainA)*1.21;
 vec2 rot=mat2(.8,.6,-.6,.8)*p;
 float dry=smoothstep(.04,.94,attr.y+breakup*.41);
 float cold=max(0.,-attr.y);
 float moss=smoothstep(.16,.72,grainA+.45*(macro-.45));
 vec3 meadow=texture2D(turfD,uv/19.).rgb/vec3(.431,.377,.244);
 vec3 pasture=texture2D(turfD,rot/73.).rgb/vec3(.431,.377,.244);
 vec3 soil=texture2D(earthD,rot/42.).rgb/vec3(.5,.412,.354);
 vec3 sand=texture2D(dunesD,uv/54.).rgb/vec3(.625,.54,.505);
 vec3 gravel=texture2D(screeD,uv/10.).rgb/vec3(.475,.425,.358);
 vec3 grit=clamp(soil,vec3(.18),vec3(1.7));
 vec3 base=vColor.rgb*mix(vec3(.83,.92,1.),vec3(1.1,1.06,.91),macro);
 float dirt=smoothstep(.48,.86,grainA+.26*(grainB-.5)+.17*(soil.r-1.));
 float crop=texture2D(map,rot/168.).g;
 base*=mix(vec3(.86,.92,.87),vec3(1.13,1.064,.97),smoothstep(.24,.72,crop))*mix(.92,1.08,moss);
 vec3 lawn=base*pow(clamp(meadow*.60+pasture*.40,vec3(.15),vec3(1.9)),vec3(1.8));
 lawn=mix(lawn,(base*.54+vec3(.082,.049,.024))*pow(grit,vec3(2.)),dirt*.86);
 vec3 ground=mix(lawn,base*(sand*sand*.75+grit*grit*.25),dry);
 vec2 bump=mix(texture2D(turfN,uv/19.).rg,texture2D(dunesN,uv/54.).rg,dry)*2.-1.;
 float drift=pos3.y+cold*107.+breakup*57.+14.*(soil.r-1.)-dry*137.;
 float white=smoothstep(75.,131.,drift-48.*slope);
 vec3 frost=texture2D(snowpackD,uv/38.).rgb/.65;
 vec3 snowCol=mix(base,vec3(.645,.73,.83),.59)*frost*frost;
 ground=mix(ground,snowCol,white);
 bump=mix(bump,texture2D(snowpackN,uv/38.).rg*2.-1.,white);
 vec3 weight=pow(abs(n),vec3(4.));weight/=dot(weight,vec3(1.));
 vec3 q=pos3/54.+.032*vec3(grainA,macro,grainA);
 vec3 stone=(texture2D(cragD,q.zy).rgb*weight.x+texture2D(cragD,q.xz).rgb*weight.y+texture2D(cragD,q.xy).rgb*weight.z)/vec3(.51,.412,.318);
 vec3 rockTint=mix(mix(vec3(.171,.164,.148),vec3(.115,.132,.158),cold),vec3(.355,.154,.076),dry);

 vec2 sectionUV=vec2((pos3.x+.57*pos3.z)/94.,pos3.y/67.+.048*macro);
 vec3 layer=texture2D(cragD,sectionUV).rgb/vec3(.51,.412,.318);
 float bed=sin(pos3.y*.82+pos3.x*.021+grainA*3.6+layer.g*2.);
 stone=mix(stone,stone*layer,.54);
 float cliffs=smoothstep(.043,.278,slope+breakup*.31+(1.-stone.g)*.176+smoothstep(27.,126.,pos3.y)*.073-white*.048);
 vec3 cliff=rockTint*pow(min(stone,vec3(2.)),vec3(1.88))*(.73+.44*macro+.19*bed*(.26+dry));
 float fissure=1.-smoothstep(.016,.075,abs(fract(pos3.y*.155+rot.x*.007+macro*.87+layer.r*.23)-.5));
 cliff*=1.-fissure*(.23+dry*.27);
 ground=mix(ground,cliff,cliffs);
 bump=mix(bump,texture2D(cragN,q.xz+q.y*.65).rg*2.-1.,cliffs);
 ground*=mix(1.,clamp(occlusion*occlusion,.17,1.29),max(white*.62,cliffs));
 float shoreDist=attr.x+breakup*7.+(gravel.r-1.)*1.6;
 float wetZone=1.-smoothstep(.5,6.5,shoreDist);
 float bankMix=1.-smoothstep(4.,13.,shoreDist);
 float rockMix=1.-smoothstep(1.,11.,shoreDist+breakup*12.+(macro-.47)*13.);
 vec3 beach=mix(vec3(.39,.306,.19)*sand*sand,vec3(.253,.21,.16)*gravel*gravel,rockMix);
 ground=mix(ground,beach*(1.-.47*wetZone),bankMix);
 vec2 shN=texture2D(screeN,uv/10.).rg*2.-1.;
 bump=mix(bump,shN,rockMix);
 float vergeDist=trackDist+breakup*3.+(gravel.g-1.)*.86;
 float pathWeight=(1.-smoothstep(-.82,2.3,vergeDist))*smoothstep(2.,8.,attr.x)*(1.-cliffs);
 float wheel=1.-smoothstep(.09,.58,abs(vergeDist+.41));
 vec3 dirtLane=mix(vec3(.312,.226,.137),vec3(.36,.345,.317),white)*pow(grit,vec3(1.68))*(.84+.16*gravel.g-.14*wheel);
 ground=mix(ground,dirtLane,pathWeight*.97);
 bump=mix(bump,shN,pathWeight*.54);
 float verge=attr.z+breakup*5.+(soil.g-1.)*1.95;
 float shoulder=(1.-smoothstep(6.,13.8,verge))*smoothstep(1.,7.,attr.x);
 vec3 roadSoil=mix(vec3(.204,.151,.088),vec3(.24,.23,.218),cold)*grit*grit;
 ground=mix(ground,roadSoil*(.75+.28*gravel.g),shoulder);
 bump=mix(bump,shN,shoulder*.72);
 diffuseColor.rgb=clamp(ground*max(.42,1.+.91*breakup),vec3(.003),vec3(.96));
 `).replace('#include <normal_fragment_maps>',`
 vec3 perturb=mat3(viewMatrix)*vec3(bump.x,0.,bump.y);
 normal=normalize(normal+.89*(perturb-dot(perturb,normal)*normal));
 `).replace('#include <opaque_fragment>',`float edge=max(abs(pos3.x)/2520.,abs(pos3.z)/1512.);
 float ridge=smoothstep(26.,188.,pos3.y);
 float skylight=1.-smoothstep(.02,.48,dot(normal,normalize(mat3(viewMatrix)*vec3(-.8,.79,.61))));
 outgoingLight+=vec3(.011,.023,.04)*skylight*(.4+ridge);
 outgoingLight=mix(outgoingLight,vec3(.011,.02,.027),smoothstep(.959,1.,edge));
 #include <opaque_fragment>`)
 }
 const blue=new T.MeshLambertMaterial({map:grain})
 blue.onBeforeCompile=s=>{
 Object.assign(s.uniforms,waterUniforms)
 s.uniforms.time=flowTime
 s.uniforms.screeD=terrainMaps.screeD
 s.vertexShader='attribute float depthB; varying float dep; varying vec2 wp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwp=position.xz;dep=depthB;')
 s.fragmentShader='uniform sampler2D reflectionImage;uniform mat4 reflectionMatrix;uniform float reflectionGain;uniform sampler2D screeD;uniform float time;varying float dep; varying vec2 wp;\n'+s.fragmentShader.replace('#include <map_fragment>',`
 float wave=texture2D(map,wp/38.+time*.012).g;
 float swell=texture2D(map,wp*vec2(.016,.055)+vec2(.001,-.016)*time).g;
 float a=texture2D(map,wp*vec2(.047,.22)-time*vec2(.021,.106)+wave*.15).g;
 float b=texture2D(map,wp.yx*vec2(.128,.034)+time*vec2(.049,-.031)).g;
 float d=dep+(a+b)*1.62;
 vec3 bed=texture2D(screeD,(wp+vec2(a,b)*.27)/10.).rgb;
 vec3 shallow=mix(bed*bed*vec3(.65,.91,.77)+vec3(.02,.077,.055),vec3(.069,.245,.184),smoothstep(-.2,4.5,d));
 vec3 water=mix(shallow,vec3(.011,.089,.117),smoothstep(.2,21.,d));
 water=mix(water,vec3(.009,.048,.085),smoothstep(19.,75.,d));

 float wind=texture2D(map,wp*vec2(.006,.015)+time*.006).g;
 vec2 drift=wp+vec2(swell*1.8,wave*.9-time*.44);
 float tide=texture2D(map,drift*vec2(.019,.164)).g;
 float glint=smoothstep(.73,1.06,tide*.72+b*.28+.15*(wind-.55));
 vec3 sky=mix(vec3(.012,.072,.09),vec3(.084,.18,.25),wind);
 water=mix(water,sky,smoothstep(.1,17.,d)*.39);
 if(reflectionGain>0.){
   vec4 reflected=reflectionMatrix*vec4(2.*wp.x,-3.861,2.*wp.y,1.);
   vec2 duv=reflected.xy/reflected.w*.5+.5+vec2(wave+b-.98,tide+a-.96)*vec2(.004,.012);
   vec4 refl=texture2D(reflectionImage,duv);
   float edgeFade=smoothstep(0.,.025,min(min(duv.x,duv.y),min(1.-duv.x,1.-duv.y)));
   float coverage=reflectionGain*refl.a*edgeFade*smoothstep(-.25,3.,d);
   float glancing=pow(1.-abs(viewMatrix[1].z),2.);
   vec3 mirror=refl.rgb*vec3(.55,.69,.72);
   water=mix(water,mirror,coverage*(.52+.38*glancing));
  }
  water+=vec3(.59,.67,.64)*glint*smoothstep(.2,.78,swell);
 water+=vec3(.046,.067,.084)*smoothstep(.46,.89,swell);
 float foam=1.-smoothstep(.23,1.37,abs(d-3.2-1.6*sin(wave*4.+time*1.21)-swell*2.3));
 water+=vec3(.31,.36,.37)*foam*smoothstep(.44,.89,tide+.25*wind)*smoothstep(.36,.69,wind);
 water+=vec3(.42,.48,.45)*smoothstep(1.25,1.89,a+b+swell*.21);
 water+=vec3(.12,.16,.148)*smoothstep(.67,.91,swell)*(1.-smoothstep(.11,.86,abs(d-3.8+wave*1.3)));
 water+=vec3(.32,.41,.43)*(1.-smoothstep(.06,1.44,abs(d-1.15-.39*sin(wave*8.+time))))*(.09+smoothstep(.34,.9,b));
 diffuseColor.rgb=water*(.56+.36*a+.19*b+.4*wave)*(1.-.68*smoothstep(.957,1.,max(abs(wp.x)/2520.,abs(wp.y)/1512.)));
 `)
 }

 reliefMap=document.createElement('canvas');reliefMap.width=N;reliefMap.height=M
 let c=reliefMap.getContext('2d'),im=c.createImageData(N,M)
 for(let j=0;j<M-1;j+=112)for(let i=0;i<N-1;i+=112){
 let nx=Math.min(112,N-1-i),nz=Math.min(112,M-1-j),g=new T.PlaneGeometry(1,1,nx,nz).rotateX(-PI/2)
 let track=new Float32Array(g.attributes.position.count),ao=new Float32Array(g.attributes.position.count);let p=g.attributes.position,nd=g.attributes.normal,attr=new Float32Array(p.count*3),color=new Float32Array(p.count*3),dep=new Float32Array(p.count),faces=[]
 for(let k=0;k<p.count;k++){
 let u=i+k%(nx+1),v=j+Math.floor(k/(nx+1)),m=u+v*N,x=u*step-X,z=v*step-Z,h=heights[m],b=banks[m],dr=distRoad[m]
 p.setXYZ(k,x,h,z)
 let dx=((heights[m+1]??h)-(heights[m-1]??h))/7,dz=((heights[m+N]??h)-(heights[m-N]??h))/7,r=1/Math.sqrt(1+dx*dx+dz*dz)
 nd.setXYZ(k,-dx*r,r,-dz*r)
 let ice=Math.max(0,-biome[m]),sand=Math.max(0,biome[m])
 let f=noise(x/170,z/133)*.49+noise(x/44,z/55)*.31+noise(x/12,z/11)*.2
 let meadow=ramp(.23,.78,f+Math.sin(x/500)*.052)
 let R=157-meadow*79,G=133-meadow*24,B=79-meadow*23
 function mix(a,b,c,q){R+=(a-R)*q;G+=(b-G)*q;B+=(c-B)*q}
 const belt=(1-ramp(85,132,Math.abs(x+1848)))*(1-ramp(68,122,Math.abs(z-648)))
 mix(72+f*33,98+f*26,46+f*19,belt*(.62+.23*noise(x/15,z/18)))
 mix(42,76,58,cover[m]*.96)
 mix(202,131,78,sand)
 mix(105,121,122,ice)
 mix(116+54*sand,107+3*sand,94-24*sand,ramp(.06,.57,1-r+h*.004))
 mix(197,169,123,(1-ramp(2,13,b))*.84)
 mix(216,225,237,ramp(83,150,h+ice*102+27*f-40*(1-r)-sand*128))
 let sun=0
 for(let q of [1,2,4,7,12,19,29,41]){let a=m+Math.floor(q*.76)*N-q;sun=Math.max(sun,((heights[a]??h)-h)/(q*3.5))}
 let l=(.84+.31*noise(x/18,z/16))*(1-.37*ramp(.58,1.27,sun))*(1-.2*cover[m])
 let concavity=0
 for(let gap of [2,7,18]){
 if(u<gap||u>=N-gap||v<gap||v>=M-gap)continue
 let lap=(heights[m+gap]+heights[m-gap]+heights[m+gap*N]+heights[m-gap*N]-4*h)/(gap*step)
 concavity+=clamp(lap,-.49,1.22)
 }
 l*=clamp(1-.117*concavity,.64,1.16)
 l*=forest.shade[m]*(.83+.24*ramp(.21,.64,noise(x/295+1,z/164)*.71+noise(x/106,z/80)*.29));track[k]=tracks[m];ao[k]=l;R*=l;G*=l;B*=l
 color[k*3]=(R/255)**2.2;color[k*3+1]=(G/255)**2.2;color[k*3+2]=(B/255)**2.2
 attr[k*3]=b;attr[k*3+1]=biome[m];attr[k*3+2]=Math.min(dr,24)
 let L=.8+.27*(dx-dz)*r
 im.data[4*m]=b<1?31:R*L;im.data[4*m+1]=b<1?88:G*L;im.data[4*m+2]=b<1?103:B*L;im.data[4*m+3]=255
 dep[k]=-b
 if(k>nx&&k%(nx+1)&&Math.max(dep[k],dep[k-1],dep[k-nx-1],dep[k-nx-2])>=-1)faces.push(k-nx-2,k-1,k-nx-1,k-1,k,k-nx-1)
 }
 g.setAttribute('track',new T.BufferAttribute(track,1));g.setAttribute('baked',new T.BufferAttribute(ao,1));g.setAttribute('region',new T.BufferAttribute(attr,3));g.setAttribute('color',new T.BufferAttribute(color,3))
 let earth=new T.Mesh(g,mat);earth.userData.bank=true;earth.receiveShadow=true;world.add(earth)
 if(faces.length){
 let w=new T.BufferGeometry(),wp=p.clone()
 for(let k=0;k<wp.count;k++)wp.setY(k,-2.34)
 w.setAttribute('position',wp);w.setAttribute('depthB',new T.BufferAttribute(dep,1));w.setIndex(faces);w.computeVertexNormals()
 let sea=new T.Mesh(w,blue);sea.receiveShadow=true;world.add(sea)
 }
 }
 c.putImageData(im,0,0)
 highways()
}
function highways(){
 let pavement=new T.MeshLambertMaterial({map:terrainMaps.tarD.value,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 pavement.onBeforeCompile=s=>{
 s.uniforms.tarN=terrainMaps.tarN
 s.uniforms.earthD=terrainMaps.earthD
 s.fragmentShader='uniform sampler2D tarN,earthD;\n'+s.fragmentShader.replace('#include <map_fragment>',`
 vec2 m=vMapUv;
 float side=abs(m.x);
 vec3 asphalt=texture2D(map,m/12.7).rgb/vec3(.4,.385,.404);
 float dust=texture2D(earthD,m/21.).g/.411;
 float wear=texture2D(map,m.yx/3.6).r;
 float lineWidth=clamp(fwidth(m.x)*.37,.056,.28);
 float stripe=(1.-smoothstep(.09,.09+lineWidth,side))*step(2.6,mod(m.y,7.))+(1.-smoothstep(.103,.103+lineWidth,abs(side-5.65)));
 float tire=1.-smoothstep(.16,.68,abs(abs(side-2.88)-1.09));
 vec3 road=vec3(.078,.075,.072)*asphalt*asphalt*(.71+.43*wear+.18*dust-.19*tire);
 road=mix(road,vec3(.19,.139,.099)*dust*dust,smoothstep(4.83,7.,side+.95*(dust-1.))*.84);
 diffuseColor.rgb=mix(road,mix(vec3(.72,.515,.218),vec3(.69,.634,.51),step(2.,side)),.76*stripe*smoothstep(.31,.52,wear+.075*(dust-1.)));
 `).replace('#include <normal_fragment_maps>',`
 normal=normalize(normal+mat3(viewMatrix)*vec3(texture2D(tarN,m/12.7).r-.5,0.,texture2D(tarN,m/12.7).g-.5)*1.43);
 `)
 }

 const positions=[],uv=[],ids=[]
 for(let path of roads)for(let j=1;j<path.length;j++){
 let [x,z]=path[j-1],[a,b]=path[j],d=Math.hypot(a-x,b-z),s=(b-z)/d,c=(a-x)/d
 let n=Math.ceil(d/4),last=-1
 // Join the verge and road paint at bends using adjacent segment bisectors.
 function mitre(p,q){
  let du=q[0]-p[0],dv=q[1]-p[1],len=Math.hypot(du,dv)||1
  let b=dv/len,a=du/len,v=Math.max(.78,1+s*b+c*a)
  return [(s+b)/v,(c+a)/v]
 }
 let start=j===1?[s,c]:mitre(path[j-2],path[j-1])
 let end=j===path.length-1?[s,c]:mitre(path[j],path[j+1])
 for(let i=0;i<=n;i++){
 let u=x+(a-x)*i/n,v=z+(b-z)*i/n
 if(bank(u,v)<6||Math.abs(u+1896)<44&&Math.abs(v-496)<44||Math.abs(u-1897)<44&&Math.abs(v+580)<44){last=-1;continue}
 let k=positions.length/3
 let [sin,cos]=i===0?start:i===n?end:[s,c]
 for(let t of [-6.6,6.6]){positions.push(u+t*sin,.052,v-t*cos);uv.push(t,d*i/n)}
 if(last>=0)ids.push(last,k,last+1,k,k+1,last+1)
 last=k
 }
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ids);g.computeVertexNormals()
 let mesh=new T.Mesh(g,pavement);mesh.receiveShadow=true;world.add(mesh)
}


// Three-dimensional tree canopies with layered, alpha-tested foliage for ground views.
let closeForests=[]
function terrainShade(){
 let objects=scatter();let gentle=(x,z,limit)=>{
 let k=ix(x,z)
 return Math.hypot(heights[k+1]-heights[k-1],heights[k+N]-heights[k-N])<limit*7
 }
 objects.trees=objects.trees.filter(([x,z])=>gentle(x,z,.99))
 objects.rocks=objects.rocks.filter(([x,z,h,r])=>gentle(x,z,.84)&&Math.abs(x)<X-66&&Math.abs(z)<Z-66&&(hill(x,z)<38||r<.37));let shade=new Float32Array(heights.length).fill(1)
 for(let [x,z,h] of objects.trees){
 let n=ix(x,z)
 for(let j=-4;j<=2;j++)for(let i=-2;i<=5;i++){
 let m=n+j*N+i
 let a=(i*step+(n%N)*step-X-x)/h,b=(j*step+Math.floor(n/N)*step-Z-z)/h
 let ray=a*.8-b*.6,across=b*.8+a*.6
 let t=1-Math.min(1,((ray-.31)/.73)**2+(across/.31)**2)
 shade[m]=Math.min(shade[m],1-t*.49)
 }
 }
 for(let [x,z,h] of objects.rocks){
 let n=ix(x,z)
 for(let j=-3;j<=2;j++)for(let i=-2;i<=3;i++){
 let m=n+j*N+i
 let a=(i*step+(n%N)*step-X-x)/h,b=(j*step+Math.floor(n/N)*step-Z-z)/h
 shade[m]=Math.min(shade[m],1-.61*Math.max(0,1-((a-.15)**2+(b+.1)**2)*1.8))
 }
 }
 return {objects,shade}
}
const forest=terrainShade()


function woodlands(){
 let {trees,rocks}=forest.objects
 let groups=[[],[],[],[]]
 // Windbreaks and orchard trees flanking the lanes. Keep the station
 // platform, doors, cart tracks and the square unobstructed.
 for(const [x,z] of [[-1273,144],[-1274,158],[-1272,175],[-1272,195],[-1271,205],[-1274,223],
  [-1255,148],[-1255,170],[-1255,195],[-1256,226],[-1245,156],[-1228,184],[-1216,184],
  [-1230,197],[-1216,206],[-1246,219],[-1230,225],[-1210,222],[-1231,137]]){
  const r=noise(x,z)
  groups[r>.87?3:2].push([x,z,7.3+5.8*r,r])
 }
 for(const [x,z,w,d,h] of towns){
  if(h>10||x>-1280&&x<-1200&&z>100&&z<245)continue
  for(const side of [-1,1]){
   const u=x+side*(w*.5+3.4),v=z-d*.35,r=noise(u,v)
   if(r>.18&&roadDist(u,v)>10&&bank(u,v)>8&&!occupied(u,v)&&hill(u,v)<1.3)
    groups[v<-550?1:r>.88?3:2].push([u,v,6.7+r*6.2,r])
  }
 }
 for(let [x,z,h,k,r] of trees){
  const zone=noise(x/46+18,z/52),age=noise(x/74,z/83)
  if(k===2&&zone<.46)k=1
  if(k===1&&zone>.73)k=2
  if(k===0&&z>-460&&zone>.76&&r>.36)k=1
  const type=k?k+1:r*.54+age*.46<.51?0:1
  h*=.84+.35*age
  groups[type].push([x,z,h,r])
  // Shorter trees form a broken edge around the taller canopy.
  if(r<.24&&cover[ix(x,z)]>.16){
   const u=x+Math.sin(38*r)*h*.38,v=z+Math.cos(38*r)*h*.4
   if(!reserved(u,v)&&bank(u,v)>5&&Math.abs(hill(u,v)-hill(x,z))<1.8)
    groups[z<-460?1:2].push([u,v,h*(.17+r*.64),1-r])
  }
  // Mixed-age growth along forest boundaries.
  if(r>.38&&cover[ix(x,z)]>.24){
   let u=x+Math.sin(x+z)*h*.46,v=z+Math.cos(x-z)*h*.49
   if(!reserved(u,v)&&bank(u,v)>4&&Math.abs(hill(u,v)-hill(x,z))<2.6)
    groups[k?k+1:r>.65?1:0].push([u,v,h*(.36+.24*noise(x,z)),1-r])
  }
 }
 for(let i=0;i<4;i++){
 let geom=new T.PlaneGeometry(1,1).translate(0,.47,0),uv=geom.attributes.uv
 for(let j=0;j<uv.count;j++)uv.setX(j,(uv.getX(j)*.992+i+.004)/4)
 let mat=new T.MeshBasicMaterial({map:leafMap,alphaTest:.41,side:T.DoubleSide})
 mat.onBeforeCompile=s=>{
 s.uniforms.facing=treeFacing
 s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight*=.56+.69*smoothstep(.02,.94,vMapUv.y);\n#include <opaque_fragment>')
 s.fragmentShader='varying float frosted;\n'+s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight+=vec3(.38,.44,.49)*frosted*smoothstep(.44,.84,vMapUv.y)*smoothstep(.15,.57,texture2D(map,vMapUv).g);\n#include <opaque_fragment>')
 s.vertexShader='varying float frosted;uniform vec3 facing;\n'+s.vertexShader.replace('#include <project_vertex>',`
 frosted=instanceMatrix[2][2]-1.;
 vec3 local=vec3(facing.x,0.,-facing.y)*position.x*instanceMatrix[0][0];
 local+=vec3(0.,1.,0.)*position.y*instanceMatrix[1][1];
 local-=vec3(facing.y,0.,facing.x)*position.y*instanceMatrix[1][1]*facing.z;
 vec4 mvPosition=modelViewMatrix*vec4(instanceMatrix[3].xyz+local,1.);
 gl_Position=projectionMatrix*mvPosition;`)
 }
 const [crown,bark]=canopy(i)
 // Smaller batches keep off-camera crowns out of the shadow and colour passes.
 for(const far of [true,false]){
  const size=far?480:144,tiles=new Map()
  for(const row of groups[i]){
   const key=Math.floor(row[0]/size)+Math.floor(row[1]/size)*64
   if(!tiles.has(key))tiles.set(key,[])
   tiles.get(key).push(row)
  }
  for(const group of tiles.values()){
   const batch=new T.InstancedMesh(far?geom:crown,far?mat:bark,group.length)
   const matrix=new T.Matrix4(),color=new T.Color(),s=new V()
   group.forEach(([x,z,h,k],j)=>{
    const cold=biome[ix(x,z)]<-.35
    const w=h*(i<2?.69+k*.3:.83+k*.37)
    if(far)matrix.makeScale(w,h,cold?2:1)
    else matrix.makeRotationY(k*6.28+x*.49).scale(s.set(w,h,w*(.85+.25*noise(x,z))))
    batch.setMatrixAt(j,matrix.setPosition(x,elevation(x,z)-.19,z))
    const tint=noise(x/22,z/22)
    color.set(cold?0xc6e1ff:k>.83?0xffd496:k>.5?0xf2edb3:k>.22?0xe4ffd7:0xabcac0)
    batch.setColorAt(j,color.multiplyScalar((.72+.63*tint+.29*k)*(far?.88:1)))
   })
   batch.castShadow=batch.receiveShadow=!far
   ;(far?groves:closeForests).push(batch)
   world.add(batch)
  }
 }
 }
 for(let k=0;k<4;k++){
 let geo=new T.IcosahedronGeometry(.5,1),p=geo.attributes.position
 for(let i=0;i<p.count;i++){
 let x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=.67+.58*noise(x*5+k,z*4+y)
 p.setXYZ(i,x*f+Math.max(0,y)*.421,Math.min(.32+x*.25,y*f),z*f+.075*Math.sin(x*9.))
 }
 geo.computeVertexNormals()
 let mat=new T.MeshLambertMaterial({map:terrainMaps.cragD.value})
 mat.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 rock;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrock=position;')
 s.fragmentShader='varying vec3 rock;\n'+s.fragmentShader.replace('#include <map_fragment>',`

 vec3 stone=texture2D(map,rock.xz*.66+rock.y*.51).rgb;
 float crack=texture2D(map,rock.zy*1.56+rock.x*.54).g;
 diffuseColor.rgb*=pow(stone/vec3(.51,.414,.328),vec3(1.48))*(.56+crack)*(.39+smoothstep(-.19,.37,rock.y)*.84);
 `)
 }
 let list=rocks.filter(([x,z],i)=>i%4==k&&(Math.abs(z-cross(z))>15||Math.abs(x-river(cross(z)))>55))
 for(const chunk of clusters(list,row=>row)){
 const mesh=new T.InstancedMesh(geo,mat,chunk.length)
 chunk.forEach(([x,z,h,r],i)=>{
 let m=new T.Matrix4().makeRotationY(r*6.28);m.scale(new V(h*1.53,h*(.76+r*.91),h*1.15));m.setPosition(x,elevation(x,z)-h*.129-.29,z)
 mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(biome[ix(x,z)]<-.55?0x656971:biome[ix(x,z)]>.58?0xb46941:r<.43?0x93897c:0x66615b))
 })
 mesh.receiveShadow=mesh.castShadow=true;world.add(mesh)
 }
 }
}
function beam(a,b,width,color,depth=width){
 let A=new V(...a),B=new V(...b),v=B.clone().sub(A),o=new T.Object3D()
 o.position.copy(A.lerp(B,.5));o.position.x+=ox;o.position.z+=oz;o.quaternion.setFromUnitVectors(new V(0,1,0),v.clone().normalize());o.scale.set(width,v.length(),depth);o.updateMatrix()
 let group=pieces[cube.uuid]??={shape:cube,arr:[]};group.arr.push([o.matrix,new T.Color(color)])
}
function viaduct(z){
 let x=river(z),grey=0x756f61,coal=0x323734,rust=0x924932,steel=0xacafa5,amber=0xffb537
 let pl=(a,h,b,w,t,d,c)=>part(cube,x+a,h,z+b,w,t,d,c)
 pl(0,-.802,0,92,1.967,23,coal);hardstand(x,z,92,20.4,.32,0x53514c,true)
 for(let i=-44;i<=44;i+=4)pl(i,.334,0,2.12,.043,.244,amber)
 for(let s of [-1,1]){
 for(let j=-45;j<=45;j+=5){
 pl(j,.339,0,.071,.027,19.899,0x322f28)
 pl(j,.336,7.19*s,4.332,.033,.119,0xcfc39f)
 }
 for(let j=-38;j<=38;j+=19){
 pl(j,3.596,11.213*s,.126,7.193,.124,coal)
 pl(j,7.141,10.541*s,.139,.143,1.56,steel)
 pl(j,7.029,9.79*s,.431,.147,.799,0xffdf93)
 }
 pl(0,.389,s*9.69,92,.148,1.03,grey);pl(0,.374,s*8.76,92,.043,.198,0xede8be)
 pl(0,-.56,11.112*s,92,1.55,.563,z==0?steel:rust)
 pl(0,1.96,s*10.68,92,.168,.233,steel)
 for(let i=-45;i<=45;i+=3){
 pl(i,1.131,10.672*s,.164,1.856,.231,coal)
 pl(i,.727,10.46*s,2.994,.755,.716,i%2?0x37382f:0xd7993f)
 }
 for(let k of [-1,1]){
 let a=k*22
 pl(a,-3.238,s*9.982,4.372,8.002,3.729,grey)
 pl(a,-1.397,s*9.982,5.081,.887,4.44,coal)
 if(z===0){
 let P=[x+a,23.88,z+s*9.949]
 beam([x+a,.913,z+s*10.299],P,1.536,steel)
 pl(a,23.47,s*9.948,1.667,3.341,1.947,rust)
 pl(a,25.357,s*9.948,.608,.582,.776,amber)
 if(s<0)pl(a,22.97,0,1.22,1.29,19.78,steel)
 for(let t of [-1,1])for(let j=1;j<=5;j++)beam([x+a,16+j*1.553,z+s*10.19],[x+a+t*j*4.294,1.054,z+s*10.7],.131,0xc7bc9c)
 }else if(z<0){
 for(let i=0;i<5;i++){
 let xx=x+9*i*k,b=z+10.66*s
 beam([xx,i%2?7.21:1.43,b],[xx+9*k,i%2?1.43:7.21,b],.628,rust)
 pl((i+.5)*9*k,7.24,10.66*s,9.12,.52,.74,rust)
 pl(i*9*k,3.876,s*10.66,.376,6.908,.411,coal)
 }
 }else{
 pl(a,2.36,10.652*s,.36,4.2,.41,grey)
 pl(a,4.612,10.652*s,.45,.351,.466,amber)
 }
 pl(k*44,2.809,11.266*s,2.49,5.315,2.11,grey)
 pl(k*44,5.59,11.266*s,2.71,.533,2.32,coal)
 pl(k*44,5.97,11.266*s,.72,.463,.88,amber)
 for(let j=0;j<5;j++)pl(k*(48+j*1.884),.079,6.6*s,.798,.082,2.192,0xc29342)
 }
 }
}


function facilities(){
 let steel=0xc2b69f,metal=0x525656,iron=0x383e41,red=0xa13b23,gold=0xca7931,light=0xffc171,r=rng(530)
 const box=(x,y,z,w,h,d,c,a=0)=>part(cube,x,y,z,w,h,d,c,a)
 function mast(x,z,h){
 for(let s of [-1,1])for(let t of [-1,1]){
 beam([x+s*1.59,0,z+t*1.59],[x+s*.26,h,z+t*.26],.213,steel)
 for(let j=0;j<5;j++){
 let y=h*j/5,a=1.59-j*.266,b=a-.266
 beam([x+s*a,y,z+t*a],[x+s*b,y+h/5,z-t*b],.116,red)
 box(x,y,z,2*a+.34,.242,2*a+.34,metal)
 }
 }
 box(x,h+.83,z,.17,2.23,.17,metal);box(x,h+2,z,.39,.38,.41,light)
 }
 function stack(x,z,h){
 for(let i=0;i<7;i++)part(drum,x,(i+.5)*h/7,z,4.72-i*.289,h/7,4.72-i*.289,i%2?red:steel)
 part(drum,x,h+.364,z,3.319,.747,3.319,metal)
 part(drum,x,h+.756,z,2.622,.106,2.622,0x231f1d)
 ambient.push([x+ox,h+.977,z+oz])
 }
 function crates(x,z,k){
 for(let j=0;j<k;j++){
 let a=x+4*(j%3),b=z+8.62*Math.floor(j/3)
 box(a,1.496,b,3.55,3,7.86,[red,0x37545e,0x817252][Math.floor(r()*3)])
 for(let t of [-1,1]){
 box(a+t*1.64,3.04,b,.156,.119,7.7,metal)
 box(a+t*.872,1.51,b+3.995,.151,2.802,.14,iron)
 }
 }
 }
 for(let [x,z] of [shift(5,-142,-190),shift(6,289,159)]){
 stack(x+4,z-8,23);stack(x+11,z-8,17)
 box(x+8,3,z+2,14,6,12,0x857962)
 box(x+8,6.174,z+2,14.492,.69,12.669,metal)
 for(let k=0;k<4;k++)box(x+8,6.695,z-2.4+k*2.76,12.936,.416,.769,iron)
 for(let s of [-1,1]){
 beam([x-7,0,z+6+s*2],[x-7,14,z+s*1.26],.644,iron)
 beam([x-7,0,z-6+s*2],[x-7,14,z+s*1.26],.597,iron)
 beam([x-12,15,z+s*1.51],[x+8,9,z+s*1.51],.599,gold)
 }
 box(x-7,15.811,z,6.63,1.78,4.944,gold)
 box(x-7,17.426,z,3.791,1.881,3.287,metal)
 for(let i=0;i<54;i++){
 let t=r()*Math.PI*2,l=r()*9.39,h=1.3+r()*2.21
 part(stone,x-8+l*Math.cos(t),.462+(9.42-l)*.38,z+9+l*.773*Math.sin(t),h,h,h,r()>.57?0x7f552f:0xba8b56,t)
 }
 }
 for(let i=0;i<4;i++){
 anchor(7);let x=-418+i*10
 box(x,2.8,-228,9.61,5.61,12.54,0x747977)
 for(let k of [-1,1])beam([x-k*4.97,5.572,-228],[x,7.331,-228],.522,metal,13.16)
 box(x,2.419,-234.412,7.22,4.51,.436,iron)
 for(let j=0;j<4;j++)box(x,1+j*1.033,-234.622,6.899,.115,.119,steel)
 }
 mast(-432,-214,23);anchor(8);mast(408,173,26);anchor(2);mast(123,-32,17);anchor(0);mast(-466,77,15);anchor(4);mast(544,-157,17);anchor(7)
 for(let i=0;i<2;i++){
 let jet=vehicle(1,1).obj;jet.position.set(-455+23*i+ox,1.058,-248+oz);jet.rotation.y=PI/2;world.add(jet)
 }
 anchor(8);crates(389,245,6);crates(407,245,6);crates(438,246,4)
 for(let x of [403,431]){
 for(let k of [-1,1]){
 box(x+k*4.22,6,251,.99,12,2.46,gold)
 beam([x+k*4.22,5,251],[x,11.01,251],.543,iron)
 }
 box(x,12.335,251,21.117,1.449,2.503,gold)
 box(x-2,10.607,251,2.526,2.04,2.109,metal)
 }
 anchor();for(let [x,z] of [[-223,84],[-291,185],[-380,182],[53,32],[124,-72],[146,-126],[262,122],[-69,135],[-69,-28],[311,-67],[72,-194]].map(([a,b])=>shift(townAt(a,b),a,b))){
if(bank(x,z)<5||hill(x,z)>.61)continue
 for(let k of [-1,1])box(x+3.56*k,3.718,z,.27,7.49,.27,iron)
 box(x,6.931,z,7.899,2.969,.238,0x31595b)
 for(let k=0;k<3;k++)box(x-.61,6.24+k*.57,z+.133,3.753,.184,.102,steel)
 box(x+2.453,6.988,z+.143,.22,1.644,.128,steel)
 }
 for(let k of [-1,1]){
 let x=k<0?-1896:1897,z=k<0?496:-580
 for(let side of [-1,1]){
 for(let j=0;j<3;j++){
 let a=x-k*(48+7.65*j),b=z+side*15.4
 box(a,1.293,b,6.41,2.619,1.629,0x8d8876)
 box(a,2.377,b,6.632,.526,1.833,0x46443a)
 for(let t=0;t<5;t++)box(a-2.473+t*1.188,2.4,b,.52,.564,1.851,0xb8954d)
 }
 let a=x-k*48,b=z+side*19.5
 box(a,5.528,b,.35,11.17,.35,iron)
 box(a,11.078,b,4.07,.273,.511,metal)
 for(let j=-2;j<3;j++)box(a+j*.719,11.363,b,.549,.501,.613,light)
 }
 }
 for(let [x,z] of [[-329,-38],[-307,-23],[-270,-61],[113,213],[149,193],[192,213]].map(([a,b])=>shift(townAt(a,b),a,b))){
 let h=hill(x,z)
 part(drum,x,12+h,z,.95,24,.95,steel)
 box(x,24+h,z,1.783,1.718,3.148,metal)
 let fan=new T.Group(),mat=new T.MeshLambertMaterial({color:0xe2dbce})
 for(let j=0;j<3;j++){
 let a=j*2*PI/3,g=new T.Mesh(new T.CylinderGeometry(.14,.709,14,5),mat)
 g.position.set(-7*Math.sin(a),7*Math.cos(a),0);g.rotation.z=a;fan.add(g)
 }
 fan.position.set(x,h+24,z+1.844);world.add(fan);aero.push(fan)
 }
}
function haze(){
 let pad=document.createElement('canvas');pad.width=pad.height=128
 let c=pad.getContext('2d'),g=c.createRadialGradient(64,64,3,64,64,64)
 g.addColorStop(0,'#fff');g.addColorStop(.5,'#ffffff81');g.addColorStop(1,'#ffffff00')
 c.fillStyle=g;c.fillRect(0,0,128,128)
 let map=new T.CanvasTexture(pad)
 for(let p of ambient)for(let i=0;i<8;i++){
 let v=new T.Sprite(new T.SpriteMaterial({map,color:p[1]<5?0x362d29:0xc4bdaf,depthWrite:false,transparent:true}))
 p.push(v);world.add(v)
 }
}
// Keep fine-scale ground cover local to the active camera.
let understory,tuft,pebble,lastFocus='',patches=new Map()
function makeDetails(){
 understory=new T.Group();world.add(understory)
 const r=rng(614),pos=[],col=[]
 for(let i=0;i<17;i++){
 let a=i*2.39996,w=.042+.055*r(),u=Math.cos(a),v=Math.sin(a),d=r()*.38,h=.35+r()*.57,b=d+.08+d*.58
 pos.push(u*d-v*w,-.097,v*d+u*w, u*d+v*w,-.097,v*d-u*w,u*b+.09,h,v*b)
 col.push(.21,.22,.1,.35,.31,.14,1.31,1.28,1.07)
 }
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 tuft=[g,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})]
 let stoneGeo=new T.DodecahedronGeometry(.5)
 pebble=[stoneGeo,new T.MeshLambertMaterial({flatShading:true})]
}
function makePatch(i,j){
 const r=rng((Math.imul(i,72633)^Math.imul(j,928373)^99737)>>>0)
 const rocks=[],plants=[],matrix=new T.Matrix4(),v=new V(),tint=new T.Color()
 for(let a=0;a<480;a++){
 let x=(i+r())*64,z=(j+r())*64
 if(Math.abs(x)>X-20||Math.abs(z)>Z-20)continue
 if(Math.abs(x+1848)<88&&Math.abs(z-648)<82)continue
 if((Math.abs(x+1896)<50&&Math.abs(z-496)<49)||(Math.abs(x-1897)<50&&Math.abs(z+580)<49))continue
 let k=ix(x,z),b=banks[k],h=heights[k],dr=distRoad[k],c=biome[k],sand=c>.48,frozen=h-100*c>100
 if(b<-2||dr<9||occupied(x,z)||Math.abs(z-cross(z))<12&&Math.abs(x-river(cross(z)))<48)continue
 let shore=b<9,thick=noise(x/8,z/8),lush=cover[k]>.1
 if(shore||dr<13||h>30||r()<.052){
 let len=1+Math.floor(r()*6),base=(shore?1.48:dr<13?.47:h>30?1.15:.66)*(.2+1.13*r())
 for(let l=0;l<len;l++){
 let u=x+(r()-.5)*4,y=z+(r()-.5)*3,size=base*(.22+.81*r())
 let alt=hill(u,y)
 if(alt<-2.68||roadDist(u,y)<8)continue
 rocks.push([u,alt-.053,y,size,r(),(frozen?0x87939e:sand?0xaf6944:shore?0x796f60:0x766853),.48+r()*.66])
 }
 }
 if(b<1||frozen||dr<11||(reserved(x,z)&&(r()<.62||Math.abs(x+1620)<90&&Math.abs(z+481)<21||locations.some(([a,b])=>Math.abs(x-a)<24&&Math.abs(z-b)<20)))||thick<.38||r()>(sand?.1:shore?.88:.66)||Math.abs(heights[k+1]-h)+Math.abs(heights[k+N]-h)>2.65)continue
 let color=shore?0x868947:sand?0xb99b5e:lush?0x68803a:thick>.64?0x858636:0xb49d55
 let size=(reserved(x,z)?.41:shore?1.76:lush?1.14:.81)*(.57+r()*.81)
 for(let l=0;l<9;l++){
 let u=x+(r()-.5)*4,y=z+(r()-.5)*4,alt=hill(u,y)
 if(alt<-2.34)continue
 plants.push([u,alt,y,size*(.48+r()*.7),r(),color,.56+.63*r()])
 }
 }
 let tile=new T.Group()
 for(const [geo,mat,items] of [[...tuft,plants],[...pebble,rocks]]){
 if(!items.length)continue
 const mesh=new T.InstancedMesh(geo,mat,items.length)
 items.forEach(([x,y,z,size,spin,color,light],n)=>{
 matrix.makeRotationY(spin*TAU).scale(v.set(size*1.23,size*(items===plants?1:.61),size*.86)).setPosition(x,y,z)
 mesh.setMatrixAt(n,matrix);mesh.setColorAt(n,tint.setHex(color).multiplyScalar(light))
 })
 mesh.castShadow=items===rocks;mesh.receiveShadow=items===rocks
 tile.add(mesh)
 }
 return tile
}
function refreshDetails(){
 understory.visible=scale<=385
 if(!understory.visible)return
 let i=Math.floor(cx/128),j=Math.floor(cz/128)
 let reach=Math.min(4,Math.ceil(Math.hypot(W/H,1/Math.max(.48,Math.sin(tilt)))*scale/256))
 let focus=i+'_'+j+'_'+reach
 if(focus===lastFocus)return
 lastFocus=focus
 for(let [key,o] of patches){
 if(Math.abs(o.userData.i-i)>reach||Math.abs(o.userData.j-j)>reach){
 understory.remove(o);o.children.forEach(m=>m.dispose());patches.delete(key)
 }
 }
 for(let u=i-reach;u<=i+reach;u++)for(let v=j-reach;v<=j+reach;v++){
 let key=u+'_'+v
 if(patches.has(key))continue
 let tile=makePatch(u,v);tile.userData={i:u,j:v}
 patches.set(key,tile);understory.add(tile)
 }
}

function atmosphere(){
 rockGroup.visible=scale<1750
 refreshDetails()
 flowTime.value=clock+idleTime;for(let o of groves)o.visible=scale>460;for(let o of closeForests)o.visible=scale<=460
 treeFacing.value.set(Math.cos(az),Math.sin(az),Math.min(.88,.66*Math.tan(tilt*.76)))
 for(let a of aero)a.rotation.z=clock*.68+a.position.x*.18
 for(let [x,y,z,...list] of ambient)list.forEach((s,i)=>{
 let f=(clock*.166+i*.125)%1
 s.scale.setScalar((y<5?6:3.91)+f*15);s.position.set(x+f*f*20,y+f*14,z-f*3+Math.sin(i*2+f)*.793);s.material.opacity=(y<5?.62:.39)*(1-f)
 })
}


function annex(x,z,h,w,d,c){
 part(cube,x,h*.5,z,w,h,d,0x898780)
 part(cube,x,.723,z,w+.457,1.447,d+.49,0x494442)
 part(cube,x,h,z,w+.471,.73,d+.466,c)
 part(cube,x,h+.45,z,w-.33,.256,d-.39,0x40413d)
 for(let k of [-1,1]){
 for(let j=2.38;j<h-.41;j+=2.461){
 part(cube,x,j,z+k*(d/2+.046),w-.87,1.021,.133,0x1d333e)
 part(cube,x,j-.572,z+k*(d/2+.086),w-.56,.189,.207,0x494747)
 part(cube,x+k*(w/2+.07),j,z,.143,.88,d-1.33,0x243545)
 for(let l=-2;l<=2;l++)if((Math.floor(x+j)+l)%4==0)part(cube,x+l*w*.133,j,z+k*(d*.5+.137),w*.109,.599,.07,0xd59652)
 }
 for(let v of [-1,1]){
 part(cube,x+k*(w/2-.214),h/2,z+v*d*.5,.542,h,.41,0x48494a)
 part(cube,x+k*w*.281,h/2,z+v*(d*.5+.166),.174,h,.266,0x535859)
 }
 part(cube,x+1.33*k,h+.786,z,2.136,.461,2.35,0x66625d)
 part(drum,x+1.33*k,h+1.104,z,1.83,.231,1.83,0x252c2f)
 for(let i=0;i<4;i++)part(cube,x+1.33*k,h+1.244,z,1.71,.046,.087,0x827b69,i*.785)
 }
 part(cube,x,h+1.454,z-2,.107,2.728,.107,0x333636)
 part(cube,x,h+2.856,z-2,.192,.186,.197,0xffbe62)
}
function quay(){
 const box=(...args)=>part(cube,...args),metal=0x3a4447,concrete=0x9a9382,orange=0xda842d,wood=0x665038
 for(let x of [492,501,510,519,528,537,546,555]){
 for(let z of [227,234]){
 box(x,-3.1,z,8.95,6.83,6.95,concrete)
 box(x,.37,z,8.88,.26,6.87,0x797669)
 let s=z<230?-1:1
 box(x,.565,z+2.96*s,8.92,.1,.18,0xf8d799)
 part(drum,x,.81,z+2.51*s,.73,.78,.73,metal)
 box(x,-2,z+s*3.56,.81,5,.56,wood)
 for(let j of [-3,-1,1,3])box(x+j,.561,z+3.4*s,1,.17,.31,metal)
 }}
 // Mooring crane and winch
 for(let x of [505,535]){
 for(let k of [-1,1]){
 box(x+3.2*k,4.37,231,.88,7.78,1.15,orange)
 beam([x+3.2*k,1,231],[x,7.4,231],.46,metal)
 }
 box(x,8.52,231,9,1.22,4.1,orange)
 part(drum,x,9.6,231,4,.82,4,metal)
 box(x,11.32,231,4.2,3.1,5,orange)
 box(x,11.7,231,4.42,1.29,5.14,0x304449)
 beam([x,12,230],[x,21,230],.82,metal)
 for(let s of [-1,1]){
 let u=x+s*.82
 beam([u,12,225],[u,17,249],.42,orange)
 beam([u,14,225],[u,19,249],.42,orange)
 beam([u,14,225],[x,21,230],.13,metal)
 beam([x,21,230],[u,18.98,249],.11,metal)
 for(let i=0;i<12;i++)beam([u,12+i*.416+(i%2)*2,225+i*2],[u,12+(i+1)*.416+(1-i%2)*2,227+i*2],.23,orange)
 }
 beam([x,18,249],[x,7,249],.13,metal)
 box(x,7,249,1.58,.83,1.58,orange)
 }
 // Cargo ship
 let x=548,z=249
 const curve=[[-26,0],[-24,2.3],[-20,4.6],[-15,5.9],[-7,6.2],[15,6.2],[21,5.8],[24,4.8],[25,3.8],[25,0]]
 const shape=new T.Shape()
 for(let i=0;i<curve.length;i++)shape[i?'lineTo':'moveTo'](...curve[i])
 for(let [a,b] of curve.slice(1,-1).reverse())shape.lineTo(a,-b)
 shape.closePath()
 for(let [h,d,c,k] of [[-4.84,3.6,0x232c30,.97],[-1.77,.68,0x98402b,1],[-1.09,1.49,0x364447,1.01],[.39,.1,0x8e8273,.997]]){
 let g=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false}).rotateX(-PI/2)
 part(g,x,h,z,k,1,k,c)
 }
 for(let i=1;i<curve.length;i++){
 let [a,b]=curve[i-1],[u,v]=curve[i]
 for(let k of [-1,1])for(let h of [.59,1.35]){
 beam([x+a,h,z+b*k],[x+u,h,z+v*k],.12,metal)
 for(let j=0;j<Math.max(1,(u-a)/2.8);j++){
 let t=j/Math.ceil((u-a)/2.8)
 box(x+a+(u-a)*t,.91,z+(b+(v-b)*t)*k,.091,.93,.091,metal)
 }
 }
 }
 for(let i=0;i<11;i++)for(let k of [-1,1])box(x-12+i*2.4,-.28,z+6.27*k,.69,.36,.12,0x121b21)
 for(let i=0;i<4;i++)for(let j=-1;j<2;j++)for(let k=0;k<(i===1?2:1);k++){
 let a=x-15+i*7,b=z+j*3.07,y=1.97+k*3.07
 box(a,y,b,6.88,3,2.95,[0x9c4730,0x527378,0xaa9164,0x635b4b][(i+j+1+k)%4])
 for(let l=-4;l<=4;l++)box(a+l*.73,y+1.51,b,.11,.09,2.87,metal)
 }
 box(x+14,3,z,7.95,5.46,9.27,0xd2c4a5)
 box(x+13,6.88,z,6,2.58,10,0xeee1c2)
 for(let i=-4;i<=4;i++)box(x+10,7,z+i,.18,1,.71,metal)
 box(x+13,7,z+5,5,1,.13,metal);box(x+13,8.23,z,7,.43,10.7,metal)
 part(drum,x+15,10,z,.3,8,.3,metal)
 part(drum,x+19,4,z,2.8,7.55,2.8,0x943721)
 part(drum,x+19,7.4,z,3,1.41,3,metal)
 ambient.push([x+19+ox,8.36,z+oz])
}
function squareDetails(){
 let r=rng(3219)
 const box=(...args)=>part(cube,...args)
 for(let [x,z] of [shift(1,-321,90),shift(3,318,-175)]){
 box(x,.05,z,20,.23,30,0x857d6c)
 for(let s of [-1,1]){
 for(let i=-7;i<=7;i++){
 box(x+s*9.7,1,z+i*2,1.08,1.84,1.94,0x91806a)
 box(x+s*9.7,1.99,z+i*2,1.26,.21,2,0xc2b893)
 }
 box(x+s*6.8,1,z+14.8,6.1,1.96,.87,0x908371)
 for(let i=-3;i<=3;i++)box(x+s*3.31,1.81+i*.42,z+12.5,.42,.37,.72,0xc1ad8f)
 for(let i=0;i<8;i++)box(x,.13,z+13+i*.62,5.86,.35,.58,0x9a8d77)
 }
 }
 for(let [x,z,w,d,h] of towns){
 if(h>10)continue
 for(let s of [-1,1]){
 for(let i=1;i<9;i++){
 let a=x+s*(w/2+.46)*(1-i/9)
 box(a,h*.756+.217+i*.25,z,.135,.118,d+.91,0x473934)
 }
 box(x+s*(w*.5-.31),h*.37,z+d*.5+.143,.24,h*.755,.26,0x73624d)
 }
 if(x<-300||x>300){
 for(let i=0;i<15;i++){
 let a=x+(r()-.5)*(w+1),b=z-d*.5-.94
 part(stone,a,.32,b,.88+r()*.77,.65+r()*1.4,.98,0x4c572a,r()*6.28)
 }
 }
 }
}

function frontDetails(){
 anchor(10);quay();anchor();squareDetails()
 const box=(...args)=>part(cube,...args),r=rng(917),iron=0x323738,slate=0x424746,brick=0x90422e,stoneWall=0xbdaa8d,timber=0x594533
 // Village square, nave, belfry, slate spire and clock faces
 const spire=new T.ConeGeometry(.707,1,4).rotateY(PI/4)
 for(let [x,z] of [shift(1,-321,90),shift(3,318,-175)]){
 box(x,4,z,12,8,22,stoneWall)
 box(x,.55,z,14,1.1,24,0x796957)
 for(let s of [-1,1]){
 beam([x+s*6.8,7.9,z],[x,13.7,z],.61,slate,23.4)
 for(let i=-4;i<=4;i++)beam([x+s*6.8,8.22,z+i*2.69],[x,14,z+i*2.69],.15,0x746c61,.11)
 for(let i=-2;i<=2;i++){
 box(x+s*6.15,3.9,z+i*4.4,1.16,7.8,.85,0x9e8868)
 box(x+s*6.04,4.9,z+i*4.4+1.92,.27,4.54,1.44,0x252d2c)
 box(x+s*6.24,4.9,z+i*4.4+1.92,.12,4.54,.12,stoneWall)
 }
 }
 let a=z+9
 box(x,11,a,6.8,22,6.8,0xab9171)
 for(let y of [1,10,15,21,22])box(x,y,a,7.6,.56,7.6,y===22?slate:stoneWall)
 part(spire,x,28.5,a,8,13,8,slate)
 for(let side of [-1,1]){
  for(let q of [-1,1]){
   beam([x+side*4.03,22.03,a+q*4.03],[x,35,a],.17,0x887a5d)
   box(x+side*3.28,11,a+q*3.28,.47,21.9,.48,0xc5b9a0)
   box(x+side*3.28,1.28,a+q*3.28,.98,2.5,.98,slate)
  }
  box(x+side*1.72,2.64,a+3.61,.38,5.39,.65,stoneWall)
  beam([x+side*2.12,5.17,a+3.64],[x,6.67,a+3.64],.32,stoneWall,.79)
  for(let i=0;i<3;i++)box(x+side*(.25+i*.5),2.42,a+3.69,.44,4.7,.12,0x664429)
  for(let y of [1.37,3.81])box(x+side*.86,y,a+3.8,1.25,.14,.13,iron)
  box(x+side*2.3,3.5,a+3.81,.33,.84,.48,0xffbb68)
  for(let i=0;i<3;i++)box(x+side*8.58,1.47,z+15+i*.62,.43,2.43,.58,0xc4b6a4)
 }
 for(let i=0;i<8;i++){
  let span=7.85-i*.83
  for(let sign of [-1,1]){
   box(x,22.3+i*1.35,a+sign*span/2,span,.057,.084,0x65655d)
   box(x+sign*span/2,22.3+i*1.35,a,.084,.057,span,0x65655d)
  }
 }
 part(drum,x,35,a,.2,4,.2,iron);box(x,36,a,1.75,.18,.18,iron)
 for(let s of [-1,1]){
 for(let j=-1;j<=1;j++){
 box(x+j*1.68,18.36,a+s*3.443,1.1,3.83,.18,0x2b251d)
 box(x+s*3.443,18.36,a+j*1.68,.18,3.83,1.1,0x2b251d)
 }
 for(let j=0;j<24;j++){
 let v=j*PI/12
 box(x+1.63*Math.cos(v),12.6+1.63*Math.sin(v),a+s*3.52,.4,.42,.22,0xf0ddae)
 }
 box(x,12.6,a+3.5*s,3.06,3.06,.16,iron)
 box(x,13.24,a+3.66*s,.12,1.28,.13,0xeedbb7)
 box(x+.46,12.6,a+3.66*s,1,.15,.14,0xeedbb7)
 }
 box(x,2.6,a+3.49,3,5,.35,0x4a3226)
 }
 anchor(1); // Freight siding, ballast, sleepers, rolling stock
 for(let s of [-1,1]){
 box(-288+s*1.16,.14,78,.15,.19,123,0x85786a)
 box(-282+s*1.16,.14,77,.15,.19,96,0x85786a)
 }

 for(let [x,lo,hi] of [[-282,29,125],[-288,16.5,139.5]]){
  box(x,.008,(lo+hi)/2,5.05,.066,hi-lo+.83,0x615953)
  for(let v=lo;v<hi;v+=1.04){
   box(x,.085,v,3.51,.112,.36,timber)
   for(let k of [-1,1])box(x+k*1.17,.15,v,.47,.087,.32,iron)
  }
  for(let v of [lo,hi]){
   for(let k of [-1,1]){
    beam([x+k*1.13,.26,v+(v===hi?-1:1)*1.77],[x+k*1.13,1.48,v],.29,iron)
    box(x+k*1.13,.76,v,.34,1.52,.34,slate)
   }
   box(x,1.42,v,3.67,.62,.51,brick)
   for(let k of [-1,1])box(x+k*.97,1.42,v,.49,.63,.53,0xd9caad)
  }
 }
 for(let i=0;i<4;i++){
  let v=40+i*17
  box(-279,3.17,v,.23,6.34,.25,iron)
  box(-279,6.21,v,1.18,2.7,.66,0x25282b)
  for(let j=0;j<3;j++) box(-279,5.48+j*.73,v+.38,.51,.49,.22,j===2?0xff4224:0x293432)
 }
 for(let j=0;j<66;j++){
  box(-298,6.268,32+j*.978,9.99,.086,.083,0x434543)
  for(let sign of [-1,1]){
   box(-298+4.85*sign,5.83,32+j*.978,.193,.37,.926,sign<0?0x66473b:0xbb8538)
  }
 }
 for(let i=0;i<10;i++)box(-294.14,1.032,35+i*6,.28,.034,4.82,0xd7b051)
 box(-298,.52,64,9,1,66,0x817563)
 for(let j=0;j<8;j++){
 let z=36+j*8
 box(-298,3,z,.39,6,.38,slate)
 for(let side of [-1,1])beam([-298,4,z],[-298+side*3.9,5.76,z],.26,iron)
 }
 box(-298,6,64,10,.49,65,0x635c4e)
 for(let j=0;j<8;j++){
 let x=j<5?-282:-288,z=j<5?40+j*14:79+(j-5)*14,c=[0x7a3926,0x596258,0x826849][j%3]
 box(x,1.25,z,4.2,.56,13.26,iron)
 box(x,3.11,z,4.44,3.44,12.77,c)
 box(x,4.88,z,4.64,.28,12.98,slate)
 for(let q=-5;q<=5;q++)box(x,5.04,z+q*1.09,4.55,.085,.145,0x67645c)
 for(let side of [-1,1]){
  box(x,1.06,z+side*6.71,.65,.52,1.29,iron)
  box(x,3.09,z+side*6.42,.13,3.51,.18,iron)
  for(let sign of [-1,1]){
   box(x+sign*1.88,3.09,z+side*6.47,.18,3.57,.16,slate)
   box(x+sign*.42,3.09,z+side*6.52,.117,3.02,.13,0xa6a697)
   box(x+sign*1.87,1.67,z+side*6.58,.41,.24,.12,0xf6b954)
   for(let k=0;k<4;k++)box(x+sign*2.37,2.05+k*.54,z+side*5.66,.098,.089,.82,0x817c6a)
  }
 }
 for(let s of [-1,1]){
 for(let n=-4;n<=4;n++)box(x+s*2.24,3.11,z+n*1.47,.19,3.42,.14,timber)
 for(let n of [-5,-3.6,3.6,5])part(stone,x+s*1.51,.81,z+n,1,1.6,1.63,iron)
 }
 }
 anchor(); // Hedgerows and hay bales
 const brush=new T.IcosahedronGeometry(.5,0)
 for(let [x,z,w,h,t] of farms){
 let u=Math.cos(t),v=Math.sin(t)
 for(let k=-w/2;k<w/2;k+=1.18){
 let a=x+k*u-h/2*v,b=z+k*v+h/2*u
 if(fields.some(([x,z,a2,b2])=>Math.hypot(a-a2,b-b2)<16)||roadDist(a,b)<9||bank(a,b)<4||reserved(a,b)||hill(a,b)>.3||r()<.2)continue
 for(let l=0;l<3;l++)part(brush,a+r(),.45+r()*.42,b+r(),2+r(),1.5+r(),2,[0x384323,0x505728,0x676733][l],k)
 }
 for(let i=0;i<12;i++){
 let a=x+(r()-.5)*w,b=z+(r()-.5)*h
 if(reserved(a,b)||roadDist(a,b)<8||bank(a,b)<4||hill(a,b)>.2)continue
 part(drum,a,.84,b,2.12,1.7,2.12,0xc49a53)
 part(drum,a,1.72,b,1.82,.18,1.82,0xe1bd73)
 }
 }
 // Timber revetments, earth ramparts, barbed wire and wrecks
 for(let [x,z,t] of trenches){
 let co=Math.cos(t),si=Math.sin(t)
 for(let j=0;j<11;j++){
 let a=j*4-20,b=[0,1.5,3,1.5][j%4],l=x+a*co-b*si,m=z+a*si+b*co,y=hill(l,m)
 for(let s of [-1,1]){
 for(let i=0;i<7;i++){
 let u=l+(r()-.5)*4-s*si*2.53,v=m+(r()-.5)*3+s*co*2.53
 part(stone,u,hill(u,v),v,2+r(),1.7+r(),1.94,0x705434,r()*3)
 }
 for(let i=0;i<2;i++)box(l-s*si*1.75,y+.26+i*.49,m+s*co*1.75,4.4,.39,.26,timber,-t)
 }
 let u=l+8*si,v=m-8*co
 box(u,y+.78,v,.15,2,.14,iron)
 for(let i of [.67,1.25])box(u,y+i,v,4.3,.065,.065,0x514941,-t)
 if(j%3==1)for(let k of [-1,1])beam([u-k*1.4,y,v-1.4],[u+k*1.4,y+2.6,v+1.4],.35,iron)
 }
 }
 for(let [x,z] of [[-368,148],[-399,108],[-106,16],[120,1],[315,-128],[-504,-26],[525,36],[-177,141]].map(([a,b])=>shift(townAt(a,b),a,b))){
 let h=hill(x,z)
 box(x,h+1.08,z,5.8,1.63,8,0x342b26,.48)
 box(x,h+2.21,z,3.36,1.53,4.27,0x492c21,.14)
 box(x-2.8,h+2.57,z,.65,.67,7,iron,1.46)
 for(let k=0;k<42;k++){
 let a=x+(r()-.5)*15,b=z+(r()-.5)*11
 part(stone,a,hill(a,b)+.17,b,.25+r()*1.65,.42+r()*.71,.68+r(),k%2?0x33312b:0x5e4934,k)
 }
 ambient.push([x,h+2.69,z])
 }
}

function district(){
 frontDetails()
 let rand=rng(321)
 const box=(x,y,z,w,h,d,c,ry=0)=>part(cube,x,y,z,w,h,d,c,ry)
 let roof=0x484b49
 for(let [x,z,w,d,h] of towns){
 if(h>10){
 annex(x,z,h,w,d,h>17?0x566065:0x4f4942)
 for(let s of [-1,1]){
 box(x+s*(w*.5-.636),h*.5,z,.912,h+.597,d+.952,0x615f55)
 box(x+s*w*.427,h+.743,z,.21,1.123,d,0xb2ab95)
 }
 box(x,1.927,z+d*.5+1.172,w*.628,.325,2.224,0x514740)
 box(x,1.129,z+d*.5+.239,2.836,2.186,.397,0x282728)
 }else{
 let paint=[0xe4cfad,0xc3a684,0xd9cba9,0xc7b79d][Math.floor(rand()*4)],tile=[0xa75832,0x514947,0x44545e,0xb0653e,0x883b2d][Math.floor(rand()*5)]
 h=h*.756
 box(x,h*.5,z,w,h,d,paint)
 box(x,.679,z,w+.35,1.36,d+.35,0x5d5850)
 for(let t of [-1,1]){
 for(let n=0;n<Math.ceil(h/3)-1;n++)for(let j=-1;j<=1;j++){
 box(x+w*.293*j,2.39+n*2.394,z+t*(d*.5+.04),1.851,1.204,.168,0x473e37)
 box(x+w*.293*j,2.39+n*2.394,z+t*(d*.5+.151),1.529,1.049,.085,rand()>.79?0xd4a35e:0x25363a)
 box(x+w*.293*j,2.39+n*2.394,z+t*(d*.5+.213),.129,1.17,.088,paint)
 box(x+t*(w*.5+.072),2.436+n*2.394,z+d*.251*j,.169,1.115,1.55,0x293639)
 }
 // gable, eaves and individual folded seams
 for(let k=0;k<8;k++)box(x,h+.124+k*.251,z,w*(1-k/8),.262,d,paint)
 let a=x+t*(w/2+.49)
 beam([a,h-.07,z],[x,h+2.217,z],.482,tile,d+.983)
 for(let k=-4;k<=4;k++)beam([a,h+.143,z+k*d/8],[x,h+2.434,z+k*d/8],.117,roof,.097)
 box(a,h-.183,z,.201,.294,d+1.17,roof)
 // Courses of lapped tile and ridge caps catch the low sun.
 for(let j=1;j<=12;j++){
  const f=j/13
  box(a+(x-a)*f,h+.19+2.29*f,z,.135,.112,d+1.01,j%3?tile:0x68493b)
 }
 for(const y of [1.24,h-.21])box(x+t*w*.5,y,z,.19,.24,d+.2,0x76583d)
 for(const s of [-1,1])box(x+t*w*.47,h*.5,z+s*d*.5,.24,h,.23,0x745238)
 for(let j=-1;j<=1;j++){
  const z0=z+j*d*.251
  box(x+t*(w*.5+.15),1.84,z0,.27,.16,1.73,0xe2ceb1)
  box(x+t*(w*.5+.18),2.41,z0,.08,1.17,.09,0xc2af89)
  box(x+t*(w*.5+.18),2.48,z0,.08,.087,1.53,0xf1dbbb)
 }
 box(a-t*.17,h*.5,z-d*.45,.126,h,.136,0x585656)
 box(x+t*1.18,1.37,z+d*.5+.94,.121,2.84,.121,0x523b2a)
 box(x+t*1.64,.71,z+d*.5+1.08,.66,1.42,.68,0x827464)
 part(stone,x+t*1.64,1.51,z+d*.5+1.08,.97,.82,.96,0x626927)
 if(t>0)box(x,.128,z+d*.5+1.54,2.57,.26,1.46,0xa39583)
 }
 for(let r=-5;r<=5;r++)box(x,h+2.492,z+r*(d+1)/11,.42,.287,(d+.82)/11,roof)
 if(x>-1280&&x<-1210&&z>110&&z<240){
  // Stack firewood beside the outbuildings and lay small fenced gardens.
  const y=z-d*.5-2.3
  for(let j=-2;j<=2;j++){
   box(x+j*1.58,.119,y,1.42,.19,2.12,0x634931)
   for(let k=-1;k<=1;k++)part(stone,x+j*1.58,.403,y+k*.59,.91,.636,.71,j%2?0x708137:0x475827)
  }
  for(const k of [-1,1]){
   box(x+k*3.77,.584,y,.147,1.19,.147,0x885e38)
   box(x+k*3.77,.893,y,.179,.131,2.6,0x937040)
  }
  for(let j=0;j<10;j++)box(x-w*.5-.65,.233+Math.floor(j/5)*.33,z+j%5*.39,1.13,.316,.327,j%2?0x725036:0xac7f52)
 }
 box(x+w*.24,h+1.536,z+.29*d,.869,3.291,.919,0x846353)
 box(x+w*.24,h+3.265,z+.29*d,1.084,.429,1.051,roof)
 box(x,1.369,z+d/2+.187,2.144,2.717,.349,0x393630)
 box(x,2.894,z+d/2+.853,2.685,.141,1.746,tile)
 }
 }
 function telegraph(row){
 let last
 for(let [x,z] of row){
 let y=hill(x,z)
 part(drum,x,y+4.12,z,.271,8.299,.271,0x423c2c)
 box(x,y+7.863,z,.266,.194,3.048,0x554938)
 for(let t of [-1,0,1]){
 box(x,y+8.112,z+1.289*t,.231,.492,.226,0x938d7e)
 if(last){
 let [a,b,h]=last,x0=(a+x)/2,z0=(b+z)/2+1.289*t,m=(y+h)/2+7.017
 beam([a,h+8.233,b+1.289*t],[x0,m,z0],.048,0x312f29)
 beam([x0,m,z0],[x,y+8.233,z+1.289*t],.048,0x312f29)
 }}
 last=[x,z,y]
 }
 }
}
let rockGroup
function scenery(){
 rockGroup=escarpments(world,terrainMaps)
 woodlands()
 for(let z of bridges)viaduct(z)
 dressField({part,cube,drum,beam})
 villageFittings(towns,{part,cube,drum,beam})
 bake()
 district()
 oreBeds();facilities();haze()
 for(let [x,z] of [[-1896,496],[1897,-580]]){
 let t=x>0?1:0,s=t?-1:1,c=t?0x226ccd:0xc63420
 for(let n of [-1,1])for(let j=-4;j<=4;j++)if(Math.abs(j)>1){
 for(let k of [0,1]){
 let a=x+(k?n*46:j*10),b=z+(k?j*10:n*46)
 part(cube,a,2,b,k?2:9.93,4,k?9.93:2,0x969385)
 part(cube,a,3.7,b,k?2.2:9.93,1,k?9.93:2.2,c)
 part(cube,a,2.6,b,2.9,5.3,2.9,0x474d4b)
 part(cube,a,.35,b,k?2.35:9.91,.7,k?9.91:2.35,0x3e403f)
 part(cube,a,3.13,b,k?2.23:9.91,.16,k?9.91:2.23,0x352d24)
 part(cube,a,5.23,b,3.04,.19,3.04,0x807769)
 for(let t of [-1,1]){
 part(cube,a+(k?t*1.47:0),3.79,b+(!k?t*1.47:0),k?.14:2.12,1.06,k?2.12:.14,0x202224)
 part(cube,a+(k?t*1.56:0),4,b+(!k?t*1.56:0),k?.12:1.4,.139,k?1.4:.12,0xffc264)
 part(cube,a+(k?0:t*3.82),1.88,b+(!k?0:t*3.82),k?2.32:.16,2.47,k?.16:2.32,0x514b40)
 }
 }}
 for(let y of [-1,1])for(let j=0;j<3;j++){
 let a=x-36*s,b=z+y*(14+j*10)
 model('TankFarm',t,a,b,1,t?Math.PI:0)
 }
 apron(world,x,z,s)
 model('Factory',t,x+15*s,z-29,1.48,.04)
 model('Gate',t,x+46*s,z,1.23,s*PI/2)
 model('Miner',t,x-22*s,z+26,.99,1.7)
 for(let i=0;i<7;i++){
 let a=x-22*s+4*(i%3),b=z-35+Math.floor(i/3)*8
 part(cube,a,1.6,b,3.5,3.1,7,i%2?c:0xa8966f)
 for(let k of [-1,1]){
 for(let j=0;j<10;j++)part(cube,a+k*1.76,1.61,b+(.5+j)*.667-3.335,.131,2.907,.167,i%2?0x813025:0x806f5b)
 for(let j of [-1,1])part(cube,a+k*1.673,1.627,b+j*3.485,.235,3.185,.239,0x504d46)
 part(cube,a+k*.451,1.622,b+3.538,.096,3.036,.113,0x656059)
 part(cube,a,1.63+k*1.498,b+3.533,3.39,.165,.094,0x494442)
 }
 }
 }
 bake()
}

const WX=2*X,WZ=2*Z,Wbridges=bridges.map(z=>2*z),Wriver=z=>2*river(z/2),Wcross=z=>2*cross(z/2),
 Wlocations=locations.map(([x,z,n])=>[2*x,2*z,n]),Wroads=roads.map(p=>p.map(([x,z])=>[2*x,2*z])),
 Whill=(x,z)=>1.65*hill(x/2,z/2),Wpass=(x,z)=>pass(x/2,z/2),Woccupied=(x,z)=>occupied(x/2,z/2),WroadDist=(x,z)=>roadDist(x/2,z/2)
function oreBeds(){
 let r=rng(738),shards=Array.from({length:5},()=>{
 let g=new T.IcosahedronGeometry(.5,1),p=g.attributes.position
 for(let i=0;i<p.count;i++){
 let x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=.54+.96*noise(x*7+y*6,z*10)
 p.setXYZ(i,x*f+y*.55,y*f,z*f)
 }
 g.computeVertexNormals();g.userData.ore=true;return g
 })
 for(let [x,z,a,b] of fields){
 for(let j=0;j<343;j++){
 let angle=r()*TAU,f=Math.sqrt(r()),u=x+Math.cos(angle)*f*11,v=z+Math.sin(angle)*f*8,h=(1-f)*4+1.3*r()
 part(shards[j%5],u,h*.27,v,1+r()*2,h,1+r()*2, [0x57432c,0x8d6131,0x473c33][j%3],angle)
 part(shards[(j+1)%5],u,h*.57,v,.22+r()*1.32,h*.48+.16,.28+r(),[0xe7a43c,0xffde82,0x936121,0xf1a22d][j%4],angle)
 }
 for(let k=0;k<3;k++){
 let u=a-5+k*2.3,v=b-5
 part(cube,u,1.2,v,2.1,2.4,3,0x48433d)
 part(cube,u,2.43,v,2.1,.17,3,0xe4a331)
 for(let j=-1;j<2;j++)part(cube,u+j*.54,1.17,v+1.5,.23,2,.15,0x241d19)
 }
 for(let s of [-1,1]){
 part(drum,a+s*7,3,b-5,.32,6,.32,0x493c30)
 part(cube,a+s*7,6,b-5,2,.64,.58,0xffc15b)
 }
 }
}
let pits=fields.map(([x,z,a,b],i)=>({x:x*2,z:z*2,a:a*2,b:b*2,i,phase:0,paid:-10})),works=false,project=null
function startIndustry(){openPit(pits[0])}
function openPit(p){
 p.plant=model('TankFarm',0,p.a,p.b,1.68)
 p.truck=model('Miner',0,p.a,p.b,1.03)
 p.load=new T.Mesh(stone,new T.MeshStandardMaterial({color:0xffbb46,roughness:.56}))
 p.load.scale.set(5,2.6,6);p.load.position.set(0,4,-1);p.truck.add(p.load)
 shuttle(p)
}
function shuttle(p){
 let t=p.phase,d=clamp(Math.min(t,9-t)/3.5,0,1),a=Math.atan2(p.x-p.a,p.z-p.b)
 p.truck.position.set(p.a+(p.x-p.a)*(.26+.53*d),.24,p.b+(p.z-p.b)*(.26+.53*d))
 p.truck.rotation.y=a+PI*(clamp((t-4)*1.5,0,1)+clamp(t-9,0,1))
 p.load.visible=t>=4.65&&t<9
}
function industryTick(dt){
 if(project&&clock+1e-8>=project.end){
 let {pit}=project;project=null;if(pit&&forts[pit.i].team){gold+=300;say("据点失守，建造资金已退还");return}
 if(pit)openPit(pit)
 else{works=true;model('Factory',0,-3652,1044,1.45);choose(chosen)}
 mapGrid();say(pit?'采矿场投产，矿车已出发':'装配厂投产，新订单耗时减少 35%')
 }
 for(let p of pits)if(p.plant){
 let active=!forts[p.i].team
 p.truck.visible=active;p.plant.visible=active
 if(!active)continue
 p.phase+=dt
 if(p.phase>=10-1e-8){p.phase=Math.max(0,p.phase-10);gold+=income();p.paid=clock}
 shuttle(p)
 }
}
function available(){return pits.find(p=>!forts[p.i].team&&!p.plant)}
function construct(factory){
 let pit=factory?null:available(),price=factory?420:300
 if(mode!='fight'||project||gold<price||(factory?works:!pit))return
 gold-=price
 project={pit,end:clock+6,a:pit?pit.a:-3652,b:pit?pit.b:1044}
 city.save();resetCamera(project.a,project.b,112,.32,.83);hud();say('施工中 · 6 秒后投产')
}
$('refine').onclick=()=>construct(false)
$('works').onclick=()=>construct(true)
let pitView=-1
$('ore').onclick=()=>{
 let active=pits.filter(p=>p.plant&&!forts[p.i].team)
 let p=active[++pitView%active.length];resetCamera((p.x+p.a)/2,(p.z+p.b)/2,83,.32,.74)
}
function industryHUD(){
 let pit=available(),active=pits.filter(p=>p.plant&&!forts[p.i].team)
 $('ore').textContent='◆ 矿车 '+active.length+'　'+Math.ceil(10-active[0].phase-1e-8)+'秒'
 $('refine').disabled=mode!='fight'||!!project||!pit||gold<300
 $('works').disabled=mode!='fight'||!!project||works||gold<420
 $('works').textContent=works?'装配厂 ✓':'装配厂 420'
 $('refine').textContent='采矿场 300'
 $('progress').textContent=project?'建造中 · '+Math.ceil(project.end-clock)+' 秒':pit?'可在'+forts[pit.i].name+'建矿场':works?'生产耗时 −35%':'装配厂缩短生产时间 35%'
}
function pitLabels(){
 if(viewing)return
 ctx.save();ctx.font='bold 12px Microsoft YaHei';ctx.textAlign='center'
 for(let p of pits){
 let [x,y]=screen(p,8),active=p.plant&&!forts[p.i].team
 if(scale>400){
 ctx.save();ctx.translate(x,y);ctx.rotate(.785);square(-6,-6,12,12,'#362616');square(-4,-4,8,8,active?'#88ffd5':'#ffcf5c');ctx.restore()
 }else{
 let s=active?(mode=='ready'?'金矿 · 已就绪':clock-p.paid<1.6?'资金 +'+income():'运输中 · '+Math.ceil(10-p.phase)+'秒'):forts[p.i].team?'金矿 · 待占领':'可建采矿场'
 square(x-46,y-21,92,22,'#19170fe3');ctx.fillStyle='#ffda79';ctx.fillText(s,x,y-6)
 }
 }
 if(project){let [x,y]=screen({x:project.a,z:project.b},8);square(x-43,y,86,7,'#100f0c');square(x-42,y+1,84*(1-(project.end-clock)/6),5,'#ffce77')}
 ctx.restore()
}

const colors=['#ff654b','#63beff'],teams=[0xe74222,0x1d84dc]
let city,wallBonus=0
let units=[],forts=[],bombs=[],effects=[],zone,mode='ready',gold=900,lvl=1,production=[],clock=0,cd=0,casualties=0,enemyWave=63,muted=false,audio,next=1,follow=false,overview=false,ttl=0,focusCar=null,viewing='',selection=new Set(),speed=1
const mine=()=>units.filter(u=>!u.team&&u.hp>0),income=()=>60+lvl*20
function say(msg,t=3){$('notice').textContent=msg;ttl=performance.now()+1000*t}
let strikes
function battleSound(k,event,p){
 if(!muted&&dist({x:cx,z:cz},p)<scale)report(audio,k,event)
}
function ground(u){
 const h=Whill(u.x,u.z)
 if(u.base)return Math.max(0,h)
 const road=Math.abs(u.x-Wriver(Wcross(u.z)))<92&&Math.abs(Wcross(u.z)-u.z)<22
 const y=road?.624:Math.max(.15,h+.12)
 return u.air?Math.max(y,h+.4):y
}
function destroyed(b){
 const floor=ground(b)
 strikes.hit({x:b.x,z:b.z,y:floor+(flightHeight(b,clock)||2),target:b},floor,true)
}
function tone(f,d=.15){
 if(muted||!audio)return
 let osc=audio.createOscillator(),amp=audio.createGain(),t=audio.currentTime;osc.type='triangle';osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(28,t+d);amp.gain.setValueAtTime(.055,t);amp.gain.exponentialRampToValueAtTime(.0001,t+d);osc.connect(amp);amp.connect(audio.destination);osc.start();osc.stop(t+d)
}
const rings=[0xfcd67f,0x83ffd0,0xff5933].map(color=>new T.MeshBasicMaterial({color,transparent:true,opacity:.94,side:T.DoubleSide}))
const ringG=new T.RingGeometry(.965,1,48).rotateX(-PI/2)
function circle(i,r){
 let o=new T.Mesh(ringG,rings[i]);o.scale.setScalar(r);world.add(o);return o
}
let commandMarker=circle(0,7);commandMarker.visible=false
function fortress(i){
 let [x,z,name]=Wlocations[i],team=i?1:0,big=i==0||i==4,r=big?34:18,hp=big?1450:480
 let obj=model(big?'Headquarters':i==2?'Gate':'Factory',team,x,z,big?3.1:1.75,0)
 return {i,x,z,name,team,base:true,big,r,hp,max:hp,obj,cd:.5,hit:0}
}
function spawn(team,x,z,order='push',goal=null,id=0){
 let stats=roster[id],air=stats.air,hp=Math.round(stats.hp*(team?.71:1))
 let {obj,body,axis,gun,rotors}=vehicle(id,team,1)
 let shade=footprint();obj.add(shade);world.add(obj)
 let u={x,z,team,obj,axis,body,gun,id,stats,air,rotors,shade,r:4.6,angle:team?-1.5:1.27,aim:team?-1.5:1.27,hp,max:hp,cd:rand(),hit:0,order,goal,ring:circle(1,7.6),path:null,flash:0}
 units.push(u);if(!team&&order=='push')selection.add(u);return u
}
function setup(){
 forts=Wlocations.map((p,i)=>fortress(i))
 for(let i=0;i<7;i++)spawn(0,-3641+i%2*22,964+Math.floor(i/2)*19+(i%2)*6,'push',null,[0,1,5,3,4,2,6][i])
 for(let i=0;i<4;i++)spawn(1,-2209+(i%2)*16,388+Math.floor(i/2)*32,'guard',null,[6,3,0,2][i])
 for(let i of [2,3,4,5,6,7,8,9,10,11,12])for(let j=0;j<(i==4?5:3);j++)spawn(1,forts[i].x-(i==4?126:i==7?-64:i==9?35:i==12?72:48),i==7?-810+j*16:forts[i].z+j*15-17,'guard',null,[6,5,2,1,4][j])
 startIndustry();hud()
}
const grid=7,nx=N,nz=M
let costs=new Float32Array(nx*nz),routes=new Map()
function cell(x,z){return clamp(Math.round((x+WX)/grid),0,nx-1)+nx*clamp(Math.round((z+WZ)/grid),0,nz-1)}
function pos(i){return {x:i%nx*grid-WX,z:Math.floor(i/nx)*grid-WZ}}
function wet(x,z){return !Wpass(x,z)}
function blocked(x,z){
 if(city?.blocked(x,z))return true
 if(terrainCost&&!terrainCost[cell(x,z)])return true
 if(pits.some(p=>(x-p.x)**2+1.7*(z-p.z)**2<420))return true
 if(works&&Math.abs(x+3652)<18&&Math.abs(z-1044)<15||pits.some(p=>p.plant&&Math.abs(x-p.a)<10&&Math.abs(z-p.b)<10))return true
 if(wet(x,z)||Woccupied(x,z))return true
 for(let b of forts){
 if(b.big){
 let a=Math.abs(x-b.x),d=Math.abs(z-b.z)
 if(Math.abs(x-(b.team?3858:-3864))<16&&d>14&&d<84)return true
 if(a<39&&d<32||Math.abs(x-b.x-(b.team?-1:1)*30)<38&&Math.abs(z-b.z+58)<30||a<101&&d<100&&(a>80||d>80)&&Math.min(a,d)>20)return true
 }else if(Math.abs(x-b.x)<22&&Math.abs(z-b.z)<18)return true
 }
 return false
}
let terrainCost
function mapGrid(){
 routes.clear()
 if(!terrainCost){
 terrainCost=new Float32Array(nx*nz)
 for(let i=nx;i<costs.length-nx;i++){
 let col=i%nx,x=col*7-WX,z=Math.floor(i/nx)*7-WZ
 if(!col||col===nx-1||Math.abs(x)>4880||Math.abs(z)>2880||banks[i]<6&&!pass(x/2,z/2)||edges[i])continue
 let slope=Math.max(Math.abs(heights[i+1]-heights[i-1]),Math.abs(heights[i+nx]-heights[i-nx]))/7
 if((slope>.51||heights[i]>45)&&distRoad[i]>11)continue
 terrainCost[i]=distRoad[i]<9?1:slope>.25?1.68:1.28
 }
 }
 costs.set(terrainCost)
 function mask(a,b,w,h){
 for(let k=-h-7;k<=h+7;k+=7)for(let l=-w-7;l<=w+7;l+=7){
 let i=cell(a+l,b+k),p=pos(i);if(blocked(p.x,p.z))costs[i]=0
 }
 }
 for(let b of forts)mask(b.x,b.z,110,110)
 for(let p of pits){mask(p.x,p.z,25,25);if(p.plant)mask(p.a,p.b,10,10)}
 if(works)mask(-3652,1044,18,15)
 if(city)mask(-3696,1296,179,160)
 let q=new Uint32Array(costs.length),seen=new Uint8Array(costs.length)
 q[0]=openSpot(forts[0].x,forts[0].z);seen[q[0]]=1
 let steps=[1,-1,nx,-nx],tail=1
 for(let j=0;j<tail;j++)for(let k of steps){
 let a=q[j]+k
 if(costs[a]&&!seen[a]){seen[a]=1;q[tail++]=a}
 }
 for(let i=0;i<costs.length;i++)if(!seen[i])costs[i]=0
}


function openSpot(x,z){
 let i=cell(x,z);if(costs[i])return i
 let best=Infinity,out,ix=i%nx,iz=Math.floor(i/nx)
 for(let r=1;r<Math.max(nx,nz);r++){
 for(let k=-r;k<=r;k++)for(let s of [-1,1]){
 for(let j of [i+k+s*r*nx,i+k*nx+s*r]){
 if(!costs[j])continue
 let p=pos(j),d=(p.x-x)**2+(p.z-z)**2
 if(d<best){best=d;out=j}
 }
 }
 if(best<(r-.5)**2*grid**2)return out
 }
 return out
}
// Incremental reverse shortest paths. Stop once the requesting unit has a route.
const steps=[1,-1,nx,-nx,nx+1,nx-1,-nx-1,-nx+1]
function pathFor(goal,via=-1,start=-1){
 let end=openSpot(goal.x,goal.z),key=end+(via+1)*costs.length
 let cache=routes.get(key)
 if(!cache){
 if(routes.size>=10)routes.delete(routes.keys().next().value)
 let flow=new Int32Array(costs.length).fill(-1),score=new Uint32Array(costs.length).fill(0xffffffff)
 cache={flow,score,buckets:[[end]],at:0}
 score[end]=0;flow[end]=end;routes.set(key,cache)
 }
 let {flow,score,buckets}=cache
 if(start>=0&&(!costs[start]||score[start]<cache.at))return flow
 while(cache.at<buckets.length){
 let q=buckets[cache.at]
 if(!q?.length){buckets[cache.at++]=null;continue}
 let i=q.pop()
 if(score[i]!==cache.at)continue
 for(let k of steps){
 let a=i+k;if(!costs[a])continue
 let diag=Math.abs(k)>1&&Math.abs(k)!=nx
 if(diag&&(!costs[i+Math.sign(k)*nx]||!costs[i+k-Math.sign(k)*nx]))continue
 let v=score[i]+Math.round((diag?14:10)*costs[a])
 if(v>=score[a])continue
 if(via>=0&&banks[a]<5&&Math.abs(Math.floor(a/nx)*7-WZ-Wbridges[via])>20)v+=4000
 if(v<score[a]){score[a]=v;flow[a]=i;(buckets[v]??=[]).push(a)}
 }
 if(i===start)break
 }
 return flow
}
function routeBetween(from,to,via){return pathFor(to,via,openSpot(from.x,from.z))}



function steer(u,goal,dt){
 let target=goal
 if(!u.air&&!(goal.stats&&dist(u,goal)<68&&[.2,.4,.6,.8,1].every(t=>!blocked(u.x+(goal.x-u.x)*t,u.z+(goal.z-u.z)*t)))){
 let flow=routeBetween(u,goal,u.team?-1:preferred),i=cell(u.x,u.z),j=flow[i]
 if(j<0)j=openSpot(u.x,u.z)
 target=pos(j)
 if(i==j&&!blocked(goal.x,goal.z))target=goal
 if(j!==i&&j>=0&&flow[j]>=0){
 let t=pos(flow[j])
 if(!blocked((t.x+u.x)*.5,(t.z+u.z)*.5)&&!blocked(u.x*.75+t.x*.25,u.z*.75+t.z*.25)&&!blocked(u.x*.25+t.x*.75,u.z*.25+t.z*.75))target=t
 }
 }
 let a=Math.atan2(target.x-u.x,target.z-u.z),v=Math.min(dist(u,target),dt*u.stats.speed*(u.team?.84:1.21)*(dist(u,goal)>140?2.4:1))
 u.angle+=clamp(Math.sin(a-u.angle)*6*dt,-.22,.22)
 if(Math.cos(a-u.angle)<-.92)u.angle+=dt*3
 u.x+=Math.sin(a)*v;u.z+=Math.cos(a)*v
}
function repairSparks(x,z){
 for(let j=0;j<7;j++){
 const a=rand()*TAU,r=rand()*5
 const p={x,z,y:Math.max(0,Whill(x,z))+2,vx:Math.cos(a)*r,vz:Math.sin(a)*r,vy:rand()*10,life:.35+rand()*.45,w:1+rand()*2.8,c:'#8dfbaf'}
 p.span=p.life;effects.push(p)
 }
}
function capture(b,t){
 if(b.big){finish(!t);return}
 b.team=t;b.hp=b.max;b.obj.material=material(t,2)
 next=[1,2,3,4].find(i=>forts[i].team)||4
 say((t?'蓝方夺回':'我方占领')+b.name+(t?'':'　资金 +180')+(city?.forward&&b.i<=3?'　增援点 · '+relay().name:''))
 if(!t)gold+=180
 for(let u of units)if(u.goal===b){u.goal=null;u.order='push'}
}
function finish(win){
 mode='end';city?.save();if(city?.active)city.exit();$('end').hidden=false;$('title').textContent=win?'天枢城已攻克':'曙光主城失守'
 $('report').textContent='战斗 '+Math.floor(clock)+' 秒 · 击毁 '+casualties+' 个敌方单位'
 tone(win?650:88,.64)
}
function reach(u,b){
 if(u.base)return u.big?88:48
 if(b.air&&![1,2,3,6].includes(u.id))return 0
 return (u.id==6&&!b.air?33:u.stats.range)*(u.team?.92:1)
}
function fight(dt){
 clock+=dt;industryTick(dt);strikes.tick(dt)
 if(production.length&&clock>=production[0].at){
 let {id}=production.shift(),b=forts[0]
 spawn(0,b.x+124,b.z+Math.sin(clock)*9,'push',null,id);say(roster[id].name+'已出厂，正在前往前线')
 }
 if(clock>=enemyWave){
 enemyWave+=92
 let b=forts[next]
 for(let i=0;i<2;i++)spawn(1,b.x-(b.big?121:34),b.z+16+i*12,'push',null,i?6:clock%56<28?1:5)
 }

 for(let u of [...units,...forts]){
 u.cd-=dt;u.hit-=dt;recoil(u,dt)
 if(u.hp<=0)continue
 let nearest=null,best=Infinity,rank=Infinity
 for(let b of [...units,...forts]){
 if(u.team==b.team||b.hp<=0)continue
 let d=dist(u,b)-b.r
 if(!reach(u,b))continue
 let score=d-(b.air&&(u.id==6||u.id==1)&&d<=reach(u,b)?100:0)
 if(score<rank){rank=score;nearest=b;best=d}
 }
 if(!nearest)continue
 let goal=u.goal
 if(goal&&goal.team!=null&&(goal.team==u.team||goal.hp<=0)){u.goal=null;u.order='push';goal=null}
 let range=reach(u,nearest)
 if(!u.base){
 if(u.order=='guard'&&best<75)u.order='push'
 if(u.order=='move'&&dist(u,goal)<7){u.order='hold';goal=u.goal=null}
 if(u.order=='push')goal=u.team?forts[0]:forts[next]
 if(u.order=='focus'&&dist(u,goal)-goal.r<=reach(u,goal)){nearest=goal;best=dist(u,goal)-goal.r;range=reach(u,goal)}
 if(goal&&(u.order=='move'||best>range||u.order=='focus'&&nearest!=goal)){
 if(u.order=='push'&&best<66&&(!nearest.air||u.air))goal=nearest
 steer(u,goal,dt)
 }
 let a=best<range+10?Math.atan2(nearest.x-u.x,nearest.z-u.z):u.angle
 u.aim+=Math.atan2(Math.sin(a-u.aim),Math.cos(a-u.aim))*Math.min(1,dt*12)
 }
 if(u.air&&best<=range&&u.order!='move')u.angle=u.aim
 if(best<=range&&u.cd<=0){
 u.cd=(u.base?1.6:u.stats.cd*(u.team?1.13:1))+rand()*.14
 let damage=u.base?17:u.stats.damage*(u.team?.77:1)
 if(!nearest.air&&u.id==6)damage=10
 if(!nearest.air&&u.id==1)damage=13
 if(nearest.air&&u.id==2)damage*=.52
 launch(u,nearest,damage,clock,ground,bombs,strikes)
 }
 }
 for(let u of units){
 for(let b of units)if(u!=b&&!!u.air==!!b.air){
 let d=dist(u,b)
 if(d<12&&d>.01){
 let v=(12-d)*.22/d,x=u.x+(u.x-b.x)*v,z=u.z+(u.z-b.z)*v
 if(u.air||!blocked(x,z)){u.x=x;u.z=z}
 }}
 }
 for(let p of bombs){
 const b=p.target
 if(b.hp<=0||b.team==p.team){p.done=true;continue}
 if(fly(p,dt,clock,ground,strikes)){
 p.done=true;b.hp-=p.damage;b.hit=.12
 if(b.hp>0)strikes.hit(p,ground(b))
 if(p.id==4)for(let other of units)if(other!==b&&!other.air&&other.team!==p.team&&other.hp>0&&dist(other,b)<17){
 other.hp-=p.damage*.45;other.hit=.12
 if(other.hp<=0){if(other.team)casualties++;selection.delete(other);world.remove(other.obj,other.ring);destroyed(other)}
 }
 if(b.hp<=0){
 destroyed(b)
 if(b.base){capture(b,p.team);if(mode=='end')return}
 else{if(b.team)casualties++;selection.delete(b);world.remove(b.obj,b.ring)}
 }
 }
 }
 bombs=bombs.filter(p=>!p.done);units=units.filter(u=>u.hp>0)
 for(let p of effects){
 p.x+=dt*p.vx;p.z+=dt*p.vz;p.y+=dt*p.vy;p.life-=dt}
 effects=effects.filter(p=>p.life>0)
}

// Render a fresh 16:9 frame at native UHD, without the HUD or selection overlay.
function photo(){
 const size=gpu.getSize(new T.Vector2()),ratio=gpu.getPixelRatio()
 const shot=cam.clone(),shadow=sun.shadow
 shot.right=shot.top*16/9;shot.left=-shot.right;shot.updateProjectionMatrix()
 try{
  sun.shadow=shadow.clone()
  sun.shadow.mapSize.setScalar(3072)
  gpu.setDrawingBufferSize(3840,2160,1)
  if(cv.width!==3840||gpu.getContext().drawingBufferWidth!==3840)throw Error('UHD')
  atmosphere();gpu.render(world,shot)
  cv.toBlob(blob=>{
   if(!blob)return say('无法导出照片')
   const link=document.createElement('a')
   link.href=URL.createObjectURL(blob);link.download='曙光新城-'+Date.now()+'.png'
   link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  },'image/png')
 }catch(e){say('4K 拍照失败，请检查显卡和浏览器支持')}
 finally{
  if(sun.shadow!==shadow)sun.shadow.dispose()
  sun.shadow=shadow;gpu.setDrawingBufferSize(size.x,size.y,ratio);dirty=true
 }
}
let ultra=false
function quality(){
 ultra=!ultra
 resize()
 return ultra
}
function resize(){
 W=Math.max(1,innerWidth-$('rail').offsetWidth);H=innerHeight
 // Keep the UI at CSS resolution. Limit supersampling by both dimensions
 // and total pixels so portrait and ultra-wide windows stay within budget.
 const ratio=ultra?Math.min(4,Math.sqrt(3840*2160/(W*H)),gpu.capabilities.maxTextureSize/Math.max(W,H)):Math.min(1.25,devicePixelRatio)
 gpu.setDrawingBufferSize(W,H,ratio)
 cv.style.width=W+'px';cv.style.height=H+'px'
 fg.width=W;fg.height=H;camera()
}
function camera(){
 let h=scale/2,w=h*W/H
 Object.assign(cam,{left:-w,right:w,top:h,bottom:-h})
 cam.position.set(cx+Math.sin(az)*Math.cos(tilt)*9500,Math.sin(tilt)*9500,cz+Math.cos(az)*Math.cos(tilt)*9500)
 cam.lookAt(cx,0,cz);if(viewing=="tank"){cam.position.y+=Math.max(0,Whill(focusCar.x,focusCar.z))+(focusCar.air||2.45)+(focusCar.id==6?.68:0)}else if(viewing=="city"){cam.position.y+=12.6};cam.updateProjectionMatrix();cam.updateMatrixWorld()
 let span=Math.max(26,scale*Math.max(1.12,W/H*.66))
 sun.position.set(cx-224,207,cz+168);sun.target.position.set(cx,0,cz)
 Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,far:850})
 sun.shadow.bias=scale<75?-.000055:-.00016;sun.shadow.normalBias=scale<75?.029:.058
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.autoUpdate=scale<545;sun.castShadow=scale<545;dirty=true
}
function screen(p,y=0){
 let v=new V(p.x,y,p.z).project(cam)
 return [(v.x+1)*W/2,(1-v.y)*H/2]
}
function unproject(x,y){
 let a=(x-W/2)*scale/H,b=(y-H/2)*scale/H/Math.sin(tilt)
 return {x:cx+a*Math.cos(az)+b*Math.sin(az),z:cz-a*Math.sin(az)+b*Math.cos(az)}
}
function resetCamera(x,z,s,a=.49,t=.695){
 $('notice').textContent=''
 cx=x;cz=z;scale=s;az=a;tilt=t;compare=false;overview=follow=false;viewing='';camera()
}
function moveCamera(dx,dz){
 follow=overview=false;viewing=''
 cx=clamp(cx+dx*Math.cos(az)+dz*Math.sin(az),-4900,4900)
 cz=clamp(cz-dx*Math.sin(az)+dz*Math.cos(az),-2940,2940);camera()
}
function zoom(k){
 scale=clamp(scale*k,viewing=="tank"?8:city?.active?3.6:15,Math.max(7650,10800*H/W));overview=false;camera()
}
function square(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function dot(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()}
function render(){
 atmosphere()
 for(let u of units){
 const y=ground(u)
 u.obj.visible=viewing!='tank'||u===focusCar||dist(u,focusCar)>40;let lift=flightHeight(u,clock)
 u.obj.position.set(u.x,y+lift,u.z);u.shade.position.y=.042-lift
 for(let blade of u.rotors)blade.rotation.y=clock*blade.userData.dir*23;u.obj.rotation.y=u.angle;u.axis.rotation.y=u.aim-u.angle
 let d=dist({x:cx,z:cz},u)
 let ix=scale<47&&d<(scale<27?10:14)?0:scale>198||d>scale*1.28?2:1
 if(!u.id||u.id==4||u.id==5){u.body.geometry=geo.hull[ix];if(u.id!=4)u.gun.geometry=(u.id?geo.twin:geo.gun)[ix]}
 u.ring.visible=selection.has(u)&&viewing!='tank'&&scale<320
 u.ring.position.set(u.x,y+.095+lift,u.z)
 }
 strikes.render(bombs,cam)
 reflect(gpu,world,cam,scale,viewing,bank(cx/2,cz/2)<scale*.69)
 gpu.render(world,cam);ctx.clearRect(0,0,W,H);if(city?.active){dirty=false;return}regionOverlay()
 for(let u of [...forts,...units]){
 if(clean||viewing=="tank")continue;
 if(scale>3650){
 let [sx,sy]=screen(u)
 if(u.base){pin(ctx,sx,sy,colors[u.team],u.big,u.i===next)
 if((u.big||W>900)&&!compare){
 if(u.i===8){sx-=38;sy+=49}else if(u.i===10)sx+=24
 banner(ctx,u,sx,sy-13,colors[u.team],true,u.i===next)
 }}else if(mode!='ready')dot(sx,sy,1.6,colors[u.team])
 continue
 }
 let [x,y]=screen(u,Math.max(0,Whill(u.x,u.z))+(u.base?(u.big?33:17):u.air?u.air+4.82:u.id==6?8.65:6.8))
 if(x< -80||x>W+80||y< -40||y>H+50)continue
 let c=colors[u.team]
 if(u.base){
 let label=u.name,w=label.length*13+18
 if(viewing=='city'&&u==forts[0])continue
 if(scale>345){[x,y]=screen(u);y-=15;dot(x,y+13,6,c)}
 banner(ctx,u,x,y-3,c,false,u.i===next)
 }else if(scale>320)dot(x,y,3,c)
 else if(viewing!='tank'){
 let w=clamp(3900/scale,14,66);square(x-w/2-1,y-1,w+2,6,'#111c1c');square(x-w/2,y,Math.max(0,u.hp/u.max)*w,4,u.hit>0?'white':c)
 if(w>22)for(let i=1;i<4;i++)square(x-w*.5+i*w/4,y,1,4,'#07111999')
 }
 }
 for(let p of effects)burst(ctx,screen,p,H/scale)
 ctx.globalAlpha=1
 if(drag?.button==0&&drag.box){square(drag.x,drag.y,drag.dx,drag.dy,'#70ffc020');ctx.strokeStyle='#9affc8';ctx.strokeRect(drag.x,drag.y,drag.dx,drag.dy)}
 if(overview&&compare){
 ctx.save()
 let [x,y]=screen({x:-4032,z:-2520}),[x2,y2]=screen({x:4032,z:2520})
 ctx.lineWidth=2;ctx.strokeStyle='#ffda85';ctx.setLineDash([8,6]);ctx.strokeRect(x,y,x2-x,y2-y)
 ctx.fillStyle='#ffda85';ctx.fillRect(x,y,182,24);ctx.font='bold 12px Microsoft Yahei';ctx.textAlign='left';ctx.fillStyle='#191c19';ctx.fillText('上版面积参照  8064 × 5040',x+8,y+16);ctx.restore()
 }
 $('compare').textContent=compare&&overview?'收起对比':'对比旧图'
 $('world').textContent=overview?'全图 ✓':'全图'
 if(overview&&!clean&&W>670&&H>620&&H*.5-WZ*Math.sin(tilt)*H/scale>95){
 ctx.save();ctx.fillStyle='#e6bd79';ctx.font='bold 13px Microsoft Yahei';ctx.textAlign='center'
 ctx.fillText(compare?'虚线为上版同尺度范围　 ·　 本版面积增加 50%':'赤河战区　 /　 10080 × 6048　　　点击地图查看近景　 ·　 滚轮缩放',W/2,83)
 ctx.restore()
 }
 drawMini();dirty=false
}
function drawMini(){
 let c=radar;c.fillStyle='#30483c';c.fillRect(0,0,420,290);c.drawImage(reliefMap,0,0,420,290);
c.fillStyle="#061e2e8a";c.fillRect(0,0,420,290)
 c.fillStyle="#b8f7ff2b";for(let i=1;i<10;i++)c.fillRect(i*42,0,1,290)
 for(let j=1;j<7;j++)c.fillRect(0,j*41,420,1)
 let x=v=>210+v*(210/WX),y=v=>145+v*(145/WZ)
 c.strokeStyle='#174a5c';c.lineWidth=5;c.beginPath()
 for(let j=-WZ;j<=WZ;j+=5)c.lineTo(x(Wriver(j)),y(j));c.stroke()
 c.strokeStyle='#a0936f';c.lineWidth=.9
 for(let path of Wroads){c.beginPath();for(let [a,b] of path)c.lineTo(x(a),y(b));c.stroke()}
 for(let z of Wbridges){c.fillStyle=z===Wbridges[preferred]?'#ffd779':'#bfab83';c.fillRect(x(Wriver(z))-5,y(z)-1,10,2)}

 for(let p of pits){c.fillStyle='#ffcf58';c.fillRect(x(p.x)-1.7,y(p.z)-1.7,3.4,3.4)}
 for(let u of [...units,...forts]){
 let w=u.base?u.big?13:8:3
 c.fillStyle=colors[u.team];c.fillRect(x(u.x)-w/2,y(u.z)-w/2,w,w)
 if(u.base){c.strokeStyle='#fff5d4';c.strokeRect(x(u.x)-w/2,y(u.z)-w/2,w,w)}
 }
 c.beginPath();c.lineWidth=2.5;c.strokeStyle='#ffdc87'
 for(let [a,b] of [[0,0],[W,0],[W,H],[0,H]]){let p=unproject(a,b);c.lineTo(x(p.x),y(p.z))}c.closePath();c.stroke()
}
const reserve={0:'armor',1:'jet',5:'heavy'}
const support=[2,6],supportCost=support.reduce((sum,id)=>sum+roster[id].cost,0)
// Only locally trained units use battle funds. Validate the complete order
// before charging so the HUD and the production queue cannot disagree.
function enqueue(ids){
 const total=ids.reduce((sum,id)=>sum+roster[id].cost,0)
 if(mode!=='fight'||ids.some(id=>reserve[id])||gold<total||production.length+ids.length>5||mine().length+production.length+ids.length>20)return false
 gold-=total
 for(const id of ids)production.push({id,at:Math.max(clock,production.at(-1)?.at||0)+Math.ceil(roster[id].time*(works?.65:1))})
 city.save();say('开始生产'+ids.map(i=>roster[i].name).join('、')+' · 出厂后自动前往前线')
 hud()
 return true
}
$('relief').onclick=()=>{
 if(production.length||mine().length>4)return
 if(enqueue(support)&&!mine().length){
  front();cx=forts[0].x+124;cz=forts[0].z;camera()
 }
}
function relay(){
 return supplyBase(forts,city?.forward)
}
function damagedAllies(){
 return [...forts,...units].filter(b=>!b.team&&b.hp>0&&b.hp<b.max)
}
function alarmText(b){
 return b?b.name+'受袭 · '+Math.ceil(100*b.hp/b.max)+'%':''
}
let threat=null
function logisticsHUD(){
 threat=mode==='fight'||mode==='paused'?besieged(forts,units,reach):null
 $('siege').hidden=!threat
 if(threat){
  $('alarm').textContent=alarmText(threat)+'　定位 ›'
  $('defend').disabled=mode!=='fight'||!selection.size
  $('defend').textContent=selection.size?'回防 '+selection.size+' 个单位':'请先选兵'
 }
 const b=relay()
 $('logistics').disabled=mode==='end'
 $('logistics').textContent=b.big?'军团增援':'增援 · '+b.name
 $('logistics').title='调遣家园库存到'+b.name+'，或维修部队和据点'
 for(let i=1;i<=4;i++){
  const node=$('route'+i)
  node.classList.toggle('relay',b.i===i)
  node.classList.toggle('danger',threat?.i===i)
  node.title=forts[i].name+(b.i===i?' · 军团集结点':'')+(threat?.i===i?' · 正在受袭':'')+' · 点击定位'
 }
}
function visitHome(army){
 if(mode==='end')return
 const paused=mode==='paused'
 if(paused)mode='fight'
 city.visit(paused,army)
 hud()
}
$('townSwitch').onclick=()=>visitHome(false)
$('logistics').onclick=()=>visitHome(true)
function locateThreat(reinforce){
 const b=threat
 if(!b||b.team||!besieged([b],units,reach))return hud()
 resetCamera(b.x,b.z,b.big?285:178,.22,.88)
 if(!reinforce||!selection.size||mode!=='fight')return
 // Keep defenders around the perimeter instead of inside the building.
 const invader=units.filter(u=>u.team&&u.hp>0).sort((u,v)=>dist(u,b)-dist(v,b))[0]
 const angle=Math.atan2(invader.x-b.x,invader.z-b.z)
 let n=0
 for(const u of selection){
  const j=n++,r=(b.big?110:42)+Math.floor(j/7)*16
  const a=angle+[0,1,-1,2,-2,3,-3][j%7]*.38
  const goal=pos(openSpot(b.x+r*Math.sin(a),b.z+r*Math.cos(a)))
  u.order='move';u.goal=goal
 }
 commandMarker.visible=false;city.save()
 say(n+' 个单位回防'+b.name+' · 到达后驻守')
}
$('alarm').onclick=()=>locateThreat(false)
$('defend').onclick=()=>locateThreat(true)
function hud(){
 logisticsHUD()
 let n=mine().length
 $('time').textContent=[Math.floor(clock/60),Math.floor(clock%60)].map(a=>String(a).padStart(2,'0')).join(':')
 $('unit').textContent='已选 '+selection.size+' / '+n+' 个单位'
 $('count').textContent='据点 '+forts.filter(b=>!b.team).length+'/'+forts.length
 $('mission').textContent=!n&&!production.length?'生产部队，重返前线':(next==4?'摧毁':'攻占')+forts[next].name
 $('worth').textContent=Math.floor(gold)+' 资金';industryHUD()
 $('status').innerHTML='主城 Lv.'+lvl+'　耐久 '+Math.ceil(Math.max(0,forts[0].hp/forts[0].max)*100)+'%<br>'+(production.length?'生产队列 '+production.length+'　'+roster[production[0].id].name+' '+Math.ceil(production[0].at-clock)+' 秒':'矿车每趟 +'+income()+'　占点奖励 180')
 $('cost').textContent=lvl>=3?'已达最高等级':(200+200*lvl)+' 资金'
 const full=n+production.length>=20,paused=mode==='paused'||mode==='end'
 $('hold').disabled=mode!=='fight'||!selection.size
 $('missionTitle').textContent='主线 '+next+' / 4'
 for(let i=1;i<=4;i++){
  const node=$('route'+i)
  node.classList.toggle('taken',!forts[i].team)
  node.classList.toggle('current',i===next&&!!forts[i].team)
 }
 if(reserve[chosen]&&city){
  const gap=city.gap(reserve[chosen])
  const ready=!gap
  $('train').textContent=full?'前线编制已满':ready?'调遣'+roster[chosen].name+' · 1 '+(chosen===1?'架':'辆'):gap.includes('装备')?'前往家园'+(chosen===1?'造飞机':'造坦克'):'查看军团补给'
  $('brief').textContent=full?'在役 '+n+' · 排队 '+production.length+' / 编制 20':gap||'增援至'+relay().name+' · 3 预备兵 / 10 军粮'
  $('train').disabled=paused||full
 }else{
  const u=roster[chosen],time=Math.ceil(u.time*(works?.65:1))
  $('train').disabled=gold<u.cost||full||production.length>=5||mode!=='fight'
  $('train').textContent=full?'前线编制已满':production.length>=5?'生产队列已满':gold<u.cost?'还缺 '+(u.cost-Math.floor(gold))+' 资金':'生产'+u.name+'　'+u.cost+' / '+time+'秒'
 }
 $('build').disabled=lvl>=3||gold<200+200*lvl||mode!='fight'
 const damaged=forts[0].hp<forts[0].max||mine().some(u=>u.hp<u.max)
 $('repair').disabled=gold<120||clock<cd||mode!='fight'||!damaged
 $('repair').textContent=!damaged?'耐久已满':cd>clock?'维修 '+Math.ceil(cd-clock)+'s':'维修 120'
 $('pause').disabled=mode=='ready'||mode=='end'
 $('pause').textContent=mode=='paused'?'继续':'暂停'
 const shortage=mode==='fight'&&n<=4&&!production.length
 $('relief').hidden=!shortage
 $('relief').disabled=gold<supportCost
 $('relief').textContent='增援 雷鸮＋天网 · '+supportCost
 $('attack').disabled=mode==='fight'&&!n
 $('start').hidden=shortage&&!n
 $('start').disabled=mode==='fight'&&!n
 $('start').textContent=mode==='fight'&&!n&&production.length?roster[production[0].id].name+' '+Math.ceil(production[0].at-clock)+' 秒后出厂':mode=='ready'?'立即开战  ▶':mode=='paused'?'继续作战  ▶':'全军突击  ▶'
 $('directions').textContent=shortage?(gold<supportCost?'战备金不足，可单独生产或从家园增援。':'前线剩 '+n+' 个单位，增援后自动出发。'):mode=='ready'?'开战后自动采矿和进攻，右键指定目标。':mode=='paused'?'已暂停。可拖动地图、拉近查看模型。':'左键选兵，右键移动或集火。点击主线地名定位。'
}
let staged=false,lastCheckpoint=0
function checkpoint(){
 if(mode==='end'||mode==='ready'&&!staged)return null
 return snapshotBattle({started:mode!=='ready',clock,seed,gold,lvl,cd,casualties,enemyWave,
  preferred,chosen,wallBonus,works,forts,units,selection,production,bombs,pits,project})
}
function checkBattle(record){
 return validateBattle(record,{roster,fortCount:forts.length,pitCount:pits.length,
  width:WX,depth:WZ,bridges:Wbridges.length,reserve})
}
function gate(level){
 model('Gate',0,-3792,level===2?1084:900,2.4+(level-2)*.03,level===2?0:PI)
}
function restoreBattle(b){
 // Rehydrate a fresh battlefield without triggering captures, purchases or payouts.
 strikes.reset()
 mode=b.started?'fight':'ready';staged=true
 clock=lastCheckpoint=b.clock;gold=b.gold;lvl=b.lvl;cd=b.cd;wallBonus=b.wallBonus
 casualties=b.casualties;enemyWave=b.enemyWave;preferred=b.preferred
 for(let i=0;i<6;i++)$('via'+i).classList.toggle('active',i===preferred+1)
 for(let l=2;l<=lvl;l++)gate(l)
 forts[0].max=1450+350*(lvl-1)+wallBonus
 b.forts.forEach(({hp,team,cd},i)=>{
  const f=forts[i];f.hp=hp;f.cd=cd;f.team=team;f.obj.material=material(team,2)
 })
 next=[1,2,3,4].find(i=>forts[i].team)
 for(const u of units)world.remove(u.obj,u.ring)
 units=[];selection.clear()
 for(const saved of b.units){
  const {id,team,x,z,order,angle,aim,cd,hp}=saved
  const u=spawn(team,x,z,order,null,id)
  Object.assign(u,{angle,aim,cd,hp})
  if(saved.selected)selection.add(u);else selection.delete(u)
 }
 const actors=[...forts,...units]
 b.units.forEach(({goal,order},i)=>{
  if(order==='focus')units[i].goal=actors[goal]
  if(order==='move')units[i].goal={x:goal.x,z:goal.z}
 })
 bombs=b.bombs.map(({x,z,y,initial,travel,target,team,id,damage})=>
  ({x,z,y,initial,travel,target:actors[target],team,id,damage}))
 production=b.production.map(({id,at})=>({id,at}))
 b.mines.forEach((phase,i)=>{
  if(phase===null)return
  const p=pits[i];p.phase=phase
  if(!p.plant)openPit(p);else shuttle(p)
  p.truck.visible=p.plant.visible=!forts[i].team
 })
 if(b.works){works=true;model('Factory',0,-3652,1044,1.45)}
 if(b.project){
  const pit=pits[b.project.mine]||null
  project={pit,end:b.project.end,a:pit?pit.a:-3652,b:pit?pit.b:1044}
 }
 mapGrid();choose(b.chosen);seed=b.seed;dirty=true
}
function unlockSound(){
 try{audio??=new AudioContext();audio.resume()}catch{}
}
function createTown(){
 city=homeland({showFreight,quality,photo,thumbs,vehicle,footprint,world,gpu,canopy,close:()=>scale<330&&Math.abs(cx+3696)<550&&Math.abs(cz-1296)<550,reset:resetCamera,notify:say,refresh:()=>dirty=true,
  launch:begin,checkpoint,checkBattle,restoreBattle,
  controls:i=>forts[i].team===0,
  tradeSite:(i,paused)=>{
   if(paused&&mode==='fight')$('pause').click()
   const b=forts[i]
   resetCamera(b.x,b.z,217,.24,.88)
   say(b.name+(b.team?' · 占领后对应订单加价 25%':' · 商会报价已提高 25%')+(mode==='ready'?' · 尚未开战':mode==='fight'&&b.team?' · 选兵后右键集火':''),5)
  },
  conflict:()=>{
   const ours=mine(),h=forts[0]
   return {staged,rally:relay().name,alarm:alarmText(threat),time:$('time').textContent,paused:mode==='paused',started:mode!=='ready',units:ours.length,queue:production.length,
    full:ours.length+production.length>=20,damaged:damagedAllies().length>0,
    target:forts[next].name,hp:Math.max(0,Math.ceil(100*h.hp/h.max))}
  },
  field:()=>{
   if(mode!=='fight')return $('home').click()
   unlockSound()
   const leader=mine().sort((a,b)=>dist(a,forts[next])-dist(b,forts[next]))[0]
   cx=leader?.x??forts[0].x+124;cz=leader?.z??forts[0].z
   front()
  },
  obstruct:p=>units.some(u=>!u.air&&dist(u,p)<15),
  remap:()=>{mapGrid();for(let u of units)u.path=null},
  dispatch:(k,n)=>{
   if(mode==='end')return '本局已结束'
   if(k==='fund')gold+=n
   else if(k==='kit'){
    const targets=damagedAllies()
    if(!targets.length)return '全军耐久已满'
    for(const u of targets)u.hp=Math.min(u.max,u.hp+(u.base?220:80))
   }else{
    const i=mine().length+production.length
    if(i>=20)return '前线编制已满'
    const b=relay()
    const site=findLanding(b,units,(x,z)=>costs[cell(x,z)]>0&&!blocked(x,z))
    if(!site)return b.name+'集结区拥挤，请移开部队或切换集结点'
    spawn(0,site.x,site.z,'push',null,k==='armor'?0:k==='heavy'?5:1)
   }
   staged=true;hud()
  }
 })
 city.loadBattle()
}
function begin(){
 if(mode=='end')return
 if(mode=='ready'){mapGrid();cx=forts[0].x+167;cz=forts[0].z}
 unlockSound()
 mode='fight'
 for(let u of mine()){u.order='push';u.goal=null}
 selection=new Set(mine());commandMarker.visible=false
 city.save();front();say('红方出发　·　自动开火');tone(400);hud()
}
function front(){
 clean=false;$('clean').textContent='隐藏标记';
 resetCamera(cx,cz,Math.max(93,Math.min(scale,135)),.29,.79);follow=true
}
function command(p){
 if(mode=='ready'){say('请先点击右侧「立即开战」');return}
 if(mode!='fight')return
 if(!selection.size)return say('请先左键选兵，或点击「全选部队」')
 let target=p.hit||[...units,...forts].filter(u=>u.team&&!u.air).find(u=>dist(p,u)<u.r+5)
 let j=0
 for(let u of selection){
 if(target&&!reach(u,target))continue;u.order=target?'focus':'move'
 let dx=(j%3-1)*14,dz=(Math.floor(j/3)-Math.floor(selection.size/6))*14
 let x=clamp(p.x+(selection.size>1?dx:0),-4870,4870),z=clamp(p.z+(selection.size>1?dz:0),-2875,2875)
 u.goal=target||(u.air?{x,z}:pos(openSpot(x,z)));j++
 }
 if(!j)return say('所选单位不能对空，请派出天网或隼影');commandMarker.visible=true;commandMarker.position.set(target?.x??p.x,target?.air||.55,target?.z??p.z);commandMarker.material=rings[target?2:0]
 say(target?'集中攻击 '+(target.name||target.stats.name):'移动至标记处，到达后防守');tone(265)
}
$('start').onclick=$('attack').onclick=()=>mode=='paused'?$('pause').click():begin()
for(let i=1;i<=4;i++)$('route'+i).onclick=()=>{
 const b=forts[i]
 resetCamera(b.x,b.z,b.big?295:189,.21,.88)
 say(b.name+' · '+(b.team?'敌方控制':'我方控制')+' · 耐久 '+Math.ceil(100*b.hp/b.max)+'%')
}
$('follow').onclick=front
$('select').onclick=()=>{selection=new Set(mine());dirty=true;hud()}
$('in').onclick=()=>zoom(.77);$('out').onclick=()=>zoom(1.3)
$('pause').onclick=()=>{mode=mode=='paused'?'fight':'paused';hud();city.save();say(mode=='paused'?'已暂停':'继续作战')}
$('sound').onclick=()=>{muted=!muted;$('sound').textContent=muted?'音效关':'音效开';tone(300)}
$('reset').onclick=()=>{if(confirm('重开会保留家园，但本局已派部队和战备金不会退回。确定重开？'))city.discardBattle()}
$('replay').onclick=()=>city.discardBattle()
$('hold').onclick=()=>{for(let u of selection){u.order='hold';u.goal=null}commandMarker.visible=false;say('所选战车原地防守')}
$('train').onclick=()=>{
 if(mode==='paused'||mode==='end'||mine().length+production.length>=20)return
 if(reserve[chosen]){city.deploy(reserve[chosen]);hud();return}
 enqueue([chosen])
}
$('book').onclick=()=>show(chosen)
$('repair').onclick=()=>{let a=mine().filter(u=>u.hp<u.max)
 if(!a.length&&forts[0].hp>=forts[0].max)return say('战车和主城耐久已满')
 for(let u of [...a,forts[0]]){u.hp=Math.min(u.max,u.hp+(u.base?220:65));repairSparks(u.x,u.z)}
 gold-=120;cd=clock+11;city.save();say('维修完成');hud()}
$('build').onclick=()=>{gold-=200+200*lvl;lvl++;forts[0].max+=350;forts[0].hp+=350;gate(lvl);city.save();say('主城升级　·　耐久与每车收益提高');hud()}
$('home').onclick=()=>resetCamera(-3738,985,312,.46,.764)
$('base').onclick=()=>{resetCamera(-3800,994,Math.max(57,94*H/W),.42,.318);viewing='city';camera()}
$('close').onclick=()=>{
 focusCar=[...selection].find(u=>u.id==chosen)||[...selection][0]||mine()[0];if(!focusCar)return say('正在等待援军')
 resetCamera(focusCar.x,focusCar.z,Math.max(focusCar.air?14:focusCar.id==5?11.6:11.1,(focusCar.air?20:focusCar.id==5?17.2:16.6)*H/W),focusCar.angle+.54,focusCar.air?.407:.228);viewing='tank';camera()
}
$('world').onclick=()=>{

 resetCamera(0,0,Math.max(7060,10120*H/W),0,1.28);overview=true
}
mini.onclick=e=>{resetCamera((e.offsetX/mini.clientWidth-.5)*10080,(e.offsetY/mini.clientHeight-.5)*6048,210,.25,.86)}
const regions=[...bridges.map((z,i)=>[['north','mid','south','polar','coast'][i],river(z),z,168,['北桥','中桥','南桥','雪桥','湾桥'][i]]),['village',-1245,184,125,'钟楼村'],['bay',1970,906,122,'海角船坞'],['siding',-1215,166,115,'货运站'],['airport',-1619,-456,158,'松岭机场'],['mine',-758,-628,148,'北岭矿区'],['port',1838,900,145,'东港补给站']].map(([id,x,z,r,n])=>[id,x*2,z*2,r*1.64,n])
for(let [id,x,z,r,name] of regions)$(id).onclick=()=>{resetCamera(x,z,r,id==="village"?.54:id==="bay"?-.45:.27,id==="village"?.61:id==="bay"?.56:.798);say(name,1.65)}
function regionOverlay(){
 if(scale>3650){
 if(!clean&&overview&&!compare){
 ctx.save();ctx.textAlign='center';ctx.font='bold 13px Microsoft Yahei';ctx.shadowBlur=5;ctx.shadowColor='#000'
 for(let [x,z,name] of zones){
 let [u,v]=screen({x:x*2,z:z*2})
 ctx.fillStyle='#fff7dc';ctx.fillText(name,u,v)
 }
 ctx.restore()
 }
 return
 }
 if(!viewing&&!clean){overlayTrail();pitLabels()}
 if(clean)return
 if(viewing||scale<340)return
 ctx.save()
 ctx.font='bold 12px Microsoft YaHei';ctx.textAlign='center';ctx.textBaseline='middle'
 for(let [id,x,z,r,name] of regions.slice(0,5)){
 let [u,v]=screen({x,z})
 if(id=='mid')u-=15
 square(u-23,v+13,46,19,'#0a252adb')
 ctx.fillStyle='#f8cc7e';if(z==Wbridges[preferred]){square(u-24,v+12,48,21,'#ffc166');ctx.fillStyle='#30200d'}ctx.fillText(name.slice(0,2),u,v+23)
 }
 ctx.restore()
}


const zones=[[-1328,-833,'冰 脊 湖 群'],[708,-1320,'北 境 雪 岭'],[1472,-493,'蓝 岩 峡 谷'],[-1430,53,'雾 松 湿 地'],[-826,854,'西 南 林 海'],[542,1043,'潮 汐 海 湾'],[1710,412,'赤 砂 台 地']]
$('centerZone').onclick=()=>resetCamera(0,0,Math.max(2870,4560*H/W),0,1.28)
for(let [i,label] of ['冰湖','雪岭','峡谷','湿地','林海','南湾','台地'].entries()){
 let b=document.createElement('button');b.textContent=label;b.id='zone'+i;b.onclick=()=>{
 let [x,z,n]=zones[i]
 const angle=[.62,.39,-.51,.42,.46,-.33,.5][i]
 resetCamera(x*2,z*2,650,angle,.68);say(n)
 }
 $('zones').appendChild(b)
}
const routeLabels=['自动','北桥','中桥','南桥','雪桥','湾桥']
let preferred=-1,clean=false,compare=false
$('compare').onclick=()=>{if(!overview){$('world').click();compare=true}else compare=!compare;dirty=true}
$('clean').onclick=()=>{clean=!clean;$('clean').textContent=clean?'显示标记':'隐藏标记';dirty=true}

for(let i=-1;i<=4;i++)$('via'+(i+1)).onclick=()=>{
 preferred=i;dirty=true
 for(let k=0;k<6;k++)$('via'+k).classList.toggle('active',i+1==k)
 say(i<0?'地面部队自动选择路线':'地面部队将优先从'+routeLabels[i+1]+'过河')
}
function overlayTrail(){
 if(scale<325||viewing)return
 ctx.save()
 let a=mine().find(u=>!u.air&&u.order=='push')||forts[0],chain=[a,...forts.slice(next,5).filter(t=>t.team)]
 let pts=[]
 for(let i=1;i<chain.length;i++){
 let to=chain[i],from=chain[i-1],flow=routeBetween(from,to,preferred)
 let j=openSpot(from.x,from.z)
 for(let n=0;n<2100&&j>=0;n++){
 if(n%2===0)pts.push(screen(pos(j)))
 if(flow[j]===j)break
 j=flow[j]
 }
 pts.push(screen(to))
 }
 if(pts.length>1){
 ctx.beginPath();for(let [x,y] of pts)ctx.lineTo(x,y)
 ctx.lineJoin='round';ctx.strokeStyle='#191914b8';ctx.lineWidth=4;ctx.stroke()
 ctx.strokeStyle='#ffd17b';ctx.lineWidth=2;ctx.setLineDash([6,5]);ctx.stroke()
 }
 ctx.restore()
}


let keys=new Set(),drag=null
onkeydown=e=>{if(testing){if(e.code==='Escape')$('rangeExit').click();return}if(preview>=0){if(e.code=='Escape')leave();return}if(e.code=='Space')e.preventDefault();keys.add(e.code);if(city?.active){if(e.code==='Escape')city.cancel();if(e.code==='KeyR'&&!e.repeat)city.rotate()}else if(e.code=='Escape')$('home').click()}
onkeyup=e=>keys.delete(e.code);onblur=()=>{keys.clear();drag=null}
cv.oncontextmenu=e=>e.preventDefault()
cv.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?.84:1.19)}
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,dx:0,dy:0,button:keys.has('Space')?1:e.button}}
cv.onpointermove=e=>{
 if(city?.active&&!drag)city.move(unproject(e.clientX,e.clientY))
 if(!drag)return
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(Math.hypot(dx,dy)>5)drag.box=true
 if(drag.button!=0&&drag.box)moveCamera((drag.dx-dx)*scale/H,(drag.dy-dy)*scale/H/Math.sin(tilt))
 drag.dx=dx;drag.dy=dy;dirty=true
}
cv.onpointerup=e=>{
 if(!drag)return
 let d=drag;drag=null;dirty=true
 if(d.button==1||d.button==2&&d.box)return
 if(city?.active){if(!d.box)city.place(unproject(e.clientX,e.clientY),d.button===2);return}
 if(d.box){
 selection=new Set(mine().filter(u=>{let [x,y]=screen(u,u.obj.position.y+2);return (x-d.x)*(x-e.clientX)<=0&&(y-d.y)*(y-e.clientY)<=0}));hud();return
 }
 let p=pickLand(e.clientX,e.clientY);if(overview&&d.button===0){resetCamera(clamp(p.x,-4900,4900),clamp(p.z,-2940,2940),forts.some(f=>dist(f,p)<180)?295:690,.18,.95);return}
 let hovered=units.filter(u=>{let [x,y]=screen(u,u.obj.position.y+2);return Math.hypot(x-e.clientX,y-e.clientY)<Math.max(8,6.3*H/scale)}).sort((u,v)=>(v.air||0)-(u.air||0))[0]
 if(hovered?.team)p.hit=hovered
 if(d.button==0){
 let hit=hovered&&!hovered.team?hovered:mine().find(u=>!u.air&&dist(p,u)<8)
 if(hit){if(!e.shiftKey)selection.clear();selection.add(hit);hud();choose(hit.id);say('选中'+hit.stats.name+'　·　右键指定目标');return}
 if(p.hit||forts.some(b=>b.team&&dist(b,p)<b.r+5))return say('右键点击蓝方目标可集中攻击')
 selection.clear();hud();return
 }
 command(p)
}
cv.onpointercancel=()=>drag=null
let lastCityTime=0,prev=0,lastHud=0,idleTime=0,waterFrame=0
let testing=false,range
function setupRange(){
 function start(id){
  keys.clear();drag=null;testing=true
  document.body.classList.add('testing')
  range??=createRange({gpu,environment:world.environment,maps:terrainMaps,canopy,roster,vehicle,footprint,thumbs,
   sound:(k,event)=>{if(!muted)report(audio,k,event)}})
  range.select(id);resize()
 }
 $('openRange').onclick=()=>{unlockSound();start(0)}
 $('tryWeapon').onclick=()=>{unlockSound();start(preview)}
 $('rangeExit').onclick=()=>{
  testing=false;document.body.classList.remove('testing');resize()
  lastCityTime=performance.now();dirty=true
 }
 $('rangeUI').addEventListener('pointerdown',unlockSound)
 if(location.hash==='#range')start(0)
}
function frame(t){
 let dt=Math.min(.18,(t-prev)/1000);prev=t
 if(testing){lastCityTime=t;range.draw(dt);requestAnimationFrame(frame);return}
 if(preview>=0){lastCityTime=t;if(dirty||autoTurn||preview==2)drawStudio(dt);requestAnimationFrame(frame);return}
 if(mode==='ready'&&!overview&&scale<950&&!viewing&&t-waterFrame>90&&dt<.12&&bank(cx/2,cz/2)<scale*.53){
  idleTime+=Math.min(.18,(t-waterFrame)/1000);waterFrame=t;dirty=true
 }
 if(t>=ttl&&$('notice').textContent)$('notice').textContent=''
 if(mode=='fight'&&!city.paused){
 for(let l=dt;l>0&&mode=='fight';l-=.04)fight(Math.min(.04,l))
 if(mode==='fight'&&clock-lastCheckpoint>=5){lastCheckpoint=clock;city.save()}
 dirty=true
 }
 if(mode!=='paused'&&mode!=='end'){
  city.tick(Math.min(1,(t-lastCityTime)/1000))
  const bonus=city.shield
  if(bonus!==wallBonus){
   const h=forts[0];h.max+=bonus-wallBonus;h.hp=Math.max(1,h.hp+bonus-wallBonus);wallBonus=bonus
  }
 }
 lastCityTime=t
 if(t-lastHud>240){lastHud=t;hud();city.draw()}
 const k=s=>+keys.has('Key'+s)
 if(k('A')||k('D')||k('W')||k('S'))moveCamera((k('D')-k('A'))*dt*scale,(k('S')-k('W'))*dt*scale)
 if(k('Q')||k('E')){az+=(k('E')-k('Q'))*dt*1.5;camera()}
 if(viewing=='tank'&&focusCar&&mode=='fight'){
 if(focusCar.hp<=0)front();else{cx=focusCar.x;cz=focusCar.z;camera()}
 }
 if(follow&&mine().length&&mode=='fight'){
 let list=mine().sort((a,b)=>dist(a,forts[next])-dist(b,forts[next])).slice(0,3);list=list.filter(u=>dist(u,list[0])<75)
 let x=list.reduce((a,u)=>a+u.x,0)/list.length,z=list.reduce((a,u)=>a+u.z,0)/list.length
 cx+=(x+clamp(forts[next].x-x,-19,19)-cx)*Math.min(dt*3,1);cz+=(z+clamp(forts[next].z-z,-14,14)-cz)*Math.min(dt*3,1);camera()
 }
 if(dirty)render()
 requestAnimationFrame(frame)
}
let garage=[],catalog=[],preview=-1,studio=new T.Scene(),viewer=new T.OrthographicCamera(),turn=.72,pitch=.36,zoomFactor=1,dragView,autoTurn=false

function vehicle(id,team,lod=0){
 let obj=new T.Group(),axis=new T.Group(),m=id&&id!=5?material(team,3):material(team,true)
 let v=garage[id],rotors=[]
 function add(g,p,x=0,y=0,z=0){
 let a=new T.Mesh(g,m);a.castShadow=a.receiveShadow=true;a.position.set(x,y,z);p.add(a);return a
 }
 let body=add(id&&id!=4&&id!=5?v.hull:geo.hull[lod],obj),gun; if(id==4||id==5)body.material=material(team,true);if(id==5)body.scale.set(1.074,1.038,1.041)
 obj.add(axis)
 if(!id||id==5){axis.position.z=-1.9;gun=add((id?geo.twin:geo.gun)[lod],axis,0,id?.064:0,1.9)}
 else{
 axis.position.z=v.origin
 if(v.head)gun=add(v.head,axis)
 for(let e of v.extras){let r=add(e.g,obj,e.x,e.y,e.z);r.userData.dir=e.s;rotors.push(r)}
 }
 return {obj,body,gun,axis,rotors}
}
function museum(){
 let sky=new T.HemisphereLight(0xeaf2ff,0xb29581,1.09),key=new T.DirectionalLight(0xffe8cc,2.93),rim=new T.DirectionalLight(0xa7cfff,1.79)
 key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.00017;key.shadow.normalBias=.013;Object.assign(key.shadow.camera,{left:-15,right:15,bottom:-15,top:15,far:73});key.shadow.camera.updateProjectionMatrix();key.position.set(-7,19,13);rim.position.set(-12,3,-7);studio.add(sky,key,rim)
 studio.userData.dais=turntable(studio,terrainMaps.tarD.value)
 let contact=footprint();studio.add(contact);studio.userData.contact=contact
 for(let i=0;i<7;i++)catalog.push({...vehicle(i,0),...roster[i]})
 for(let [name,k,desc] of [['曙光主城','Headquarters','综合指挥中枢 · 升级提高收入和耐久'],['战车工厂','Factory','重型装配车间 · 前线争夺据点'],['山口关卡','Gate','装甲检查站 · 控制通往东岸的道路'],['储油设施','TankFarm','基地配套设施 · 储油罐与输送管线'],['六轮矿车','Miner','矿石运输车辆 · 运输金矿换取资金']]){
 let obj=new T.Mesh(geo[k][0],k=='Miner'?material(0,3):material(0,2));catalog.push({name,role:'基地设施',obj,desc})
 }
 for(let item of catalog){
 let b=new T.Box3().setFromObject(item.obj)
 item.center=b.getCenter(new V());item.size=b.getSize(new V());item.obj.visible=false
 item.obj.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});studio.add(item.obj)
 }
 $('roster').innerHTML=roster.map((u,i)=>'<button class="pick" id="p'+i+'" title="'+u.role+' · '+u.desc+'"><img src="'+thumbs[i]+'"><span>'+u.name+'<small>'+(reserve[i]?'家园':u.cost)+'</small></span></button>').join('')+'<button id="gallery">装备<br>图鉴</button>'
 $('choices').innerHTML=catalog.map((u,i)=>'<button id="g'+i+'"><img src="'+thumbs[i]+'">'+u.name+'</button>').join('')
 roster.forEach((u,i)=>$('p'+i).onclick=()=>choose(i))
 catalog.forEach((u,i)=>$('g'+i).onclick=()=>show(i))
 $('gallery').onclick=()=>show(chosen)
 $('inspect').onclick=()=>show(chosen)
 $('exit').onclick=leave
 $('spin').onclick=()=>{autoTurn=!autoTurn;$('spin').textContent=autoTurn?'停止旋转':'自动旋转'}
 $('prev').onclick=()=>pageModel(-1)
 $('next').onclick=()=>pageModel(1)
 let zone=$('orbit')
 zone.onpointerdown=e=>{zone.setPointerCapture(e.pointerId);dragView=[e.clientX,e.clientY,turn,pitch]}
 zone.onpointermove=e=>{if(dragView){turn=dragView[2]-(e.clientX-dragView[0])*.009;pitch=clamp(dragView[3]+(e.clientY-dragView[1])*.007,-.16,1.41);dirty=true}}
 zone.onpointerup=zone.onpointercancel=()=>dragView=null
 zone.onwheel=e=>{e.preventDefault();zoomFactor=clamp(zoomFactor*(e.deltaY>0?1.123:.89),.44,1.81);dirty=true}
 choose(5)
}
let chosen=5
function choose(i){
 chosen=i
 roster.forEach((u,k)=>$('p'+k).classList.toggle('active',i==k))
 let u=roster[i];$('brief').textContent=u.role+' · '+u.desc
 hud()
}
const haulIds=Object.keys(fleet)
let freightPreview
function showFreight(id='wood'){
 const index=haulIds.indexOf(id),spec=fleet[id]
 if(!spec)return
 if(!freightPreview){
  document.body.classList.add('displaying','hauling')
  $('museum').hidden=false;$('tryWeapon').hidden=true
  $('exit').textContent='返回家园　×'
  catalog.forEach(a=>a.obj.visible=false)
  resize()
 }else studio.remove(freightPreview.obj)
 if(!$('haulList').children.length){
  for(const code of haulIds){
   const item=fleet[code],btn=document.createElement('button')
   btn.innerHTML='<i></i><span>'+buildings[code==='heavy'?'tank':code].name+'<small>'+item.name+'</small></span>'
   btn.style.setProperty('--paint','#'+item.paint.toString(16).padStart(6,'0'))
   btn.onclick=()=>showFreight(code)
   $('haulList').append(btn)
  }
 }
 preview=catalog.length
 const car=carriage(id,vehicle,true),obj=car.obj
 studio.add(obj)
 obj.scale.setScalar(1.91)
 const bounds=new T.Box3().setFromObject(obj)
 freightPreview={obj,car,id,center:bounds.getCenter(new V()),size:bounds.getSize(new V())}
 turn=1.01;pitch=.389;zoomFactor=1.07
 for(const [i,b] of [...$('haulList').children].entries())b.setAttribute('aria-pressed',String(i===index))
 $('haulList').children[index].scrollIntoView({block:'nearest'})
 $('designation').textContent=spec.name
 $('serial').textContent='城市运输　 /　'+String(index+1).padStart(2,'0')+'　/　'+haulIds.length
 $('type').textContent=buildings[id==='heavy'?'tank':id].name+'　·　'+spec.load
 const pickup=spec.direction==='in'
 const sites=spec.sites.map(k=>buildings[k].name).join('、')||'北侧城门'
 $('detail').textContent=(pickup?'常用取货点　':'常用目的地　')+sites
 $('stats').textContent='按连通道路派车　·　无配套建筑时经城门转运'
 $('cargoView').hidden=!car.cargo.children.length
 $('cargoView').textContent='查看空车'
 $('cargoView').onclick=()=>{
  const loaded=!car.cargo.visible
  car.update(0,0,loaded)
  $('cargoView').textContent=loaded?'查看空车':'查看载货'
  dirty=true
 }
 dirty=true
}
function pageModel(step){
 if(freightPreview)showFreight(haulIds[(haulIds.indexOf(freightPreview.id)+step+haulIds.length)%haulIds.length])
 else show((preview+catalog.length+step)%catalog.length)
}

function show(i){
 if(preview<0){document.body.classList.add('displaying');$('museum').hidden=false;resize()}
 $('tryWeapon').hidden=i>=7
 preview=i;let a=catalog[i]
 catalog.forEach((u,k)=>{u.obj.visible=i===k;$('g'+k).classList.toggle('active',i===k)})
 turn=i==7?.44:[0,4,5].includes(i)?.54:.677;pitch=i==7?.29:[0,5].includes(i)?.226:i==1?.487:.318;zoomFactor=i==6||i==3?1.132:1
 $('designation').textContent=a.name;$('type').textContent=a.role;$('detail').textContent=a.desc
 $('stats').textContent=i<7?'耐久 '+a.hp+'　速度 '+a.speed+'　射程 '+a.range+'　造价 '+a.cost:''
 $('serial').textContent=(i<7?'UNIT':'BASE')+'   /   '+String(i<7?i+1:i-6).padStart(2,'0')
 if(location.hash==='#cards'){
  pitch=[.35,.635,.46,.39,.39,.35,.39,.39,.42,.38,.38,.37][i]
  turn=i===1?.71:i===7?.51:.63
  zoomFactor=[.98,.99,1.06,1,.99,.98,1,.98,.985,1.01,1.03,.98][i]
 }
 dirty=true
}
function leave(){
 if(freightPreview){
  studio.remove(freightPreview.obj);freightPreview=null
  document.body.classList.remove('hauling')
  $('exit').textContent='返回战场　×'
 }
 preview=-1;document.body.classList.remove('displaying');$('museum').hidden=true;resize()
}
function drawStudio(dt){
 let a=freightPreview||catalog[preview]
 if(autoTurn)turn+=dt*.36
 for(let blade of a.rotors||[])blade.rotation.y+=dt*blade.userData.dir*2
 let thumb=location.hash==='#cards'
 let w=thumb?W:W-($(freightPreview?'haulList':'choices').offsetWidth+36),h=thumb?H:H-185
 let dim=a.size,span=Math.hypot(dim.x,dim.z),f=Math.max(span*(thumb?1.04:1.195)/w,(dim.y*.88+span*(thumb?.435:preview==1?.49:.38))/h)*zoomFactor
 viewer.position.set(Math.cos(pitch)*Math.sin(turn),Math.sin(pitch),Math.cos(pitch)*Math.cos(turn)).multiplyScalar(110).add(a.center);viewer.lookAt(a.center)
 let dx=thumb?0:(w-W)*.5,dy=thumb?0:13
 Object.assign(viewer,{left:(-W/2+dx)*f,right:(W/2+dx)*f,top:(H/2+dy)*f,bottom:(-H/2+dy)*f})
 viewer.updateProjectionMatrix()
 let contact=studio.userData.contact
 let dais=studio.userData.dais
 dais.visible=!thumb&&pitch>0
 dais.position.set(a.center.x,a.center.y-dim.y/2-.036,a.center.z)
 dais.scale.setScalar(span*.525)
 contact.material.color.set(0x271e1b);contact.scale.set(dim.x/6.5,dim.z/10,1)
 contact.position.set(a.center.x,a.center.y-dim.y/2-.018,a.center.z)
 contact.visible=preview!=1&&preview!=2&&pitch>0
 gpu.render(studio,viewer);ctx.clearRect(0,0,W,H);dirty=false
}



onresize=resize
init().catch(e=>{$('load').textContent='载入失败，请使用开启硬件加速的新版 Edge 或 Chrome。'+e.message;console.error(e)})
