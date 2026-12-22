import * as T from 'three'
import {masonry,flags,boards,setts} from './oldtown.mjs'

export const worksIds=new Set(['coal','plate','track','turret','school','college','frame','engine','dial','tank','camp','army','repair','air','gun','mill','power','depot','food','mine','wood','quarry'])
const cube=new T.BoxGeometry(),drum=new T.CylinderGeometry(.5,.5,1,18),rod=new T.CylinderGeometry(.5,.5,1,8)
const ore=new T.DodecahedronGeometry(.5,0),finial=new T.ConeGeometry(.5,1,12),ball=new T.IcosahedronGeometry(.5,1)
const spire=new T.CylinderGeometry(.12,.707,1,4,1,false,Math.PI/4)
const stackForm=new T.CylinderGeometry(.355,.5,1,18)
const vault=new T.ExtrudeGeometry(new T.Shape().moveTo(-.5,0).lineTo(.5,0).absarc(0,0,.5,0,Math.PI,false).lineTo(-.5,0),{depth:1,bevelEnabled:false,curveSegments:10}).translate(0,0,-.5)
const stone=0xc6af8a,ivory=0xead3a1,brick=0x90422a,rust=0x733c2d,slate=0x435866,copper=0x48766e,iron=0x303434,black=0x1b1e20,gold=0xc68a3c,red=0x9e291c,wood=0x7f5331,light=0xffad37
const metal=7,glass=8,lit=9,roofing=10,bulb=11,half=Math.PI/2

export function district(id,lv,part,kit,tree,plumes,r){
 const xMax=id==='air'?24:['tank','mill','power','college'].includes(id)?16:8,zMax=id==='air'?16:8
 const box=(x,y,z,w,h,d,c,tag=0,rx=0,ry=0,rz=0)=>part(x,y,z,w,h,d,c,cube,rz,rx,ry,tag)
 const pipe=(x,y,z,w,h,c,geo=drum)=>part(x,y,z,w,h,w,c,geo,0,0,0,metal)
 const wheel=(x,y,z,w,d,c,g=drum)=>part(x,y,z,w,d,w,c,g,0,half,0,metal)
 function beam(x,y,z,u,v,w,width,color,depth=width){
  const l=Math.hypot(u-x,v-y,w-z)
  box((x+u)/2,(y+v)/2,(z+w)/2,width,l,depth,color,metal,Math.atan2(Math.hypot(u-x,w-z),v-y),Math.atan2(u-x,w-z))
 }
 function rails(x,y,z,w,side=false){
  const h=.89,n=Math.ceil(w/1.55)
  for(let i=0;i<=n;i++){
   const a=i*w/n-w/2
   box(x+(side?0:a),y+h/2,z+(side?a:0),.079,h,.079,iron)
  }
  for(const j of [.42,h])box(x,y+j,z,side?.08:w,.084,side?w:.08,j===h?gold:iron,metal)
 }
 function crate(x,z,y=.35,w=1.48,c=wood){
  const h=.84*w
  box(x,y+h/2,z,w,h,w,c,boards)
  for(let s of [-1,1]){
   box(x+s*w*.34,y+h/2,z,.082,h+.045,w+.061,iron)
   for(let k of [-1,1]){
    box(x,y+h*.5+s*h*.4,z+k*.51*w,w+.024,.112,.085,stone)
    box(x,y+.5*h,z+k*.52*w,.094,h*.93,.061,0xa67544,0,0,0,s)
   }
  }
 }
 function barrel(x,z,c=red,y=.35){
  pipe(x,y+.565,z,.88,1.14,c)
  for(let i of [.081,.53,1.09])pipe(x,y+i,z,.91,.064,black)
  pipe(x+.2,y+1.14,z,.125,.05,stone)
 }
 function lamp(x,y,z){
  box(x,y+.24,z,.48,.15,.43,black,metal)
  box(x,y,z,.34,.33,.31,light,bulb)
 }
 function badge(x,y,z,s,radius=1.1){
  wheel(x,y,z,radius*2,.28,iron)
  wheel(x,y,z+s*.16,radius*1.84,.1,gold)
  wheel(x,y,z+s*.24,radius*1.55,.12,red)
  for(let i of [-1,1])for(let j of [-1,1])box(x+j*radius*.213,y+i*.161*radius,z+s*.325,radius*.554,.15*radius,.075,ivory,0,0,0,-j*.49)
 }
 function tower(x,z,h,w=2.28){
  pipe(x,h*.46,z,w,h*.92,brick,stackForm)
  box(x,2.21,z,w*1.29,4.42,w*1.29,rust,masonry)
  box(x,4.43,z,w*1.39,.35,w*1.39,stone)
  for(let j=0;j<7;j++)pipe(x,4.76+(h*.89-4.76)*j/6,z,w*(.99-j*.042)+.12,.143,iron)
  for(let [a,b,d,c] of [[.91,.036,.88,stone],[.938,.061,.81,rust],[.976,.019,.93,black],[.993,.018,.86,brick],[1,.012,.69,black]])pipe(x,h*a,z,d*w,h*b,c)
  for(const s of [-1,1])beam(x+s*.25,4.52,z-w*.52,x+s*.25,h-.8,z-w*.43,.082,black)
  for(let y=4.9;y<h-.72;y+=.48)box(x,y,z-w*(.52-.09*(y-4.52)/(h-5.32)),.56,.065,.089,iron)
  plumes.push([x,h+.1,z])
 }
 function roof(x,z,w,d,y,rise,c=slate,skylight=false){
  const theta=Math.atan2(2*rise,d),len=Math.hypot(rise,d/2)
  for(const s of [-1,1]){
   const at=(u,v,dy,l,h,b,color,tag=metal)=>box(x+u,y+rise-v*Math.sin(theta)+dy*Math.cos(theta),z+s*(v*Math.cos(theta)+dy*Math.sin(theta)),l,h,b,color,tag,s*theta)
   at(0,len/2,0,w,.24,len+.22,c,roofing)
   for(let j of [-1,1])at(j*(w/2-.128),len/2,.082,.23,.32,len+.32,iron)
   at(0,len,.06,w+.12,.31,.29,black)
   if(skylight){
    const n=Math.max(1,Math.floor(w/4.3))
    for(let j=0;j<n;j++){
     const u=w*((j+.5)/n-.5),span=w/n-.57
     at(u,len*.464,.157,span,.22,len*.57,black)
     at(u,len*.464,.286,span-.27,.072,len*.51,j%2?0x5c8182:0x689397,glass)
     for(let i=-1;i<=1;i++)at(u+span*.22*i,len*.464,.35,.08,.094,len*.543,iron)
     at(u,len*.464,.361,span-.1,.089,.093,stone)
    }
   }
   for(let j of [-1,1]){
    const u=x+j*(w*.5-.19)
    for(let i=0;i<5;i++){
     const a=rise*(1-i/5)
     box(u,y+a/2-.035,z+s*d*.05*(1+2*i),.13,a,.101*d,rust,masonry)
    }
   }
  }
  box(x,y+rise+.12,z,w+.14,.27,.44,iron,metal)
 }
 function window(x,y,z,s,w,h,on=false){
  const q=(dy,v,b,t,d,c,m=0,ox=0)=>box(x+ox,y+dy,z+s*v,b,t,d,c,m)
  q(0,.04,w+.24,h+.32,.206,stone)
  q(0,.18,w+.045,h+.09,.181,black)
  q(0,.28,w-.15,h-.13,.082,on?0xd48736:0x44606b,on?lit:glass)
  q(-h*.5-.11,.231,w+.52,.21,.63,stone)
  q(h*.5+.13,.14,w+.34,.14,.49,rust)
  for(let k=-1;k<=1;k++)q(0,.35,.067,h,.081,iron,0,k*w*.242)
  for(let k of [-1,1])q(k*h*.202,.36,w,.066,.081,iron)
 }
 function hall(x,z,w,d,h,bays,wall=brick,levels=1,doors=false){
  box(x,h*.5,z,w,h,d,wall,masonry)
  box(x,.81,z,w+.36,1.12,d+.31,0x605950,flags)
  for(let j=0;j<=levels;j++)box(x,1.29+j*(h-1.49)/levels,z,w+.34,.18,d+.34,stone)
  for(let s of [-1,1]){
   const edge=z+s*d/2
   const down=x+s*(w/2-.09)
   pipe(down,h/2,edge+.397*s,.154,h,0x75654b,rod)
   for(const y of [.67,h*.54,h-.49])pipe(down,y,edge+.397*s,.226,.157,black,rod)
   box(x,h+.12,edge+s*.29,w+.26,.176,.19,0x7b623f,metal)
   for(let j=0;j<=bays;j++){
    const u=x+w*(j/bays-.5)
    box(u,h*.5,edge,.443,h,.48,rust,masonry)
    for(const y of [1.46,h-.51])box(u,y,edge,.63,.31,.64,stone)
    if(j===bays)break
    if(doors&&j===Math.floor(bays/2))continue
    for(let k=0;k<levels;k++){
     const span=(h-1.54)/levels
     window(u+w/(2*bays),1.39+(k+.5)*span,edge,s,Math.min(2.42,w/bays-.98),Math.min(span*.73,3.83),r()<.36)
    }
   }
   for(let j of [-1,1]){
    const u=x+s*w/2,v=z+j*d*.235
    box(u,h*.53,v,.245,h*.5,2.22,stone)
    box(u+s*.163,h*.53,v,.157,h*.46,1.87,0x3f5661,glass)
    for(let k of [-1,0,1])box(u+s*.27,h*(.53+k*.114),v,.075,.102,1.95,iron)
    box(u+s*.28,h*.53,v,.072,h*.48,.116,iron)
   }
  }
  box(x,h,z,w+.65,.39,d+.61,iron,metal)
 }
 function doorway(x,z,s,w,h,open=false,tunnel=false){
  const edge=(v)=>z+s*v
  if(!tunnel)box(x,h/2+.24,edge(.2),w,h,.43,black,metal)
  else{
   const clear=Math.min(h-.29,4.1)
   for(let y=h;y>clear;y-=.24)box(x,y,edge(.19),w,.221,.24,0x56605c,metal)
   box(x,clear,edge(.26),w,.18,.29,iron,metal)
   for(let j=-3;j<=3;j++)box(x+j*w*.106,clear,edge(.412),.22,.154,.033,gold,metal,0,0,.34)
  }
  for(const j of [-1,1]){
   box(x+j*w*.5,h*.5+.26,edge(.42),.39,h+.42,.46,stone)
   lamp(x+j*(w*.5+.48),h-.35,edge(.55))
   const a=open?.147:.481
   box(x+j*w*(.5-a/2),h*.5+.24,edge(.51),a*w,h-.14,.24,open?0x723b27:0x524c3c,boards)
   for(let y of [.78,h-.47])box(x+j*w*(.5-a/2),y,edge(.65),w*a,.158,.12,black)
   if(!open)beam(x+j*.16,.84,edge(.67),x+j*w*.44,h-.49,edge(.67),.122,iron)
  }
  box(x,h+.34,edge(.55),w+.81,.39,.75,iron)
  box(x,h-.041,edge(.67),w*.816,.121,.126,light,bulb)
  for(let j of [-1,1])box(x+j*w*.36,.389,edge(1.25),.168,.127,2.4,iron,metal)
 }
 function crates(x,z,n){
  for(let j=0;j<n;j++)crate(x+(j%2)*1.5,z,.35+Math.floor(j/2)*1.212,1.39,j===1?0x947540:wood)
 }
 function vessel(x,z,h,d,c){
  pipe(x,h*.5+.19,z,d,h,c)
  part(x,h+.18,z,d,1.42,d,c,ball,0,0,0,metal)
  for(let i=0;i<4;i++)pipe(x,.56+(h-.56)*i/3,z,d+.14,.17,iron)
  pipe(x,h+.919,z,.91,.26,gold)
  for(let k=0;k<7;k++)box(x,.65+k*.55,z-d*.54,.62,.084,.144,stone)
 }
 function railsDeck(x,z,w,d,y){
  box(x,y,z,w,.21,d,iron,metal)
  for(let s of [-1,1]){
   rails(x,y,z+s*d/2,w);rails(x+s*w/2,y,z,d,true)
  }
 }
 function archHall(x,z,w,d,h,doorWidth){
  const spring=h-.76,rad=w/2,up=w*.296
  const beamY=spring-1.48
  for(const j of [-1,1]){
   box(x+j*(w+doorWidth)/4,spring*.5,z,(w-doorWidth)/2,spring,d,brick,masonry)
   box(x+j*doorWidth*.36,.388,z,.17,.12,d,iron,metal)
   for(const k of [-1,0,1]){
    const u=x+j*(doorWidth*.5-.14),v=z+k*d*.401
    box(u,beamY*.5,v,.3,beamY,.34,iron,metal)
    beam(u,beamY-1.53,v,u-1.58*j,beamY,v,.21,gold)
    box(u-.17*j,beamY-1.51,v,.17,1.06,.18,light,bulb)
   }
   box(x+j*doorWidth*.397,beamY-.18,z,.16,.27,d,gold,metal)
  }
  box(x,(spring+beamY)/2,z,doorWidth,spring-beamY,d,brick,masonry)
  part(x,spring,z,w,up*2,d,brick,vault,0,0,0,masonry)
  for(let j=0;j<16;j++){
   const a=Math.PI*(j+.5)/16,dx=rad*Math.sin(a),dy=up*Math.cos(a)
   const length=Math.hypot(dx,dy)*.197+.036
   box(x+rad*Math.cos(a),spring+up*Math.sin(a),z,length,.24,d+.74,j===6||j===9?0x596b6a:slate,roofing,0,0,-Math.atan2(dy,dx))
   for(let i=-2;i<=2;i++)box(x+rad*Math.cos(a),spring+up*Math.sin(a)+.125,z+i*(d+.49)/4,length,.21,.185,black,metal,0,0,-Math.atan2(dy,dx))
  }
  for(const s of [-1,1]){
   const edge=z+s*d*.5
   function edgeOffset(v){return edge+s*v}
   const radius=w*.39
   for(const j of [-1,1]){
    const gutter=x+j*(rad-.37)
    pipe(gutter,spring*.49,edgeOffset(.706),.186,spring*.98,0xac764f,rod)
    for(let k=1;k<5;k++)pipe(gutter,k*spring*.205,edgeOffset(.706),.25,.18,iron,rod)
    beam(gutter,spring-.17,edgeOffset(.706),x+j*(rad+.11),spring+.11,edgeOffset(.45),.204,iron)
    for(let y=1.24;y<spring-1.63;y+=.91)box(x+j*(doorWidth*.5-.135),y,edgeOffset(.679),.168,.107,.127,gold,metal)
   }
   for(let j=0;j<13;j++){
    const a=(j+.5)*Math.PI/13
    box(x+(rad-.41)*Math.cos(a),spring+(up-.41)*Math.sin(a),edgeOffset(.22),Math.hypot((rad-.41)*Math.sin(a),(up-.41)*Math.cos(a))*.23,.445,.62,j===6?ivory:stone,0,0,0,-Math.atan2(up*Math.cos(a),rad*Math.sin(a)))
   }
   part(x,spring,edgeOffset(.18),radius*2,up*1.41,.17,0x60858a,vault,0,0,0,glass)
   for(let j=-5;j<=5;j++){
    const a=j/6,rise=up*.708*Math.sqrt(1-a*a)
    box(x+a*radius,spring+rise/2-.155,edgeOffset(.31),.111,rise+.48,.16,iron)
   }
   box(x,spring-.32,edgeOffset(.26),w+.44,.41,.75,stone)
   doorway(x,edge,s,doorWidth,spring-1.58,true,true)
   for(const j of [-1,1]){
    const u=x+j*(w*.5-.32)
    box(u,spring/2,edgeOffset(.23),.831,spring,.82,brick,masonry)
    for(let v of [.95,spring-.52])box(u,v,edgeOffset(.29),1.05,.46,1.08,stone)
    window(x+j*(w*.5+doorWidth*.5)*.5,3.74,edge,s,Math.max(.86,(w-doorWidth)*.29),3.84,true)
   }
   badge(x,spring+.31,edgeOffset(.5),s,1.19)
   for(let j of [-1,1]){
    const u=x+w*s*.499
    box(u,3.92,z+j*d*.243,.24,4.79,d*.383,stone)
    box(u+s*.13,3.92,z+j*d*.243,.27,4.44,d*.356,0x4e696c,glass)
    for(let l=-2;l<=2;l++)box(u+s*.34,3.92,z+j*d*.243+l*d*.055,.13,4.47,.084,iron)
   }
  }
  box(x,spring+up+.58,z,w*.283,1.01,d*.67,0x668187,glass)
  box(x,spring+up+1.14,z,w*.32,.185,d*.71,iron)
  for(const j of [-1,1]){
   box(x+j*w*.057,spring+up+1.237,z,w*.101,.034,d*.621,0x789494,glass)
   for(let a=-2;a<=2;a++)box(x+j*w*.145,spring+up+.58,z+a*d*.096,.074,.091,d*.079,gold,metal)
  }
  for(let j=-3;j<=3;j++){
   box(x,spring+up+.592,z+d*j*.102,w*.29,.98,.096,iron)
   box(x,spring+up+1.28,z+d*j*.102,w*.315,.097,.12,0x68635a,metal)
  }
  for(let j of [-1,1])box(x+j*w*.12,spring+up+1.25,z,.081,.122,d*.71,copper,metal)
 }


 function crane(x,z,w,d,h){
  for(const k of [-1,1]){
   const a=x+k*w/2
   for(const j of [-1,1]){
    box(a,.72,z+j*d/2,.82,.97,.79,stone)
    box(a,h*.5,z+j*d/2,.326,h,.32,0xb26a2c,metal)
    beam(a,1.02,z+j*d/2,a,h*.85,z-j*d/2,.14,iron)
   }
   box(a,h,z,.67,.53,d+.94,black)
  }
  for(let s of [-1,1]){
   for(let q of [0,1.26])box(x,h+q,z+s*.78,w+1.32,.29,.31,gold,metal)
   for(let i=0;i<7;i++)beam(x-w/2+i*w/7,h,z+s*.78,x-w/2+(i+1)*w/7,h+1.26,z+s*.78,.133,iron)
  }
  box(x-.67,h-.28,z,1.57,.57,1.83,red)
  for(let j of [-1,1])pipe(x-.67+j*.24,h-1.72,z,.068,2.72,iron,rod)
  wheel(x-.67,h-3.13,z,.82,.57,gold)
  wheel(x-.67,h-3.13,z,.48,.61,black)
  box(x-.67,h-3.76,z,.145,.76,.156,black)
 }
 function vehicle(x,z,s=1){
  box(x,1.11,z,3.48,.93,4.28,0x49483e,metal)
  for(const j of [-1,1]){
   const u=x+j*1.57
   box(u,.98,z,.84,1.34,4.74,black)
   for(let k=0;k<11;k++)box(u,1.67,z-2.22+k*.44,.933,.19,.356,iron)
   for(let k of [-1,1])for(let i=0;i<5;i++)box(u,.46+i*.259,z+k*2.38,.92,.189,.155,0x484239)
   box(u,1.75,z,.911,.263,3.94,0x98402d,metal)
   lamp(u,1.6,z+s*2.12)
  }
  for(const j of [-1,1]){
   box(x+j*.78,1.22,z+s*2.19,.42,.153,.12,light,bulb)
   box(x+j*1.54,1.927,z,.296,.097,3.91,ivory,metal)
   box(x+j*1.05,2.18,z+s*.96,.33,.43,.82,red,metal)
   box(x+j*.81,2.45,z+s*1.22,.24,.108,.1,ivory)
  }
  pipe(x,1.91,z,2.63,.5,iron)
  part(x,2.35,z,2.78,.92,2.86,red,stackForm,0,0,0,metal)
  pipe(x,2.96,z,.94,.39,iron)
  wheel(x,2.41,z+s*1.86,.4,2.71,iron)
  wheel(x,2.41,z+s*3.29,.54,.53,black)
  wheel(x,2.41,z+s*3.56,.314,.053,0x333537)
  for(let k=0;k<3;k++)wheel(x,2.41,z+s*(1.45+.52*k),.456,.097,gold)
 }
 function antenna(x,z,y){
  pipe(x,y+2.41,z,.123,4.82,iron,rod)
  pipe(x,y+4.98,z,.252,.32,gold)
  for(let j=0;j<10;j++){
   const f=j*.56,u=x+j*.236
   box(u,y+4.18+.12*Math.sin(f),z+.23*Math.sin(f),.248,1.32,.069,red,0,0,-.45*Math.cos(f))
   box(u,y+3.68+.12*Math.sin(f),z+.23*Math.sin(f),.25,.101,.077,ivory,0,0,-.45*Math.cos(f))
  }
 }
 function observatory(x,z,h){
  box(x,h*.5,z,3.74,h,3.74,brick,masonry)
  for(const s of [-1,1])for(const j of [-1,1])box(x+s*1.77,h*.5,z+j*1.77,.41,h,.41,stone)
  for(let y of [1.29,h-3.53,h-.41])box(x,y,z,4.23,.42,4.23,stone)
  for(const s of [-1,1]){
   window(x,h-1.95,z+s*1.87,s,2.52,1.97,true)
   box(x+s*1.88,h-2,z,.26,1.94,2.66,0xcd985c,lit)
   for(let i=-2;i<=2;i++)box(x+s*2.064,h-2,z+i*.545,.14,2.07,.124,iron)
   badge(x,h-5.02,z+s*1.94,s,.97)
  }
  box(x,h+.08,z,4.81,.33,4.81,black)
  part(x,h+1.96,z,4.7,3.55,4.7,copper,spire,0,0,0,roofing)
  for(const i of [-1,1])for(const j of [-1,1])beam(x+2.33*i,h+.24,z+2.33*j,x+.4*i,h+3.68,z+.4*j,.123,gold)
  box(x,h+3.84,z,1.08,.26,1.08,gold);pipe(x,h+4.36,z,.791,1.12,iron)
  part(x,h+5.33,z,1.45,1.15,1.45,copper,finial);pipe(x,h+6.11,z,.138,.81,gold)
 }
 box(0,.144,0,xMax*2-.12,.295,zMax*2-.12,0x937e67,flags)
 for(const j of [-1,1])box(0,.26,j*(zMax-.27),2*xMax-.4,.106,.39,0x665347,setts)
 if(id==='coal'){
  hall(-2.4,-2.53,8.75,6.82,5.3,3,rust)
  roof(-2.4,-2.53,9.4,7.4,5.44,2.35,slate,true)
  for(const z of [-2.4,.5]){
   for(const s of [-1,1]){
    beam(4.25+s*2.56,.32,z,4.25+s*.91,10.37,z,.36,iron)
    beam(4.25+s*2.08,2.42,z,4.25-s*1.32,8.33,z,.16,gold)
   }
   for(let i=1;i<5;i++)box(4.25,i*2.06,z,5.31-.65*i,.22,.25,iron,metal)
   wheel(4.25,10.1,z,3.44,.43,iron)
   wheel(4.25,10.1,z,2.86,.48,rust)
   for(let i=0;i<6;i++)box(4.25,10.1,z,3.18,.13,.58,gold,metal,0,0,i*Math.PI/6)
   wheel(4.25,10.1,z,.8,.8,black)
   beam(5.96,10.1,z,5.96,1,z,.08,black)
  }
  box(4.25,8.41,-.95,4.51,.25,4.23,slate,metal)
  for(let i=0;i<3;i++){
   const x=-4.62+i*4.58
   for(const s of [-1,1])box(x,.44,4.47+s*1.02,4.65,.2,.17,iron)
   for(const s of [-1,1])wheel(x+s*1.23,.87,5.53,.95,.36,black)
   box(x,1.73,4.47,3.99,1.38,2.87,iron,metal)
   for(let j=0;j<5;j++)box(x-1.89+j*.946,1.73,5.93,.123,1.38,.13,gold)
   for(let j=0;j<24;j++)part(x+3*(r()-.5),2.3+r()*.59,4.47+1.98*(r()-.5),1.07,1.22,.91,j%2?black:0x36393a,ore)
  }
 }else if(['plate','track','turret'].includes(id)){
  const rolling=id==='plate',gun=id==='turret',h=rolling?6.85:5.72
  hall(-.9,-2.6,11.55,6.57,h,3,gun?rust:brick,1,true)
  roof(-.9,-2.6,12.19,7.21,h+.12,2.22,gun?copper:slate,true)
  tower(6.19,-4.63,rolling?11.22:8.33,1.92)
  doorway(-.9,.69,.87,3.14,4.31,true)
  if(gun){
   crane(0,4.63,12.05,3.51,6.82)
   for(const x of [-3.34,2.88]){
    pipe(x,.81,4.51,4.31,1.03,iron)
    pipe(x,1.47,4.51,3.94,.35,gold)
    part(x,2.28,4.51,4.19,1.47,3.61,red,stackForm,0,0,0,metal)
    pipe(x,3.13,4.51,1.85,.25,black)
    pipe(x,3.34,4.51,1.51,.26,slate)
    for(const s of [-1,1]){
     wheel(x+s*.57,2.34,6.37,.74,1.83,iron)
     wheel(x+s*.57,2.34,7.26,.48,.13,black)
    }
   }
  }else if(rolling){
   for(const x of [-4.74,4.74])for(let j=0;j<6;j++){
    box(x,.61+.35*j,4.64,4.12,.29,3.5,j%2?slate:iron,metal)
    for(const s of [-1,1])box(x+s*1.29,.77+.35*j,4.64,.23,.08,3.53,gold)
   }
   for(const s of [-1,1])box(s*1.74,2.41,4.61,.76,4.18,3.1,rust,metal)
   for(let j=0;j<2;j++){
    const y=1.53+j*1.67
    wheel(0,y,4.61,2.54,3.38,iron)
    wheel(0,y,6.24,1.96,.34,j?gold:0xe5641f)
    wheel(0,y,6.47,.93,.32,black)
   }
   box(0,4.64,4.61,4.42,.51,3.52,slate,metal)
  }else{
   for(const x of [-3.46,3.46])for(const z of [3.1,5.72]){
    for(let j=-1;j<=1;j++){
     wheel(x+j*1.81,1.59,z,2.05,1.28,black)
     wheel(x+j*1.81,1.59,z,1.68,1.35,slate)
     wheel(x+j*1.81,1.59,z,.66,1.49,gold)
    }
    for(let j=-4;j<=4;j++)for(const s of [-1,1])box(x+j*.48,1.59+s*1.12,z,.42,.29,1.72,iron,metal)
    for(let j=-3;j<=3;j++)for(const s of [-1,1])box(x+s*(1.96+1.12*Math.cos(.4*j)),1.59+1.12*Math.sin(.4*j),z,.29,.4,1.72,iron,metal,0,0,s*.4*j)
   }
  }
 }else if(id==='college'||id==='school'){
  const grand=id==='college',w=grand?25.56:11.32,h=grand?9.88:7.66
  hall(0,-1.04,w,7.42,h,grand?7:3,grand?0xc19462:brick,2,true)
  roof(0,-1.04,w+.79,7.91,h+.17,3.06,grand?copper:slate)
  for(const s of [-1,1]){
   const face=-1.04+s*3.71
   for(let j=0;j<3;j++)box(0,.39+j*.21,face+s*(1.48-.29*j),5.53-j*.38,.24,2.44-j*.55,stone,flags)
   for(let k of [-2,-1,1,2]){
    const x=k*1.11,z=face+s*1.33
    pipe(x,3.11,z,.413,4.49,ivory)
    for(const y of [1.16,4.96])pipe(x,y,z,.672,.34,stone)
   }
   box(0,5.27,face+s*.98,5.89,.42,1.98,ivory)
   box(0,5.59,face+s*.98,6.16,.187,2.22,iron)
   box(0,2.75,face+s*.31,2.04,3.84,.29,0x593a29,boards)
   for(const k of [-1,1]){
    box(k*.45,3.41,face+s*.48,.74,1.56,.12,light,lit)
    lamp(k*1.33,3.66,face+s*.43)
   }
   window(0,h-1.85,face,s,2.33,2.17,true)
   if(grand){
    const x=s*11.11
    hall(x,-.6,4.88,9.12,10.56,2,rust,2)
    roof(x,-.6,5.47,9.54,10.79,2.85,copper)
    tree(s*14.51,.36,6.63)
    kit.bench(s*6.75,5.54,0)
    for(let j=0;j<5;j++)part(s*(8.9+j*.92),.91,6.28,1.56,1.36,1.68,0x4f7036,ball)
   }
   kit.lantern(s*(grand?4.44:5.31),5.57)
  }
  if(grand){
   // Copper observatory above the central lecture hall.
   pipe(0,12.89,-1,6.29,2.89,stone)
   for(let j=0;j<16;j++){
    const a=j*Math.PI/8
    box(3.12*Math.sin(a),13.17,-1+3.12*Math.cos(a),.81,1.64,.18,0xb59057,lit,0,a)
   }
   for(const y of [12.17,14.26])pipe(0,y,-1,6.86,.32,ivory)
   part(0,14.61,-1,6.66,6.31,6.66,0x447563,new T.SphereGeometry(.5,24,10,0,Math.PI*2,0,half),0,0,0,metal)
   for(let j=0;j<12;j++){
    const a=j*Math.PI/6
    for(let k=0;k<6;k++){
     const p=k*Math.PI/12,q=p+Math.PI/12
     beam(3.37*Math.cos(a)*Math.cos(p),14.61+3.21*Math.sin(p),-1+3.37*Math.sin(a)*Math.cos(p),3.37*Math.cos(a)*Math.cos(q),14.61+3.21*Math.sin(q),-1+3.37*Math.sin(a)*Math.cos(q),.099,0xab8850)
    }
   }
   pipe(0,18.12,-1,.94,1.15,iron)
   pipe(0,19.15,-1,.133,1.48,gold)
   part(0,19.93,-1,.47,.47,.47,gold,ball)
   for(let s of [-1,1]){
    wheel(0,10.56,-1+s*4.03,2.37,.36,iron)
    wheel(0,10.56,-1+s*4.24,2.03,.13,ivory)
    for(let k of [-1,1])beam(0,10.56,-1+s*4.34,k*.65,10.85+k*.22,-1+s*4.34,.097,black)
   }
  }else{
   antenna(3.81,-1,10.49)
   tower(-6.36,-4.93,11.7,1.42)
   crates(-4.5,5.49,2)
   for(let k=0;k<3;k++)barrel(6.6,-2.1+k*1.39,k%2?iron:rust)
  }
 }else if(id==='frame'){
  archHall(-1.78,-1.36,10.12,7.86,7.98,5.01)
  crane(5.29,-.99,3.24,7.69,7.51)
  for(let i=0;i<4;i++)box(5.25,.62+i*.312,-1.13,2.14,.277,6.55,wood,boards)
  for(let s of [-1,1])box(-1.41,1.22,5.8+s*.58,9.56,.21,.16,wood)
  for(let i=-5;i<=5;i++)box(-1.41+.92*i,1.2,5.8,.13,.21,2,ivory)
  for(let i of [-1,1])box(-1.41+i*3,.72,5.8,.69,.91,1.41,iron)
 }else if(id==='engine'||id==='dial'){
  const motor=id==='engine'
  hall(-1.65,-1.21,10.46,7.8,7.91,3,motor?brick:0xb9844d,2,true)
  roof(-1.65,-1.21,11.13,8.3,8.14,2.91,motor?slate:copper,true)
  for(let s of [-1,1]){
   doorway(-1.65,-1.21+s*3.9,s,2.72,3.94)
   window(-1.65,6.24,-1.21+s*3.9,s,2.23,1.78,true)
  }
  if(motor){
   tower(5.77,-4.26,13.82,1.96)
   vessel(5.7,-.23,5.65,3.27,0x98613e)
   for(let j of [-1,1]){
    const x=2.81+j*2.27
    box(x,.64,5.76,3.14,.69,2.69,iron)
    wheel(x,2.12,5.82,2.13,1.66,black)
    wheel(x,2.12,6.74,1.86,.28,gold)
    wheel(x,2.12,6.95,.69,.34,iron)
    for(let i=0;i<9;i++){
     const a=i*2*Math.PI/9
     box(x+1.03*Math.sin(a),2.12+1.03*Math.cos(a),5.84,.42,.69,1.27,0x747b73,metal,0,0,-a)
    }
   }
  }else{
   observatory(5.02,-1.4,11.38)
   crates(4.1,4.91,3)
   kit.lantern(-6.54,6.21)
   antenna(-4.8,-1.2,10.55)
  }
 }else if(id==='tank'){
  archHall(-5.42,-.5,13.06,9.88,8.87,6.18)
  vehicle(-5.42,-3.65,-1)
  hall(5.12,-1.09,7.07,7.94,6.61,3,rust)
  roof(5.13,-1.09,7.54,8.44,6.73,1.67,0x5a706b,true)
  railsDeck(5.07,-5.74,7.91,1.47,2.05)
  for(let j=0;j<4;j++){
   pipe(2.34+1.83*j,1.23,-6.04,.18,1.88,black,rod)
   barrel(2.56+j*1.55,-5.72,j%2?rust:iron,2.18)
  }
  tower(11.46,-4.27,17.11,2.05)
  tower(14.34,-4.27,14.44,1.53)
  for(let s of [-1,1]){
   vessel(12.55+s*1.36,-.79,4.65,2.39,s===1?0x996035:0x546e67)
   const z=-1.12+.67*s
   part(10.18,5.94,z,.4,5.28,.4,0xae733b,drum,half,0,0,metal)
   for(let k=0;k<6;k++)part(8.46+k*.75,5.94,z,.58,.14,.58,black,drum,half)
  }
  crane(10.67,4.73,8.35,3.89,7.19)
  vehicle(10.72,4.76,-1)
  hall(-13.71,-1.24,2.95,7.43,5.26,1,brick)
  roof(-13.71,-1.24,3.34,7.86,5.31,1.58,copper)
  crates(-14.72,-6.21,3);crates(-14.65,4.31,4)
  for(let s of [-1,1]){
   box(-5.42,.324,6.54*s,6.65,.045,2.72,0x62554a,setts)
   for(let i=-4;i<=4;i++)box(-5.42+i*.75,.36,s*7.55,.46,.041,.63,0xdbab55,0,0,.41)
  }
  antenna(2.44,-4.19,7.35)
 }else if(id==='camp'){
  hall(-.64,-.34,11.05,8.13,8.2,3,0xa55638,2,true)
  roof(-.64,-.34,11.86,8.68,8.34,3.18,0x3d535f)
  for(let s of [-1,1]){
   const z=s*4.065-.34
   doorway(-.64,z,s,2.76,3.36)
   window(-.64,6.28,z,s,2.36,1.68,true)
   for(let i of [-1,1]){
    const x=-.64+i*2.08
    box(x,5.81,z+s*.522,.796,3.76,.13,red)
    for(let v of [-1,1])box(x+v*.321,5.81,z+s*.602,.042,3.66,.052,gold)
    box(x,6.51,z+s*.621,.445,.445,.068,ivory,0,0,0,.785)
   }
   for(let j of [-1,0,1]){
    const u=j*3.49-.66
    box(u,9.39,-.34+s*2.49,1.82,1.53,1.83,rust,masonry)
    box(u,9.43,-.34+s*3.424,1.23,1.14,.18,0x435e6c,glass)
    box(u,8.96,-.34+s*3.53,1.74,.168,.38,stone)
    box(u,9.51,-.34+s*3.53,.086,1.08,.072,iron)
    for(let k of [-1,1])box(u+k*.71,9.47,-.34+s*3.49,.13,1.14,.197,stone)
    part(u,10.66,-.34+s*2.45,2.37,1.27,2.04,slate,spire,0,0,0,roofing)
    box(u,10.12,-.34+s*3.49,2.28,.145,.15,iron)
   }
   box(-.64,.464,z+s*1.22,3.41,.318,1.67,stone,flags)
   kit.lantern(-6.74,s*6.43)
  }
  observatory(5.1,-1.8,11.96)
  antenna(-4.27,.32,11.04)
  for(let k of [-1,1]){
   tree(6.53,k*5.94,3.54)
   for(let j=0;j<2;j++)crate(-5.5+j*1.49,k*6.13)
  }
 }else if(id==='army'||id==='depot'){
  const military=id==='army'
  hall(-.56,-1.16,11.45,7.92,6.99,3,military?0x7a3c2d:0xa2613e,1,true)
  roof(-.56,-1.16,12.19,8.4,7.19,2.89,military?0x495c4a:0x884537,true)
  for(let s of [-1,1]){
   const z=-1.16+3.96*s
   doorway(-.56,z,s,3.58,4.07)
   badge(-.56,5.82,z+s*.29,s,.95)
   for(let j of [-1,1]){
    const x=-.56+3.64*j
    beam(x,2.66,z+s*.24,x,3.64,z+s*1.7,.127,iron)
    box(x,3.83,z+s*1.09,3.62,.16,2.13,0x57675b,roofing,.16*s)
   }
  }
  for(const j of [-1,1]){
   crates(-1.25+3.71*j,-6.42,3)
   crates(-1.25+3.62*j,4.27,4)
  }
  if(military)antenna(-4.71,-1.16,10.22)
  for(let k=0;k<4;k++)barrel(6.45,-4+k*1.31,k%2?iron:rust)
  kit.lantern(-6.98,6.92)
  box(6.34,3.65,3.28,.41,6.83,.41,iron)
  box(4.38,6.95,3.28,4.8,.34,.32,gold)
  beam(6.34,4.02,3.28,3.81,6.91,3.28,.233,iron)
  pipe(2.54,5.02,3.28,.071,3.81,iron,rod)
  wheel(2.54,3.07,3.28,.592,.28,gold)
 }else if(id==='air'){
  for(const x of [-15.47,.03])archHall(x,-7,13.87,12.89,7.75,8.46)
  observatory(17,-9,13.51)
  railsDeck(17,-9,5.9,5.9,9.92)
  for(let i=0;i<4;i++)barrel(9.46+i*1.28,-5.29,i%2?iron:red)
  for(let i=0;i<3;i++)crates(10+i*1.68,-12.77,3)
  kit.lantern(21.54,-13.73)
  hall(16,-1.76,12.17,5.4,5.56,3,brick)
  roof(16,-1.76,12.97,5.85,5.64,1.7,copper,true)
  box(0,.318,8,47.37,.057,10.9,0x46403a,setts)
  for(let i=-21;i<22;i+=4)box(i,.36,8,2,.03,.177,ivory)
  for(let s of [-1,1])for(let j=-22;j<=22;j+=4)box(j,.401,8+s*5.26,.42,.155,.16,light,bulb)
  for(let x of [-11,11]){
   // Parked propeller aircraft. The undercarriage and the engine share the runway datum.
   part(x,1.71,8,10.47,1.36,1.31,0xa3a798,ball,0,0,0,metal)
   const hub=(dx,w,l,c)=>part(x+dx,1.71,8,w,l,w,c,drum,half,0,0,metal)
   hub(-3.7,1.53,1.43,red);hub(-4.41,1.57,.18,ivory);hub(-4.54,1.32,.19,iron)
   hub(-4.82,.59,.62,gold)
   for(let j=0;j<3;j++){
    const a=j*2*Math.PI/3+.42
    box(x-4.76,1.71+Math.cos(a)*.67,8+Math.sin(a)*.67,.124,1.24,.153,iron,metal,a)
    box(x-4.76,1.71+Math.cos(a)*1.32,8+Math.sin(a)*1.32,.132,.187,.17,gold,metal,a)
   }
   part(x-1.33,2.21,8,2.75,1.3,1.15,0x486976,ball,0,0,0,glass)
   for(let i of [-1,1]){
    beam(x-1.52,2.8,8,x-1.58,2.13,8+i*.61,.096,iron)
    box(x-1,1.55,8+i*2.28,2.85,.236,4.57,0x889594,metal)
    box(x-.91,1.55,8+i*4.91,2.63,.226,.85,red,metal)
    box(x-1.04,1.673,8+i*3.86,2.79,.046,.32,ivory)
    for(let k=0;k<5;k++)box(x-.98,1.679,8+i*(1.03+k*.6),2.75,.03,.041,0x545550)
    box(x+.19,1.697,8+i*2.82,.084,.031,3.31,iron)
    pipe(x-1.41,1.68,8+i*2.77,1.14,.059,red)
    pipe(x-1.41,1.72,8+i*2.77,.68,.048,ivory)
    beam(x-1.58,1.47,8+i*1.29,x-1.05,.81,8+i*1.71,.166,iron)
    wheel(x-1.05,.82,8+i*1.71,.93,.38,black)
    wheel(x-1.05,.82,8+i*1.94,.466,.088,stone)
   }
   box(x+3.58,1.71,8,1.44,.21,4.18,red,metal)
   box(x+3.76,2.23,8,1.39,1.86,.178,red,metal,0,0,-.32)
   box(x+3.93,2.81,8,1.32,.17,.201,ivory,0,0,0,0)
   wheel(x+3.32,.62,8,.51,.259,black)
   pipe(x+3.32,1.09,8,.142,.87,iron,rod)
  }
 }else if(id==='repair'){
  archHall(-1.38,-1,10.86,8.56,7.4,5.42)
  crane(4.72,3.5,4.78,4.25,6.06)
  vessel(5.7,-4,5.33,2.64,red);barrel(6.28,-1.71)
  for(let i=0;i<4;i++)pipe(-5.56,.604+i*.496,5.1,2.08,.433,black)
 }else if(id==='gun'){
  for(let j=0;j<3;j++)pipe(0,.681+j,0,12.6-j,1.01,j%2?iron:0x635b4d)
  pipe(0,3.56,0,7.27,1.12,0x604231)
  part(0,5.23,0,7.07,2.73,6.61,0x52605a,stackForm,0,0,0,metal)
  pipe(0,6.81,0,3.94,.63,iron)
  for(let s of [-1,1]){
   wheel(s*1.35,5.37,4.34,.85,5.67,black)
   wheel(s*1.35,5.37,6.7,1.05,1.41,iron)
   wheel(s*1.35,5.37,7.43,.744,.121,black)
   crates(-6,s*5,3)
  }
  badge(0,5.03,-3.15,-1,1.1)
 }else if(id==='mill'||id==='power'){
  const mill=id==='mill'
  hall(-5.58,-.21,16.85,10.27,7.96,5,mill?brick:rust,1,true)
  roof(-5.58,-.21,17.64,10.91,8.11,3.39,slate,true)
  for(const j of [-1,1]){
   const face=-.21+j*5.14
   doorway(-5.58,face,j,3.65,5.15,mill)
   if(mill){
    box(-5.58,2.94,face+j*.442,2.6,3.91,.052,0xed6928,lit)
    for(let y=1.12;y<4.85;y+=.54)box(-5.58,y,face+j*.51,2.66,.29,.132,iron,metal)
    for(let k of [-1,1])box(-5.58+k*.62,2.99,face+j*.59,.14,3.98,.107,iron)
   }
   badge(-5.58,6.69,face+j*.33,j,.94)
   tower(9.72+j*2.55,-4.58,17.22+j*1.77,2.35)
   vessel(9.72+j*2.64,2.05,6.73,4.28,mill?0xa46336:0x516d72)
   part(5.52,7.37,2.05+j*.72,.583,9.58,.583,0xb7834c,drum,half,0,0,metal)
  }
  railsDeck(9.72,4.91,10.69,1.29,3.7)
  for(let i=0;i<6;i++)pipe(4.4+i*2.12,1.92,4.91,.188,3.68,iron,rod)
  if(mill)for(let j=0;j<6;j++)box(10,.523+.29*j,6.51,8.69,.256,1.23,j%2?iron:rust,metal)
  else for(let i=0;i<6;i++)barrel(6.55+1.29*i,6.42,0x536365)
 }else{
  hall(-2.14,-1.04,8.62,8.58,5.87,3,id==='wood'?0xb76c3d:brick,1,true)
  roof(-2.14,-1.04,9.38,9.21,6.07,2.47,id==='food'?red:slate,true)
  for(const s of [-1,1])doorway(-2.14,-1.04+4.29*s,s,2.61,3.85)
  if(id==='food'){
   vessel(4.83,-3.14,8.41,3.98,copper);vessel(4.52,.74,5.49,2.6,0x946539)
   crates(3.54,4.67,4);tower(-5.03,-2.95,11.52,1.05)
  }else if(id==='wood'){
   tree(5.54,-5.6,7.5)
   for(let i=0;i<4;i++)for(let k=0;k<4-i;k++)part(3.36+k+i*.5,.87+i*.85,1.48,.96,8.28,.96,wood,drum,0,half,0,boards)
  }else{
   crane(4.76,-2,4.43,5.49,id==='mine'?11.53:7.1)
   const palette=id==='mine'?[0x493d33,0x604337,0x372e2a,0x6a5740]:[0x978d82,0xa9977a,0xc1af99,0x978370]
   for(let j of [-1,1]){
    box(4.71+j*2.11,.81,4.12,.21,.96,5.63,wood,boards)
    for(let k=-1;k<=1;k++)box(4.71+j*2.28,.94,4.1+k*2.49,.23,1.2,.29,iron)
   }
   for(let i=0;i<68;i++){
    const u=r()*3.28-1.64,v=r()*4.57-2.28
    part(4.71+u,.63+r()*Math.max(0,2.16-.38*u*u-.23*v*v),4.1+v,.43+r(),.54+r()*.68,.61+r(),palette[i%4],ore,3*r(),r(),r())
   }
  }
 }
 if(lv>=1){barrel(-xMax+1.85,zMax-1.02);barrel(-xMax+2.78,zMax-1.05,iron)}
 if(lv>=2)kit.lantern(xMax-1.15,zMax-1)
}
