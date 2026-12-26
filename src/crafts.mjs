import * as T from 'three'
import {flags,masonry,boards} from './oldtown.mjs'
const stone=0xb19e81,cream=0xe8d0a7,oak=0x70422e,iron=0x273533,turquoise=0x388c95,brick=0xa55332
const shrub=new T.IcosahedronGeometry(.5,0)
const cube=new T.BoxGeometry(),drum=new T.CylinderGeometry(.5,.5,1,24),tower=new T.CylinderGeometry(.277,.5,1,20),tip=new T.ConeGeometry(.5,1,16),round=new T.SphereGeometry(.5,12,9)
export function workshops(id,part,tree,kit,r){
 const {barrel,arch,lantern,bench}=kit
 const slab=(x,y,z,w,h,d,c,s)=>part(x,y,z,w,h,d,c,cube,0,0,0,s)
 if(id==='rotor'){
  part(0,0,0,1.16,1.37,1.16,oak,drum,0,Math.PI/2)
  part(0,0,.74,.71,.21,.71,iron,drum,0,Math.PI/2)
  for(let i=0;i<4;i++){
   const a=i*Math.PI/2
   const sail=(x,y,z,w,h,d,c)=>part(x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a),z,w,h,d,c,cube,a)
   sail(0,3.72,0,.18,7.44,.21,oak)
   sail(-.79,4.8,.03,1.41,5.04,.097,cream)
   sail(-1.49,4.8,.1,.086,5.03,.11,oak)
   for(let j=0;j<10;j++)sail(-.74,2.33+j*.55,.12,1.63,.063,.058,oak)
  }
 }else if(id==='wind'){
  slab(0,.13,0,15.95,.26,15.95,stone,flags)
  part(0,5.86,-1,8.91,11.41,8.91,cream,tower,0,0,0,masonry)
  for(const y of [.51,2.1,5.4,9.2,11.52])barrel(0,y,-1,9.32-.336*y,.45,y===.51?stone:oak)
  part(0,13.44,-1,7.8,4.3,7.8,brick,tip)
  barrel(0,15.63,-1,.32,1.94,oak)
  arch(0,.27,3.24,2.38,3.54,oak)
  for(let i=0;i<3;i++)for(let s of [-1,1]){
   part(1.5*s,3+i*3.26,2.6-i*.63,.69,1.22,.58,iron,cube,0,0,s*.37)
   barrel(4.68*s+i*.49,.94,-4.42+.72*i,1.11,1.4,oak)
  }
  for(let i=0;i<17;i++){
   const x=Math.cos(i*.3696)*4.38,z=Math.sin(i*.3696)*4.38-1
   barrel(x,6.18,z,.093,1.37,oak)
   part(x,6.76,z,.124,.14,1.73,oak,cube,0,0,-i*.3696)
  }
  barrel(0,5.57,-1,9.1,.32,oak)
  tree(-6,-4,7);tree(6,-4,6)
 }else if(id==='garden'){
  slab(0,.137,0,15.98,.274,15.98,0xcab696,flags)
  for(let s of [-1,1])for(let v of [-1,1]){
   const x=s*5.25,z=v*5.25
   slab(x,.33,z,4.31,.35,4.3,cream)
   slab(x,.58,z,3.9,.32,3.9,0x577034)
   // A boxwood border around each planted square with smaller seasonal blooms.
   for(let k=0;k<4;k++)for(let j=-3;j<=3;j++){
    const a=k*Math.PI*.5,dx=Math.cos(a),dz=Math.sin(a)
    const u=x+dx*1.52+dz*j*.444,w=z+dz*1.52-dx*j*.444
    part(u,.86+r()*.1,w,.79,.64,.79,j%2?0x466633:0x628039,shrub,j)
    for(let q=0;q<3;q++)part(u+(r()-.5)*.44,1.12+r()*.11,w+(r()-.5)*.44,.246,.21,.245,[0xb92d33,0xffe5ab,0xe98e2c][q],shrub)
   }
   if(s===v)tree(x,z,5.31);else lantern(x,z)
  }
  bench(-6,0,Math.PI/2);bench(6,0,-Math.PI/2)
  for(const [y,w,h,c] of [[.37,8,.25,stone],[.68,7.22,.62,cream],[.98,6.48,.18,turquoise],[1.41,1.45,1.63,stone],[2.12,3.48,.33,cream],[2.26,3.11,.19,turquoise],[2.87,.79,1.05,stone],[3.43,2.14,.29,cream],[3.56,1.97,.1,turquoise]])barrel(0,y,0,w,h,c)
  for(let k=0;k<12;k++){
   const a=k*.5236
   for(let j=0;j<2;j++){
    const l=j?1.18:1.89
    part(l*Math.cos(a),j?2.94:1.68,l*Math.sin(a),.088,1.48,.091,0xadd8d4,drum,-.29,0,-a)
   }
  }
  part(0,3.99,0,.78,.78,.78,0xb28543,round)
 }else if(id==='truck'){
  slab(0,.7,0,1.78,.34,4.63,iron)
  slab(0,1,1.34,1.72,.63,1.89,0x713728)
  slab(0,1.34,1.93,1.15,.56,.97,0x894435)
  slab(0,1.33,2.46,1.11,.6,.11,iron)
  for(let n=-3;n<=3;n++)slab(n*.136,1.32,2.53,.042,.5,.04,stone)
  slab(0,1.83,.982,1.7,1.22,.912,0x293e48)
  slab(0,2.48,.938,1.97,.18,1.24,oak)
  for(let j=0;j<4;j++)slab(0,1+j*.241,-.96,1.96,.192,2.76,0x955a32,boards)
  for(let x of [-.85,.85]){
   for(let z of [-1.55,1.43]){
    part(x,.46,z,.28,.92,.92,0x241d19,drum,1.57)
    part(x*1.174,.46,z,.1,.56,.56,oak,drum,1.57)
    part(x*1.24,.46,z,.13,.24,.24,stone,drum,1.57)
   }
   for(let z of [.48,1.47])slab(x,1.78,z,.132,1.51,.14,0x823c2a)
   part(x*.79,1.27,2.26,.3,.3,.3,0xffc757,round)
   for(let z of [-2,-.86,.22])barrel(x*.61,1.87,z-.22,.87,.93,0xbc9559)
   for(let z of [-2.23,-1,.25])slab(x*1.16,1.33,z,.091,1.08,.132,iron)
  }
 }
}


export function livestock(part,big,rand){
 const organic=new T.IcosahedronGeometry(.5,1),small=new T.IcosahedronGeometry(.5,0)
 for(let i=0;i<(big?12:15);i++){
  const a=rand()*6.283,s=(.84+rand()*.22)*(big?1:.47)
  const x=((i%4)-1.5)*(big?6.25:3.06)+(rand()-.5)*s*2.9
  const z=(big?1.81:1.35)+Math.floor(i/4)*(big?4.69:1.48)+(rand()-.5)*s
  const coat=i%3?0xf2e8ca:big?0x693725:0xa34e27
  const model=(u,y,v,w,h,d,c,g=organic,rx=0)=>part(x+(u*Math.cos(a)+v*Math.sin(a))*s,.31+s*y,z+(v*Math.cos(a)-u*Math.sin(a))*s,w*s,h*s,d*s,c,g,0,rx,a)
  if(big){
   model(0,1.35,0,1.12,1.26,2.51,coat)
   model(0,1.52,1.19,.83,.93,1.27,coat,organic,.3)
   model(0,1.62,1.84,.81,.96,.96,iron)
   model(0,1.32,2.14,.69,.46,.55,0xcf9580)
   model(0,1.17,-1.23,.097,1.07,.084,oak)
   for(const j of [-1,1]){
    model(j*.45,1.98,1.72,.49,.18,.29,oak)
    model(j*.292,1.74,2.11,.114,.109,.17,0xf6dcb7)
    model(j*.26,2.11,1.76,.113,.32,.12,cream,tip)
    for(const k of [-1,1]){
     model(j*.32,.662,k*.77,.31,1.11,.3,coat)
     model(j*.32,.147,k*.77,.25,.29,.32,iron)
    }
    if(i%3){
     model(j*.473,1.37,-.47,.24,.76,.87,iron)
     model(j*.38,1.65,.43,.39,.61,.76,iron)
    }
   }
  }else{
   model(0,.65,0,.89,.88,1.21,coat)
   model(0,1.21,.39,.55,.69,.55,coat)
   model(0,1.56,.414,.18,.27,.48,0xca3220,small)
   model(0,1.14,.727,.28,.24,.312,0xe8a329,small)
   model(0,.94,-.55,.61,.53,.92,oak,organic,.72)
   for(const s of [-1,1])model(s*.162,.25,.03,.082,.49,.081,0xbe8127,cube)
  }
 }
}
