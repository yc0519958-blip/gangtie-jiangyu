import * as T from 'three'
import {boards,slates,masonry} from './oldtown.mjs'
import {beds} from './harvest.mjs'

const box=new T.BoxGeometry(),drum=new T.CylinderGeometry(.5,.5,1,20)
const cone=new T.ConeGeometry(.5,1,20),pyramid=new T.ConeGeometry(.707,1,4,1,false,Math.PI/4)
const tuft=new T.IcosahedronGeometry(.5,0),leaf=new T.IcosahedronGeometry(.5,1)
const ivory=0xffebbd,iron=0x283c40,oak=0x724127,honey=0xcc8742,slate=0x314e60,copper=0x367970
const glass=0x214855,red=0xbb432a,straw=0xf7be59
// A loft is a single closed prism; the four roof planes follow its section.
const profile=[[-4,0],[-2.72,2.49],[0,3.77],[2.72,2.49],[4,0]]
const section=new T.Shape(profile.map(p=>new T.Vector2(...p)))
const henGable=new T.ExtrudeGeometry(new T.Shape().moveTo(-.5,0).lineTo(.5,0).lineTo(0,1).closePath(),{depth:1,bevelEnabled:false}).translate(0,0,-.5)
const loft=new T.ExtrudeGeometry(section,{depth:1,bevelEnabled:false}).translate(0,0,-.5)

export function farmstead(id,a,part,tree,r,plant){
 const big=a>10,cow=id==='cow',hen=id==='hen',corn=id==='corn',flax=id==='flax'
 const block=(x,y,z,w,h,d,c,tag=0,rz=0,rx=0,ry=0)=>part(x,y,z,w,h,d,c,box,rz,rx,ry,tag)
 const round=(x,y,z,w,h,c,g=drum)=>part(x,y,z,w,h,w,c,g)
 const beam=(x,y,z,dx,dy,t,c,depth=t)=>block(x,y,z,Math.hypot(dx,dy),t,depth,c,0,Math.atan2(dy,dx))
 const disk=(x,y,z,w,d,c)=>part(x,y,z,w,.037,d,c,leaf)
 block(0,.15,0,2*a-.27,.3,2*a-.27,cow||hen?0x849250:0x865735,cow||hen?6.25:0)
 // Posts and stone piers have real openings at the barn and at the loading bay.
 const edge=a-.61
 for(const s of [-1,1])for(const across of [true,false]){
  const at=(u,y,w,h,d,c)=>across?block(u,y,edge*s,w,h,d,c,boards):block(edge*s,y,u,d,h,w,c,boards)
  const gate=across&&s<0,side=!across&&big&&s<0
  const split=gate?(big?-9.35:-1.8):-3.42
  for(const [l,f] of gate||side?[[-edge,split-2.12],[split+2.12,edge]]:[[-edge,edge]]){
   const count=Math.ceil((f-l)/3.3)
   for(let j=0;j<=count;j++){
    const u=l+(f-l)*j/count
    at(u,.94,.24,1.31,.24,0x945b30)
    at(u,1.63,.29,.11,.29,ivory)
   }
   for(const h of [.79,1.31])at((l+f)/2,h,f-l,.152,.14,0xc19868)
  }
  if(gate||side){
   for(const j of [-1,1]){
    const u=split+j*2.18
    at(u,1.12,.54,1.64,.54,0xa65b39)
    at(u,1.99,.67,.16,.67,ivory)
    at(u,2.22,.27,.39,.27,0xffc44f)
    at(u,2.47,.4,.11,.4,iron)
   }
   if(across){
    for(const y of [.62,1.54])at(split,y,4.1,.21,.23,oak)
    for(const j of [-1,1])beam(split+j*.96,1.09,-edge,1.91,j*.92,.15,ivory)
   }
  }
 }
 // Patchy hedges and clumps of calendula sit inside the rails, not in the street.
 for(const s of [-1,1])for(let i=0;i<(big?24:12);i++){
  const x=(r()-.5)*(2*a-3),z=s*(a-1.16-r()*.24)
  if(s<0&&Math.abs(x+(big?9.35:1.8))<2.6)continue
  const h=.47+r()*.93
  for(let k=0;k<5;k++){
   const u=x+(r()-.5)*1.22,v=z+(r()-.5)*.53
   part(u,.35+h*r()*.34,v,.47+r()*.46,h*.67,.5+r()*.51,[0x425a28,0x637829,0x829433][k%3],tuft,r()*.43)
  }
  if(i%3===0)for(let j=0;j<4;j++)part(x+r()-.5,.34+h*.68,z+r()*.44-.22,.24,.23,.25,j%2?0xffb328:0xffebaf,tuft)
 }
 if(big){
  block(-7,.313,-8.25,15,.026,13.86,0x946841,6.25)
  for(const x of [-10.35,-8.35])block(x,.337,-14.12,.39,.022,2.52,0x86603d)
  if(!cow)for(let i=0;i<43;i++)disk(-13.9+r()*13,.344,-14+r()*12,1.1+r()*1.41,.37+r()*.7,i%3?0xbf905b:0x996c40)
  barn()
  if(cow||flax)waterTower()
  else granary()
  tractor()
  tree(-14.27,-9.2,6.46)
  tree(14.49,13.61,5.78)
  if(cow){
   pasture()
  }
 }else if(hen){
  block(-1.8,.34,-4.38,8,.08,4.69,0xb69359,6.25)
  for(const x of [-4.3,.7])for(const z of [-5.6,-2.95])block(x,.85,z,.28,1.46,.28,oak)
  block(-1.8,2.31,-4.3,5.6,2.23,3.45,red,boards)
  for(const x of [-4.5,-1.8,.9])block(x,2.3,-2.54,.17,2.25,.16,ivory)
  for(const x of [-3.28,-.42]){
   block(x,1.95,-2.51,1.29,1.55,.22,iron)
   block(x,.82,-1.36,1.35,.14,2.48,honey,boards,0,.43)
   for(let j=0;j<6;j++)block(x,.48+j*.18,-.36-j*.39,1.36,.08,.13,oak)
  }
  for(const s of [-1,1]){
   block(-1.8,4,-4.3+s*1.06,6.45,.27,2.62,copper,slates,0,s*.55)

  }
  for(const s of [-1,1]){
   const side=-1.8+2.803*s
   part(side,3.375,-4.3,3.44,1.043,.144,red,henGable,0,0,Math.PI/2)
   block(side,3.326,-4.3,.22,.172,3.718,ivory)
   for(let j=-1;j<=1;j++)block(side+s*.12,3.729,-4.3+j*.292,.136,.426,.155,iron)
   for(let j=-3;j<=3;j++)block(-1.8+j*.883,4.141,-4.3+s*1.06,.082,.089,2.627,iron,7,0,s*.55)
  }
  block(-1.8,4.767,-4.3,6.598,.165,.255,iron)
  round(3.49,.73,-2.34,1.63,.64,honey)
  round(3.49,1.29,-2.34,1.54,.61,straw,cone)
  tree(5,-5,5)
 }
 if(!cow&&!hen)beds(id,part,r,plant)
 if(hen){
  for(let i=0;i<98;i++){
   const x=(r()-.5)*13.48,z=r()*6.59
   block(x,.325,z,.13+r()*.173,.019,.024,straw,0,0,0,r()*3.14)
  }
  for(const x of [-5.5,5.5]){
   round(x,.434,-.81,1.42,.238,iron)
   round(x,.557,-.81,1.338,.046,x<0?straw:0x5faab5)
   round(x,.814,-.81,.824,.544,x<0?red:ivory)
   round(x,1.186,-.81,1.062,.245,x<0?red:copper,cone)
  }
 }

 function barn(){
  const x=-9.35,z=-9.45
  const wall=cow?0xf5d79b:corn?0xc26031:flax?0x517b81:red
  const roof=cow?0xb44828:corn?0x37766e:flax?0x39495c:slate
  block(x,2.65,z,8,4.64,7.96,wall,boards)
  block(x,.72,z,8.25,.83,8.22,0x887467,masonry)
  part(x,4.93,z,1,1,7.96,wall,loft)
  for(let i=0;i<4;i++){
   const [l,u]=profile[i],[m,v]=profile[i+1],angle=Math.atan2(v-u,m-l)
   const X=x+(l+m)/2,Y=5.05+(u+v)/2,len=Math.hypot(m-l,v-u)
   block(X,Y,z,len+.32,.23,8.89,roof,slates,angle)
   for(let j=-4;j<=4;j++)block(X,Y+.165,z+j*.96,len+.11,.075,.068,roof===slate?0x577286:0x744538,0,angle)
   for(const s of [-1,1])beam(X,Y,z+s*4.45,m-l,v-u,.26,ivory,.18)
  }
  block(x,8.91,z,.36,.28,9.01,iron)
  for(const s of [-1,1]){
   const side=x+s*4.05,front=z+4.04*s
   for(let j=-2;j<=2;j++)block(side,2.75,z+j*1.93,.21,4.55,.18,ivory)
   for(let j=-1.5;j<=1.5;j++){
    const v=z+j*1.93
    block(side,2.97,v,.23,1.97,1.54,ivory)
    block(side+s*.12,2.97,v,.12,1.68,1.28,glass,8)
    block(side+s*.2,2.97,v,.09,.09,1.36,ivory)
    block(side+s*.2,2.97,v,.09,1.72,.082,ivory)
    block(side+s*.22,2.06,v,.31,.15,1.62,honey)
   }
   for(let j=-4;j<=4;j++){
    const v=z+j*.93
    block(side+s*.19,4.61,v,.504,.24,.149,oak)
    block(side+s*.28,4.476,v,.122,.476,.132,honey,0,-s*.72)
   }
   // Downspouts, eaves and a pulley projecting above the loft doors.
   for(const k of [-1,1]){
    round(side+s*.208,2.641,z+k*3.768,.144,4.485,iron)
    for(const y of [1.25,3.76])round(side+s*.208,y,z+k*3.768,.195,.089,honey)
   }
   block(x,7.732,front+s*.456,.184,.238,1.713,oak,boards)
   for(const k of [-1,1]){
    beam(x+k*.956,7.275,front+s*.13,1.91,-k*.883,.12,ivory)
    block(x+k*1.928,7.015,front+s*.145,.134,1.418,.149,ivory)
   }
   part(x,7.451,front+s*1.112,.533,.171,.533,iron,drum,Math.PI/2)
   block(x,6.671,front+s*1.33,.058,1.552,.058,honey)
   part(x,5.878,front+s*1.33,.269,.272,.279,iron,tuft)
   block(side,4.83,z,.38,.24,8.52,iron)
   block(x,4.82,front,8.28,.28,.24,ivory)
   block(x,2.36,front,4.62,4.06,.19,iron)
   block(x,4.42,front+s*.18,5.1,.16,.22,iron)
   block(x,6.12,front,2.31,1.96,.24,ivory)
   block(x,6.12,front+s*.15,2.02,1.65,.14,glass,8)
   for(let j=-1;j<=1;j++)block(x+j*.5,6.13,front+s*.26,.088,1.67,.09,ivory)
   block(x,6.12,front+s*.26,2.09,.11,.09,ivory)
   block(x,5.19,front+s*.26,2.62,.19,.73,oak)
   for(const j of [-1,1]){
    const u=x+j*1.04
    block(x+j*3.81,2.72,front,.27,4.75,.27,ivory)
    block(u,2.24,front+s*.11,2.04,3.69,.18,cow?0x7b4026:0x872b21,boards)
    for(const k of [-1,1])beam(u,2.24,front+s*.24,1.83,k*3.42,.143,ivory,.1)
    for(const k of [0,2.09])block(x+j*k,2.25,front+s*.24,.17,3.93,.12,ivory)
    for(const h of [1.034,3.464]){
     block(x+j*1.738,h,front+s*.339,.81,.124,.096,iron,7)
     block(x+j*2.157,h,front+s*.34,.132,.284,.144,iron,7)
    }
    block(x+j*.235,2.192,front+s*.372,.083,.449,.112,honey,7)
    block(x+j*2.84,3.8,front+s*.24,.32,.58,.32,0xffbd45)
    block(x+j*2.84,3.485,front+s*.24,.399,.092,.401,iron)
    block(x+j*2.84,4.14,front+s*.24,.47,.12,.47,iron)
    beam(x+j*2.15,6.11,front+s*.14,1.51,j*2.04,.124,ivory)
   }
  }
  // Vented roof lantern with a copper cap and a brass weathervane.
  block(x,9.16,z,1.81,1.72,1.81,ivory)
  if(cow||corn){
   for(const s of [-1,1]){
    const v=z+s*2.69
    round(x,9.188,v,1.245,1.05,ivory)
    for(let i=0;i<3;i++)round(x,9.026+i*.223,v,1.305,.118,iron)
    round(x,10.121,v,1.878,.937,cow?slate:copper,cone)
    round(x,10.648,v,.16,.368,honey)
   }
  }
  for(const s of [-1,1]){
   block(x,9.39,z+s*.92,1.32,.91,.088,iron)
   block(x+s*.92,9.39,z,.088,.91,1.32,iron)
   for(let k=0;k<3;k++){
    block(x,9.07+k*.28,z+s*.99,1.39,.08,.15,ivory)
    block(x+s*.99,9.07+k*.28,z,.15,.08,1.39,ivory)
   }
  }
  block(x,10,z,2.37,.17,2.37,oak)
  round(x,10.74,z,2.46,1.47,copper,pyramid)
  round(x,11.92,z,.091,1.22,iron)
  block(x,12.29,z,1.86,.073,.091,iron)
  part(x+.82,12.3,z,.47,.45,.18,straw,tuft)
  block(x-.64,12.3,z,.39,.41,.11,honey)
 }
 function granary(){
  const x=-2.39,z=-9.89
  round(x,.64,z,4.65,.68,0x857465)
  round(x,4.53,z,4.13,7.48,corn?0xd6ad73:0xe6d3aa)
  for(let j=0;j<10;j++)round(x,1.09+j*.78,z,4.21,.094,0x807969)
  for(let j=0;j<12;j++){
   const t=j*Math.PI/6
   block(x+2.07*Math.cos(t),4.61,z+2.07*Math.sin(t),.088,7.37,.081,0x9c8e77)
  }
  round(x,7.64,z,4.26,.74,corn?copper:red)
  round(x,8.32,z,4.63,.23,iron)
  round(x,9.23,z,4.74,1.82,slate,cone)
  for(let j=0;j<16;j++){
   const a=j*Math.PI/8
   block(x+1.182*Math.sin(a),9.247,z+1.182*Math.cos(a),.056,.085,2.988,iron,7,0,.653,a)
  }
  round(x,10.29,z,.86,.61,ivory)
  round(x,10.72,z,1.16,.39,iron,cone)
  for(const s of [-1,1])block(x+s*.36,4.52,z+2.18,.09,8.09,.11,iron)
  for(let i=0;i<17;i++)block(x,.84+i*.46,z+2.2,.74,.065,.11,iron)
 }
 function waterTower(){
  const x=-2.31,z=-10.8
  for(const s of [-1,1]){
   for(const j of [-1,1])block(x+s*1.32,3.32,z+j*1.32,.34,6.1,.35,oak)
   for(const j of [-1,1]){
    beam(x,3.41,z+s*1.43,2.6,j*4.65,.16,honey)
    block(x+s*1.43,3.41,z,.15,5.32,.16,honey,0,0,j*.51)
   }
  }
  block(x,6.1,z,4.22,.38,4.22,oak)
  round(x,7.78,z,3.91,3.11,0xa86637)
  for(const y of [6.49,7.41,8.39,9.19])round(x,y,z,4.01,.141,iron)
  round(x,9.92,z,4.46,1.25,copper,cone)
  round(x,10.64,z,.28,.31,straw)
  round(x+1.91,3.38,z,.18,6.28,iron)
 }
 function tractor(){
  const x=-3.73,z=-3.36,paint=corn?0xbb3e28:0x387044
  block(x,1.06,z,3.59,.63,1.51,iron)
  block(x+.72,1.64,z,2.13,.85,1.49,paint)
  block(x-.88,2.16,z,1.53,1.77,1.77,glass,8)
  block(x-.88,3.11,z,1.94,.22,2.11,ivory)
  for(const j of [-1,1]){
   for(const k of [-1,1])block(x-.88+k*.77,2.16,z+j*.89,.11,1.84,.11,paint)
   block(x-.88,1.99,z+j*1.14,1.99,.19,.71,paint)
   for(const k of [-1,1]){
    const w=k<0?1.67:1.02
    for(let n=0;n<16;n++){
     const a=n*Math.PI/8
     block(x+.14+k*1.14+w*.493*Math.cos(a),.36+w*.5+w*.493*Math.sin(a),z+j*1.07,.088,.115,.551,0x252624,0,a)
    }
    for(const [off,diam,t,c] of [[1.07,w,.52,iron],[1.36,w*.62,.12,straw],[1.44,w*.29,.16,oak]])
     part(x+.14+k*1.14,.36+w*.5,z+j*off,diam,t,diam,c,drum,0,Math.PI/2)
   }
   block(x+1.84,1.86,z+j*.55,.19,.23,.29,ivory)
  }
  for(const side of [-1,1]){
   block(x+.827,1.847,z+side*.761,1.76,.087,.033,0xe9bc64)
   for(let k=0;k<8;k++)block(x+1.015+k*.092,1.533,z+side*.765,.037,.393,.057,iron,7,-.18)
   block(x-.88,2.739,z+side*.901,1.49,.053,.067,iron,7)
   block(x-.319,2.32,z+side*.929,.197,.048,.084,iron)
   block(x-.088,2.873,z+side*1.071,.083,.075,.431,iron)
   block(x-.054,2.708,z+side*1.254,.153,.272,.103,iron,7)
   for(let k=0;k<6;k++){
    const t=k*Math.PI/3
    part(x-1+.323*Math.cos(t),1.19+.323*Math.sin(t),z+side*1.449,.07,.083,.07,iron,drum,0,Math.PI/2)
   }
   for(let k=0;k<2;k++)block(x+.129,.73+k*.318,z+side*.831,.498,.061,.37,iron,7)
  }
  block(x-.88,3.225,z,1.73,.044,1.96,0xb4aa92)
  block(x-.88,3.256,z,.93,.039,1.04,glass,8)
  round(x-1.401,3.354,z-.58,.198,.21,0xe19e24)
  block(x+1.81,1.52,z,.091,.67,.77,iron)
  for(let j=0;j<4;j++)block(x+1.88,1.31+j*.13,z,.06,.041,.69,ivory)
  round(x+.62,2.64,z-.46,.15,1.31,iron)
 }
 function pasture(){
  // Open-sided, timber-framed feeding shelter.
  for(const x of [3,7.5,12])for(const z of [-11.6,-8.1]){
   block(x,2.12,z,.34,3.76,.34,oak)
   block(x,.67,z,.51,.72,.51,0x908271)
   beam(x+(x===12?-.5:.5),3.38,z,1,x===12?-1:1,.21,oak)
  }
  for(const j of [-1,1]){
   block(7.5,3.95,-9.85+j*1.75,9.36,.28,.31,oak)
   block(7.5,4.6,-9.85+j*1.3,10.84,.25,2.99,slate,slates,0,j*.44)
   for(let k=0;k<3;k++){
    block(5.36+k*2.17,.91,-9.74+j*.71,.17,1.39,.17,honey)
    block(7.5,.67+j*.24,-9.74+j*.71,8.47,.19,.14,oak)
   }
  }
  for(let j=0;j<11;j++)part(3.77+j*.74,1.05,-9.74,1.13,.81+r()*.52,1.52,straw,tuft)
  block(6,.73,-5.23,6.13,.66,1.92,0x776857)
  block(6,1.08,-5.23,5.87,.12,1.64,0x437674)
  for(let j=0;j<23;j++)block(3.43+r()*5.17,1.144,-5.8+r()*1.14,.11+r()*.41,.006,.023,j%3?0x6c9d97:0xd9cdad,0,0,0,r()*.51)
  for(let j=0;j<6;j++){
   const u=3.13+1.144*j
   block(u,.73,-4.254,.058,.685,.032,iron,7)
   block(u,.884,-4.224,.048,.063,.036,honey)
  }
  for(const s of [-1,1])block(6+s*3.08,1.17,-5.23,.16,.23,1.98,0xaca08a)
  for(const s of [-1,1])block(6,1.17,-5.23+s*.91,6.31,.23,.16,ivory)
  tree(13.74,-2.28,6.05)
 }
}
