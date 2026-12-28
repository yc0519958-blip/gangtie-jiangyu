import * as T from 'three'

// Mapped surfaces share a single batch with the architectural details.
export const masonry=1,slates=2,setts=3,flags=4,boards=5,plaster=6
export function surfacing(shader){
 shader.vertexShader='attribute vec3 facingUV;varying vec3 facade;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfacade=facingUV;')
 shader.fragmentShader=`varying vec3 facade;
 float grain2(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
  q+=dot(q,q.yzx+19.19);
  return fract((q.x+q.y)*q.z);
 }
 `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float tag=facade.z;
 if(tag>.5){
  vec2 p=facade.xy;
  float dust=grain2(floor(p*9.));
  if(tag<5.5){
   bool roof=tag>1.5&&tag<2.5;
   bool street=tag>2.5&&tag<3.5;
   vec2 scaleUV=tag<1.5?vec2(.43,.19):roof?vec2(.31,.231):street?vec2(.37,.252):tag<4.5?vec2(.81,.57):vec2(2.14,.23);
   vec2 grid=p/scaleUV;
   float lod=1.-smoothstep(.3,1.6,length(fwidth(grid)));
   grid.x+=mod(floor(grid.y),2.)*.5;
   float v=grain2(floor(grid));
   vec2 cell=fract(grid);
   vec2 edge=min(cell,1.-cell);
   float sep=min(edge.x,edge.y);
   float line=1.-smoothstep(.014,.062,sep);
   float shine=1.-smoothstep(.026,.12,cell.y);
   float shade=1.-smoothstep(.005,roof?.29:.125,1.-cell.y);
   float variance=street?.51:.33;
   if(street){
    vec2 verge=abs(localP.xz);
    float ruts=abs(min(verge.x,verge.y)-1.23);
    float tire=(1.-smoothstep(.035,.54,ruts))*.129;
    float sand=.043*sin(dot(localP.xz,vec2(.79,1.37))+.74*grain2(floor(p*2.)));
    diffuseColor.rgb*=vec3(1.13,1.028,.929)*(.95+sand-tire);
   }
   diffuseColor.rgb*=1.+lod*(variance*(v-.5)+.32*shine-.33*shade-.39*line);
   if(tag<1.5)diffuseColor.rgb+=vec3(.088,.063,.041)*line*lod;
  }
  if(tag>4.5&&tag<5.5){
   float grain=p.y*48.+sin(p.x*4.+p.y*6.)*.8+sin(p.x*1.7);
   float fiber=sin(grain)*.082+sin(grain*2.8)*.052;
   diffuseColor.rgb*=1.+fiber*(1.-smoothstep(.5,3.,fwidth(grain)));
  }
  if(tag>2.5&&tag<4.5){
   float wear=grain2(floor(p*45.))-.5;
   diffuseColor.rgb*=1.+wear*.29*(1.-smoothstep(.01,.065,length(fwidth(p))));
  }
  diffuseColor.rgb*=.89+.19*dust;
  diffuseColor.rgb*=.81+.19*smoothstep(.28,2.,localP.y)+.06*sin(p.x*4.+sin(p.y*2.));
 }
 `)
}
const cream=0xe6ce9f,white=0xffedc9,ink=0x243435,iron=0x344346,stone=0xa59378,wood=0x5e3723,brass=0xc18d45,deep=0x273c4d,green=0x216055,light=0xffc253
const clay=0xad4223,red=0x984832,blue=0x455367,copper=0x477b72
const cube=new T.BoxGeometry(),drum=new T.CylinderGeometry(.5,.5,1,16),fruit=new T.IcosahedronGeometry(.5,0)
const needle=new T.CylinderGeometry(.22,.5,1,8),pyramid=new T.CylinderGeometry(.06,.7,1,4,1,false,Math.PI/4)
const angle=Math.PI/2
const shape=new T.Shape().moveTo(-.5,0).lineTo(.5,0).lineTo(0,1).closePath()
const wedge=new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false}).translate(0,0,-.5)

export function streetKit(part,tree,rand,plumes){
 const slab=(x,y,z,w,h,d,c,s=0,rx=0,ry=0,rz=0)=>part(x,y,z,w,h,d,c,cube,rz,rx,ry,s)
 const barrel=(x,y,z,w,h,c)=>part(x,y,z,w,h,w,c,drum)
 function flue(x,y,z,w=.89){
  slab(x,y+1.36,z,w,3.15,w,red,masonry)
  slab(x,y+2.75,z,w+.25,.28,w+.25,cream)
  for(const s of [-1,1]){
   barrel(x+s*w*.24,y+3.18,z,.33,.7,red)
   barrel(x+s*w*.24,y+3.52,z,.43,.13,wood)
  }
  plumes.push([x,y+3.6,z])
 }
 function roof(x,y,z,w,d,rise,color,end=cream){
  const slope=Math.atan2(rise,d/2),len=Math.hypot(rise,d/2)
  part(x,y-.07,z,d,rise,w-.52,end,wedge,0,0,angle)
  for(const s of [-1,1]){
   slab(x,y+rise/2,z+s*d/4,w,.26,len+.34,color,slates,s*slope)
   slab(x,y-.04,z+s*(d/2+.13),w+.12,.23,.21,iron)
   for(const v of [-1,1])slab(x+v*w*.494,y+rise/2+.05,z+s*d/4,.19,.32,len+.27,stone,0,s*slope)
  }
  slab(x,y+rise+.15,z,w+.24,.24,.34,color===clay?red:iron)
 }
 function dormer(x,y,z,c){
  slab(x,y+.65,z,1.8,1.54,1.84,c)
  slab(x,y+.73,z+.96,1.34,1.46,.24,cream)
  slab(x,y+.73,z+1.1,1.09,1.19,.1,deep)
  slab(x,y+.73,z+1.18,.09,1.21,.08,white)
  part(x,y+1.4,z,1.78,.77,1.84,cream,wedge)
  for(const s of [-1,1])slab(x+s*.5,y+1.77,z,1.39,.17,2.46,blue,0,0,0,-s*.68)
 }
 function lantern(x,z){
  barrel(x,.61,z,.39,.78,ink);barrel(x,1.95,z,.135,3.5,ink)
  for(let y of [1.02,3.1,3.4])barrel(x,y,z,.26,.12,brass)
  for(const y of [3.42,4.29]){
   slab(x,y,z,.718,.095,.718,ink)
   slab(x,y+.062,z,.622,.048,.622,brass)
  }
  for(let s of [-1,1]){
   slab(x+s*.268,3.87,z,.034,.04,.534,ink)
   slab(x,3.87,z+s*.268,.534,.04,.034,ink)
   slab(x+s*.155,3.19,z,.074,.51,.07,ink,0,0,0,-s*.65)
  }
  slab(x,3.86,z,.52,.81,.52,light)
  for(let i of [-1,1])for(let j of [-1,1])slab(x+i*.25,3.86,z+j*.25,.066,.88,.066,ink)
  part(x,4.44,z,.9,.48,.9,ink,pyramid);barrel(x,4.76,z,.14,.25,brass)
 }
 function bench(x,z,rot){
  const bar=(y,u,w,h,d,c)=>slab(x+u*Math.sin(rot),y,z+u*Math.cos(rot),w,h,d,c,0,0,rot)
  for(let j=-1;j<=1;j++)bar(.81,.17*j,2.43,.102,.153,0x945634)
  for(let j=0;j<3;j++)bar(1.04+j*.18,-.29,2.44,.15,.074,0x834429)
  for(let s of [-1,1]){
   slab(x+s*.88*Math.cos(rot),.54,z-s*.88*Math.sin(rot),.11,.53,.56,ink,0,0,rot)
   slab(x+s*.88*Math.cos(rot)-.29*Math.sin(rot),1.06,z-s*.88*Math.sin(rot)-.29*Math.cos(rot),.1,.85,.099,ink)
  }
 }
 function street(mask){
  // The high bits mark factory entrances. Keep street furniture out of
  // the entire turning apron, including corners shared by two road tiles.
  const drives=mask>>4
  mask&=15
  slab(0,.134,0,16,.27,16,0xc2b399,flags)
  slab(0,.166,0,7.4,.239,7.4,0x81766b,setts)
  for(let j=0;j<4;j++){
   const x=[0,1,0,-1][j],z=[-1,0,1,0][j]
   if(mask&(1<<j)){
    slab(x*5.85,.166,z*5.85,x?4.3:7.4,.239,x?7.4:4.3,0x81766b,setts)
    for(const v of [-1,1]){
     slab(x*5.85+v*z*3.76,.256,z*5.85+v*x*3.76,x?4.3:.27,.17,x?.27:4.3,stone,flags)
     slab(x*5.85+v*z*3.46,.287,z*5.85+v*x*3.46,x?4.3:.21,.016,x?.21:4.3,0x453d38)
    }
   }else if(drives&(1<<j)){
    slab(x*5.87,.29,z*5.87,x?4.26:15.98,.058,x?15.98:4.26,0x696664,flags)
    for(let i=-6;i<=6;i++)slab(x*4.22+z*i*1.17,.34,z*4.22+x*i*1.17,x?.48:.52,.027,x?.52:.48,i%2?0xb48944:0x454139,0,0,.36)
   }else{
    if(j===0||j===3)bench(x*6.92+z*2.86,z*6.92+x*2.86,j===0?0:angle)
    else{
     slab(x*7,.46,z*7,x?.92:4,.34,x?4:.92,cream)
     slab(x*7,.642,z*7,x?1.02:4.14,.132,x?4.14:1.02,stone)
     for(let k=-4;k<=4;k++){
      const u=x*7+z*k*.42,v=z*7+x*k*.42,h=.87+rand()*.17
      part(u,h,v,.727,.67,.727,k%3?0x517337:0x39522c,fruit)
      for(let i=0;i<5;i++){
       const a=i*2.4+k
       const dx=Math.sin(a)*.236,dz=Math.cos(a)*.236
       part(u+dx,h+.148,v+dz,.373,.309,.331,i%2?0x739644:0x436421,fruit,a)
       part(u+dx,h+.289,v+dz,.192,.169,.201,[0xdf4c30,0xffbb43,0xffefc1][(k+6)%3],fruit,a)
      }
     }
    }
   }
  }
  if(drives)return
  lantern(6.48,6.47)
  if(mask===10||mask===5){
   const at=-6.66
   slab(at,.299,at,2.35,.082,2.35,0x554533)
   for(const s of [-1,1]){
    slab(at+1.146*s,.373,at,.174,.195,2.46,stone)
    slab(at,.373,at+1.146*s,2.151,.195,.174,stone)
    for(let j=-4;j<=4;j++){
     const len=Math.abs(j)>1?1.04:.644
     slab(at+j*.234,.354,at+s*(1.065-len/2),.092,.046,len,iron)
     const a=j*1.294
     part(at+s*.908,.491,at+j*.207,.412,.353,.414,j%3?0x688239:0x3a5b30,fruit,a)
     part(at+s*.914,.659,at+j*.207,.164,.146,.163,j%3?0xffdf88:0xd54838,fruit,a)
    }
   }
   tree(-6.7,-6.7,4.15+rand()*.73)
  }else lantern(-6.66,-6.68)
 }
 function arch(x,y,z,w,h,c){
  const radius=w/2
  slab(x,y+(h-radius)/2,z,w,h-radius,.21,c)
  part(x,y+h-radius,z,w,.2,w,c,drum,0,angle)
 }
 function windowBay(x,y,z,side,shutter,palace){
  const f=(dy,v,w,h,d,color,ox=0)=>slab(x+ox,y+dy,z+side*v,w,h,d,color)
  const c=rand()<.22?0xf8ad52:0x293a42
  f(0,.04,1.84,2.44,.18,wood);f(0,.15,1.66,2.28,.14,white);f(0,.25,1.43,2.1,.13,c)
  f(0,.34,.093,2.2,.085,cream);f(.32,.34,1.53,.12,.088,white)
  f(-.47,.34,1.53,.055,.086,cream)
  f(-1.19,.25,2.12,.18,.6,stone)
  if(shutter)for(const s of [-1,1]){
   f(.01,.18,.45,2.25,.15,shutter,s*1.074)
   for(let j=-2;j<=2;j++)f(j*.41,.28,.46,.078,.078,iron,s*1.07)
  }
  if(palace){
   f(1.28,.22,2.25,.24,.48,cream)
   f(1.46,.25,2.47,.1,.62,white)
  }else if(rand()<.52){
   f(-1.04,.49,1.65,.32,.42,wood)
   for(let i=-3;i<=3;i++)part(x+i*.23,y-.81+rand()*.13,z+side*.5,.36,.32,.33,[0xc83428,0xf7b836,0x375424,0x57742a][(i+3)%4],fruit)
  }
 }
 function balcony(x,y,z,w){
  slab(x,y,z+.57,w,.24,1.39,stone)
  for(let i=-w/2;i<=w/2;i+=.26)slab(x+i,y+.56,z+1.21,.058,1.02,.06,ink)
  for(let j of [.26,.88,1.12])slab(x,y+j,z+1.21,w+.1,.089,.1,iron)
  for(let i of [-1,1])slab(x+i*w*.49,y+.63,z+.61,.12,1.11,1.28,iron)
 }
 function stall(x,z,w,color,id){
  for(let j=0;j<11;j++){
   const u=x+w*((j+.5)/11-.5),c=j%2?white:color
   slab(u,3.31,z,w/11+.01,.117,2.76,c,0,.24)
   slab(u,2.79,z+1.32,w/11+.01,.48,.123,c)
   part(u,2.55,z+1.32,w/11,.12,.33,c,drum,0,angle)
  }
  for(let s of [-1,1])slab(x+s*(w/2-.13),1.56,z+1.22,.088,2.88,.088,wood)
  slab(x,.78,z+.48,w,1.03,1.3,0x85502d,boards)
  for(let y of [.42,1.22])slab(x,y,z+1.14,w+.09,.106,.104,cream)
  for(let i=0;i<4;i++){
   const u=x+w*((i+.5)/4-.5)
   slab(u,1.32,z+.46,w/4-.14,.19,1.16,wood)
   if(id==='tailor'||id==='loom'){
    for(let j=0;j<3;j++)part(u,1.57+j*.32,z+.47,.43,.91,.43,[0xa53c35,0xffebc1,0x478785,0x466287][(j+i)%4],drum,0,angle)
   }else if(id==='bakery'){
    for(let j=0;j<3;j++)part(u,1.54,z+.18+j*.32,.76,.32,.29,j%2?0xb17727:0xe9a949,fruit)
   }else for(let j=0;j<11;j++)part(u+(rand()-.5)*w*.195,1.48+rand()*.21,z+rand()*.86,.302,.34,.33,[0xe55923,0xa8b53f,0xf4bf50,0xa11e21][i],fruit)
  }
 }
 function clock(x,z,y){
  slab(x,y+2,z,4.32,6.7,4.32,0xd4b68c,plaster)
  for(let h of [.6,4.42,5.29])slab(x,y+h,z,4.92,.33,4.92,h===4.42?cream:iron)
  for(let s of [1,-1]){
   part(x,y+2.6,z+s*2.21,3.13,.25,3.13,brass,drum,0,angle)
   part(x,y+2.6,z+s*2.36,2.76,.22,2.76,ink,drum,0,angle)
   for(let i=0;i<12;i++){
    const t=i*Math.PI/6
    slab(x+1.16*Math.sin(t),y+2.6+1.16*Math.cos(t),z+s*2.51,.11,.24,.11,cream,0,0,0,-t)
   }
   slab(x+.4,y+2.84,z+s*2.56,1.05,.13,.12,white,0,0,0,.53)
   slab(x-.26,y+2.98,z+s*2.56,.13,.89,.12,white,0,0,0,.56)
  }
  part(x,y+7.55,z,6.14,4.54,6.14,copper,pyramid);barrel(x,y+10.34,z,.23,3,brass)
  part(x,y+10,z,.85,.82,.85,brass,fruit)
  slab(x+1.1,y+11.06,z,2.2,1.14,.09,red)
 }
 function building(id,v){
  const level=Math.floor(v/4),style=id==='tailor'?1:id==='bakery'?0:id==='loom'?3:v%4
  const hall=id==='hall',flat=id==='flat',market=id==='market',shop=['bakery','tailor','loom'].includes(id),large=hall||flat
  const half=hall?16:8,w=hall?26:market?13.35:flat?13.68:10.62+style*.49
  const floors=(flat?4:hall?3:market||shop?2:style===0?1:2)+level
  const height=floors*3.58+.72,z=market?-2.74:-1.22,d=market?7.1:9.14,front=z+d/2
  const c=hall?0xc7ae89:market?0xb45834:[0xe9c594,0xcc995e,0xa34d33,0xc7b79c][style]
  const tint=hall?copper:market?green:[clay,blue,clay,deep][style],shade=style===1?0x673024:green
  slab(0,.129,0,half*2-.04,.26,15.97,0xb0a087,flags)
  slab(0,height*.5,z,w,height,d,c,market||style===2?masonry:plaster)
  for(let j=0;j<=floors;j++)slab(0,.53+j*3.58,z,w+.37,j?.24:.62,d+.39,j?cream:stone,flags)
  const bays=hall?9:flat||market?5:3
  for(let s of [-1,1]){
   const face=z+s*d/2
   for(let sign of [-1,1]){
    const x=sign*(w/2-.23)
    slab(x,height*.5,face,.49,height,.35,style===0?wood:cream)
    for(let j=.85;j<height;j+=.64)slab(x,j,face,.81,.31,.42,style===0?wood:stone)
    slab(x+sign*.5,height*.5,face-s*.13,.141,height,.18,iron)
   }
   for(let f=0;f<floors;f++){
    const y=2.31+f*3.58
    for(let i=0;i<bays;i++){
     const x=(i-(bays-1)*.5)*(w-1)/bays
     if(!f&&s===1&&(Math.abs(x)<.1||market||shop))continue
     windowBay(x,y,face,s,large||market?0:shade,large)
    }
    for(let i=-1;i<=1;i++){
     slab(s*w/2,y,z+i*2.46,.18,2.27,1.67,cream)
     slab(s*(w/2+.101),y,z+i*2.46,.15,1.96,1.39,deep)
     slab(s*(w/2+.2),y,z+i*2.46,.11,2.07,.11,white)
     slab(s*(w/2+.2),y+.32,z+i*2.46,.12,.11,1.42,white)
    }
    if(f&&s===1&&(large||f===1&&style===2))balcony(0,y-1.37,front,large?8.05:3.06)
   }
  }
  for(let j=0;j<3;j++)slab(0,height+j*.17,z,w+.62+j*.22,.19,d+.53+j*.26,j===1?stone:cream)
  roof(0,height+.57,z,w+1.44,d+1.3,large?4.61:3.76,tint,c)
  if(!market)for(let j of [-1,1]){
   dormer(j*w*.278,height+1.66,z+2.39,tint)
   flue(j*(w/2-1.14),height+3.59,z-.87)
  }
  if(id==='loom'){
   for(const s of [-1,1]){
    barrel(s*4.6,height+3.5,z-2,1.23,7.45,red)
    for(let j of [5.2,6.4,7.2])barrel(s*4.6,height+j,z-2,1.38,.29,stone)
   }
  }
  if(market)clock(0,z+.79,height+2.21)
  if(hall){
   barrel(0,height+3.7,z,6.82,3.91,stone)
   barrel(0,height+5.52,z,7.24,.44,cream)
   part(0,height+5.73,z,7.42,7.6,7.42,copper,new T.SphereGeometry(.5,24,12))
   for(let i=0;i<16;i++){
    const a=i*Math.PI/8
    barrel(3.36*Math.cos(a),height+4.18,z+3.36*Math.sin(a),.4,2.48,cream)
    for(let j=0;j<8;j++){
     const b=(j+.5)*Math.PI/16
     part(Math.cos(b)*3.74*Math.sin(a),height+5.73+Math.sin(b)*3.83,z+Math.cos(b)*3.74*Math.cos(a),.102,.827,.13,0x345c58,cube,0,-b,a)
    }
   }
   barrel(0,height+9.79,z,1.52,1.86,cream);barrel(0,height+11.16,z,.18,2.42,brass)
   part(0,height+10.93,z,2.14,1.42,2.14,green,needle)
  }
  for(let j=0;j<3;j++)slab(0,.31+j*.16,front+1-j*.3,3.5-j*.4,.18,1.61-j*.32,stone)
  arch(0,.61,front+.15,2.56,3.42,cream);arch(0,.6,front+.33,2.09,3.12,shade)
  for(let s of [-1,1]){
   slab(s*.485,1.91,front+.47,.84,2.49,.11,wood,boards)
   slab(s*.485,2.34,front+.56,.61,1.14,.1,deep)
   slab(s*.161,1.51,front+.59,.1,.44,.12,brass)
  }
  if(market||shop){
   for(let s of [-1,1]){
    arch(s*w*.283,.42,front+.13,3.74,3.44,cream)
    arch(s*w*.283,.39,front+.29,3.38,3.26,ink)
    stall(s*w*.28,front+1.78,w*.382,market?s===1?green:0xb22d20:id==='bakery'?0xb5632d:id==='tailor'?0x753459:0x3b6083,id)
   }
   if(market)for(let s of [-1,1]){
    barrel(6.68*s,.86,6,.92,1.17,wood)
    for(let y of [.43,1.24])barrel(6.68*s,y,6,.96,.14,brass)
   }
  }else if(hall){
   for(let i=-2;i<=2;i++)if(i){
    barrel(i*2.36,3.83,front+1.95,.76,7.34,cream)
    for(let y of [.55,7.43])barrel(i*2.36,y,front+1.95,1.1,.49,stone)
   }
   slab(0,7.8,front+1.32,12,.6,3.73,white)
   part(0,8.08,front+1.32,11.6,2.01,3.59,cream,wedge)
  }else{
   for(const s of [-1,1]){
    slab(s*4.62,.47,6,5.31,.5,2.01,stone)
    for(let i=0;i<15;i++){
     const x=s*(2.14+rand()*4.79)
     part(x,.95,5.52+rand(),1.04,.77,.98,i%2?0x446431:0x6b7b34,fruit)
     part(x,1.35,6.19,.35,.28,.36,i%3?0xce352a:0xfbca4c,fruit)
    }
    for(let j=0;j<15;j++)slab(s*(2.15+j*.358),.93,7.21,.055,1.29,.063,ink)
    slab(s*4.61,1.49,7.21,5.21,.071,.071,ink)
   }
  }
  if(!large&&!market)tree(-6.74,-4.86,5.78)
  if(shop||market||hall)lantern(-half+1.62,6.93)
 }
 return {building,street,roof,arch,bench,lantern,barrel}
}
