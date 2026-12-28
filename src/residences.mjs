import * as T from 'three'
import {flags,boards,plaster,slates,masonry} from './oldtown.mjs'

const cube=new T.BoxGeometry(),post=new T.CylinderGeometry(.5,.5,1,10)
const bush=new T.IcosahedronGeometry(.5,0),roofTip=new T.ConeGeometry(.5,1,8,1,false,Math.PI/8)
const eight=new T.CylinderGeometry(.5,.5,1,8,1,false,Math.PI/8)
const gable=new T.ExtrudeGeometry(new T.Shape().moveTo(-.5,0).lineTo(.5,0).lineTo(0,1).closePath(),{depth:1,bevelEnabled:false}).translate(0,0,-.5)
const base=0xa4927b,ivory=0xffeccc,iron=0x243131,oak=0x69422b,brass=0xd1a359,green=0x527043
const metal=7,glass=12,lit=13,bulb=11,glassTint=0x425d67
const roundel=new T.CylinderGeometry(.5,.5,1,20),shrub=new T.IcosahedronGeometry(.5,1)

// Inset the four roof planes at the top, keeping the eaves the full width.
function hipped(top){
 const p=[],uv=[]
 for(let i=0;i<4;i++){
  const corners=[[-1,1],[1,1],[1,-1],[-1,-1]]
  for(const [j,h] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
   const [x,z]=corners[(i+j)%4],s=h?top*.5:.5
   p.push(x*s,h,z*s);uv.push(.5+(2*j-1)*s,h)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals()
 return g
}
const mansard=hipped(.79),cap=hipped(.24)
const palettes=[
 [0xf1d4a7,0xab4627,0x326550],[0xe9c198,0x396566,0x632e28],
 [0xe7dfc9,0x344760,0x325266],[0xc8ceba,0x51414d,0x285c5b]
]
export function residence(id,v,part,kit,tree,rng){
 const flat=id==='flat',level=Math.floor(v/4),style=v%4
 const [wall,slate,paint]=palettes[style],stories=(flat?4:2)+level
 const w=flat?13.46:11.54,d=flat?9.8:8.81,z=-.84,front=z+d/2,H=3.52*stories+.65
 const round=style===1||flat&&style===2,bay=style===2||style===3
 const box=(x,y,z,w,h,d,c,m=0,ry=0,rz=0,rx=0)=>part(x,y,z,w,h,d,c,cube,rz,rx,ry,m)
 const column=(x,y,z,w,h,c,g=post,m=0)=>part(x,y,z,w,h,w,c,g,0,0,0,m)
 const levels=Array.from({length:stories},(_,i)=>i)
 const sides=[-1,1]
 function basket(x,y,z,s=1){
  box(x,y,z,1.73,.28,.449,0x744935,boards)
  for(let i=-3;i<=3;i++){
   const u=x+i*.235
   part(u,y+.19+rng()*.14,z,.54,.48,.48,i%2?green:0x43592c,bush)
   part(u,y+.36+rng()*.14,z+.128*s,.263,.249,.237,i%3?0xba3438:0xf7c950,bush)
  }
 }
 function window(x,y,z,ang,width=1.6,h=2.26,trim=true){
  const face=(u,v,p,w,h,d,c,m=0)=>box(x+u*Math.cos(ang)+p*Math.sin(ang),y+v,z+p*Math.cos(ang)-u*Math.sin(ang),w,h,d,c,m,ang)
  const glow=rng()<.29
  face(0,0,.051,width+.34,h+.29,.17,ivory)
  face(0,0,.154,width+.07,h+.09,.117,iron)
  face(0,0,.226,width-.11,h-.079,.068,glow?0xb37636:0x496571,glow?lit:glass)
  face(0,0,.299,.071,h,.096,ivory)
  face(0,h*.196,.293,width,.091,.085,ivory)
  for(const side of sides){
   face(side*(width/2+.086),0,.17,.078,h+.028,.071,base)
   if(trim)face(side*(width/2+.085),h/2-.09,.245,.174,.233,.157,ivory)
  }
  face(0,-h/2-.14,.195,width+.57,.159,.512,ivory)
  if(trim){
   face(0,h/2+.16,.173,width+.47,.24,.448,base)
   face(0,h/2+.31,.21,width+.69,.122,.565,ivory)
   face(0,h/2+.14,.412,.313,.347,.16,ivory)
  }
 }
 function rail(x,y,z,w,s){
  box(x,y,z+s*.581,w,.19,1.41,ivory)
  if(s===1){
   if(w>4)for(const j of sides)basket(j*2.13,y+.87,z+1.361)
   else basket(0,y+.887,z+1.38)
   for(const k of sides){
    const x=k*(w/2-.364)
    part(x,y+.612,z+1.281,.432,.432,.065,brass,cube,.785,0,0,metal)
    part(x,y+.612,z+1.33,.295,.295,.056,iron,cube,.785,0,0,metal)
   }
  }
  const n=Math.ceil(w/.274)
  for(let i=0;i<=n;i++)box(x+w*(i/n-.5),y+.63,z+s*1.23,.057,1.072,.066,iron,metal)
  for(let j of [.26,.94,1.139])box(x,y+j,z+s*1.23,w+.08,.081,.091,j>1?brass:iron,metal)
  for(let i of sides){
   const u=x+i*w/2
   for(let j of [.23,.97,1.13])box(u,y+j,z+s*.641,.089,.087,1.2,iron)
   box(u-i*.321,y-.298,z+s*.474,.192,.67,.861,base,0,0,0,s*.59)
   for(let j=0;j<4;j++)box(u,y+.67,z+s*(.27+j*.254),.068,.956,.068,iron)
  }
 }
 function dormer(x,f,s){
  const y=H+1.938
  box(x,y,f-s*(style===0?1.45:.82),1.69,2.28,style===0?3.12:1.88,slate,slates)
  box(x,y,f+s*.13,1.56,1.98,.16,ivory)
  box(x,y,f+s*.22,1.19,1.57,.08,0x35495a,rng()<.16?lit:glass)
  box(x,y,f+s*.27,.084,1.62,.096,ivory)
  box(x,y+.26,f+s*.27,1.22,.086,.089,ivory)
  part(x,y+.97,f-s*.69,2.1,.79,2.13,ivory,gable)
  for(let j of sides)box(x+j*.55,y+1.4,f-s*.67,1.42,.129,2.35,slate,metal,0,-j*.628)
  // Scrolled pediment with a circular attic vent and metal flashing.
  box(x,y+.987,f+s*.41,2.174,.124,.141,base)
  for(const [size,c,off] of [[.485,paint,.404],[.32,brass,.442],[.208,iron,.479]])
   part(x,y+1.277,f+s*off,size,.07,size,c,post,0,Math.PI/2,0,metal)
  for(const k of sides)box(x+k*.824,y,f+s*.21,.111,1.935,.148,base)
  box(x,y-.94,f+s*.2,1.99,.122,.43,base)
 }
 function oriel(x,s,turret){
  const face=z+s*d/2
  const width=flat?3.93:3.71,mid=face-.12*s
  column(x,H*.5,mid,width,H,wall,eight,plaster)
  for(let j=0;j<=stories;j++)column(x,.68+j*3.52,mid,width+.32,.304,ivory,eight)
  for(const i of levels)for(const k of [-1,0,1]){
   const a=(s<0?Math.PI:0)+k*Math.PI/4
   window(x+width*.455*Math.sin(a),2.36+i*3.52,mid+width*.455*Math.cos(a),a,1.023,2.26,false)
  }
  const rise=turret?6.09:2.06
  column(x,H+.45,mid,width+.73,.079,brass,eight,metal)
  if(turret)for(const t of [.29,.639,.86])
   column(x,H+.54+rise*t,mid,(width+.72)*(1-t)+.103,.111,0x987444,eight,metal)
  column(x,H+.33,mid,width+.66,.246,iron,eight)
  column(x,H+.54+rise/2,mid,width+.72,rise,slate,roofTip,slates)
  for(let j=0;j<8;j++){
   const a=(j+.5)*Math.PI/4,rad=width*.25+.18
   part(x+Math.sin(a)*rad,H+.54+rise/2,mid+Math.cos(a)*rad,.089,Math.hypot(rad*2,rise),.086,0x837863,cube,0,-Math.atan2(rad*2,rise),a,metal)
  }
  if(turret){
   column(x,H+rise+.83,mid,.099,1.84,brass)
   column(x,H+rise+.98,mid,.396,.416,brass,bush)
  }
 }
 box(0,.125,0,15.96,.25,15.96,0xb4a893,flags)
 box(0,H/2,z,w,H,d,style===2?0xad5940:wall,style===2?masonry:plaster)
 box(0,2.06,z,w+.13,4.12,d+.11,0xc8b99f,flags)
 for(const j of levels){
  const y=.61+j*3.52
  box(0,y,z,w+.31,.31,d+.37,j?ivory:base)
  if(j===1||j===stories-1)box(0,y-.21,z,w+.6,.122,d+.64,base)
 }
 for(let s of sides){
  const f=z+s*d/2
  for(let k of sides){
   const x=k*(w*.5-.21)
   for(let y=.68;y<H-.12;y+=.64)box(x,y,f,.816,.599,.573,ivory)
   column(x+k*.46,H*.5,f-s*.22,.123,H,0x75634b,post,metal)
  }
  for(const i of levels){
   const y=2.39+i*3.52,n=flat?5:3
   for(let j=0;j<n;j++){
    const u=j-(n-1)/2,x=u*(flat?2.485:3.485)
    if(!u&&!i&&s===1)continue
    if(s===1&&(u===(flat?-2:-1)&&(round||bay)||u===(flat?2:1)&&style===3))continue
    window(x,y,f,s===1?0:Math.PI,flat?1.423:1.712,2.267,i!==0)
    if(u&&i===0||i===stories-1&&i>1&&rng()>.47)basket(x,y-1.12,f+s*.613,s)
    if(!flat&&style===0&&u)for(let k of sides){
     box(x+k*1.226,y,f+s*.169,.36,2.361,.197,paint,boards)
     for(let l=-4;l<=4;l++)box(x+k*1.226,y+l*.236,f+s*.28,.327,.099,.078,paint,0,0,0,s*.34)
    }
   }
   if(i===1||i===stories-1&&i>2)rail(0,y-1.431,f,flat?7.34:3.018,s)
   for(let k of [-1,0,1])window(w*.5*s,y,z+k*2.59,s*Math.PI/2,1.426,2.167,false)
  }
 }
 for(let j=0;j<3;j++)box(0,H+j*.179,z,w+.48+j*.317,.201,d+.48+j*.317,j===1?base:ivory)
 for(let s of sides)for(let j=-5;j<=5;j++)box(j*(w-.18)/10,H-.246,z+s*(d/2+.16),.256,.366,.471,ivory)
 const span=w+1.13,depth=d+1.11
 // Each street elevation has a different skyline at normal play distance.
 const ridge=H+5.144
 if(style===0){
  // Terracotta saddle roof with a capped ridge and exposed end gables.
  const rise=5.12,slope=Math.atan2(rise,depth*.5)
  part(0,H+.438,z,d,rise,w,wall,gable,0,0,Math.PI/2,plaster)
  for(const s of sides){
   const len=Math.hypot(depth*.5,rise)+.2
   box(0,H+.43+rise*.5,z+s*depth*.25,span,.203,len,slate,slates,0,0,s*slope)
   for(const k of sides)box(k*(span/2-.09),H+.45+rise*.5,z+s*depth*.25,.172,.315,len,ivory,0,0,0,s*slope)
   for(let j=0;j<8;j++){
    const t=(j+.5)/8
    box(0,H+.514+rise*t,z+s*depth*.5*(1-t),span-.21,.105,.138,0x983b25,0,0,0,s*slope)
   }
   window(s*w*.5,H+2.24,z,s*Math.PI/2,1.13,1.72,false)
  }
  part(0,H+.44+rise,z,.333,span+.17,.333,0x9f4832,post,Math.PI/2)
 }else{
  part(0,H+.439,z,span,3.24,depth,slate,mansard,0,0,0,slates)
  box(0,H+3.736,z,span*.806,.171,depth*.81,iron,metal)
  part(0,H+3.792,z,span*.797,1.344,depth*.8,slate,cap,0,0,0,slates)
  box(0,ridge,z,span*.195,.197,depth*.2,slate,metal)
  if(style===3){
   // A copper-framed ridge lantern over the stairwell.
   box(0,ridge+.23,z,3.57,.88,2.32,glassTint,glass)
   for(const s of sides){
    for(let k=-2;k<=2;k++)box(k*.86,ridge+.25,z+1.17*s,.09,.94,.11,iron,metal)
    box(0,ridge+.85,z+s*.61,3.95,.16,1.4,0x53766a,metal,0,0,s*.394)
   }
   box(0,ridge+1.16,z,4.15,.144,.13,brass,metal)
  }else for(const j of sides){
   box(0,ridge+.107,z+j*.62,span*.261,.117,.153,iron,metal)
   for(let k=-4;k<=4;k++){
    const x=k*span*.03
    box(x,ridge+.283,z+j*.62,.055,.47,.063,iron,metal)
    if(!(k%2))part(x,ridge+.552,z+j*.62,.114,.164,.114,brass,bush)
   }
   box(0,ridge+.43,z+j*.62,span*.256,.074,.093,iron,metal)
  }
 }
 if(style===0||style===2){
  const F=front+.444
  const width=flat?3.82:3.578
  const face=style===2?0x984f37:wall
  box(0,H+1.786,F-.758,width,2.78,1.76,face,style===2?masonry:plaster)
  if(style===2){
   for(let j=0;j<5;j++){
    const w=width-.57*j,y=H+3.4+.52*j
    box(0,y,F-.18,w,.57,.68,face,masonry)
    box(0,y+.245,F-.148,w+.17,.109,.783,ivory)
   }
   for(const s of sides)for(const v of [1.21,1.67])
    box(s*v,H+1.95,F+.173,.138,2.97,.147,ivory)
   column(0,H+5.99,F,.21,.59,iron)
   column(0,H+6.37,F,.377,.43,brass,bush)
  }else{
   part(0,H+3.16,F-.694,width,1.764,1.61,wall,gable,0,0,0,plaster)
   for(const s of sides){
    box(s*.945,H+4.04,F-.961,2.992,.24,2.89,slate,slates,0,-s*.736)
    box(s*.945,H+4.04,F+.47,3.012,.253,.2,ivory,0,0,-s*.736)
   }
  }
  for(const s of sides)window(.632*s,H+1.95,F+.17,0,.947,1.846,false)
  box(0,H+.807,F+.312,3.18,.14,.518,ivory)
  // Bull's-eye with a cast cross mullion.
  const yc=H+3.87
  for(const [depth,r,c] of [[.31,1.158,ivory],[.4,.904,iron],[.44,.76,glassTint]])
   part(0,yc,F+depth,r,.224,r,c,roundel,0,Math.PI/2)
  box(0,yc,F+.576,.781,.071,.077,brass)
  box(0,yc,F+.578,.074,.764,.078,brass)
 }

 for(let s of sides){
  for(let i of [-1,0,1]){
   if(s===1&&(!i&&(style===0||style===2)||i===1&&style===3||i===-1&&(round||bay)))continue
   dormer(i*w*.29,z+s*(d*.5+(style===0?-.389:.436)),s)
  }
  if(style!==0)for(let i of [-1,1]){
   const u=i*span*.448,v=s*depth*.447
   part(u,H+2.052,z+v,.14,Math.hypot(3.24,w*.106,d*.106),.138,0x756c5c,cube,0,-Math.atan2(Math.hypot(w,d)*.106,3.24),Math.atan2(u,v),metal)
  }
  const x=s*(w/2-1.94)
  box(x,H+3.737,z-.83,1.163,3.869,1.676,0x935039,masonry)
  box(x,H+5.352,z-.83,1.274,.154,1.81,base)
  box(x,H+4.36,z-.83,1.321,.138,1.823,iron,metal)
  box(x,H+5.7,z-.83,1.445,.34,1.883,ivory)
  for(let k of [-1,1]){
   column(x,H+6.32,z-.83+k*.396,.458,1,0x733117)
   column(x,H+6.515,z-.83+k*.396,.526,.098,0xb45a32)
   column(x,H+6.746,z-.83+k*.396,.607,.188,0x3a3028)
  }
 }
 if(round||bay)oriel(flat?-4.84:-3.58,1,round)
 if(style===3)oriel(flat?4.84:3.58,1,false)
 // Recessed double door, glazed fanlight and cast iron canopy.
 for(let j=0;j<3;j++)box(0,.353+j*.162,front+1.29-j*.345,3.446-j*.231,.181,1.68-.3*j,base,flags)
 kit.arch(0,.64,front+.148,2.587,3.26,ivory)
 kit.arch(0,.64,front+.288,2.171,3.05,iron)
 kit.arch(0,.64,front+.398,1.982,2.942,0xe4a45c)
 for(let k of sides){
  box(k*.476,1.858,front+.58,.971,2.403,.184,paint,boards)
  box(k*.474,2.322,front+.695,.651,1.122,.1,0xb58039,lit)
  box(k*.169,1.556,front+.727,.096,.387,.123,brass)
  column(k*1.375,2.41,front+1.597,.128,3.559,iron)
  column(k*1.375,1.04,front+1.597,.29,.798,base)
  box(k*1.375,3.189,front+1.597,.26,.377,.26,0xffbf46,bulb)
  for(const j of [-1,1])column(k*1.375,3.19+j*.231,front+1.597,.429,.116,iron)
  for(let j of [-1,1]){
   box(k*.474,2.331+j*.207,front+.759,.658,.037,.05,brass,metal)
   box(k*.474+j*.117,2.331,front+.755,.035,1.097,.05,brass,metal)
  }
  box(k*.481,1.131,front+.691,.59,.568,.078,oak,boards)
 }
 box(0,3.9,front+.957,3.219,.116,1.88,0x578483,metal,0,0,.14)
 for(let j=-2;j<=2;j++)box(j*.756,3.99,front+.956,.078,.094,1.912,iron,metal,0,0,.14)
 for(let s of sides){
  box(s*4.715,.36,6.37,5.36,.29,1.95,base)
  box(s*4.715,.47,6.37,5.05,.19,1.717,0x52652a)
  for(let j=0;j<17;j++){
   const x=s*(2.49+j*.269)
   part(x,.798,6.72,.732,.51+rng()*.574,.756,green,bush)
   part(x,1.149+rng()*.25,6.74,.367,.312,.323,j%2?0xd74447:0xffb647,bush)
  }
  for(let v of [2.119,7.08]){
   box(s*v,.96,7.394,.412,1.529,.416,base)
   box(s*v,1.796,7.394,.563,.18,.57,ivory)
   column(s*v,2,7.394,.331,.373,brass,bush)
  }
  for(let i=0;i<18;i++){
   const x=s*(2.44+i*.25)
   box(x,.994,7.41,.062,1.244,.074,iron)
   part(x,1.686,7.41,.132,.211,.129,i%3?iron:brass,bush,0,0,0,metal)
  }
  for(let y of [.572,1.45])box(s*4.61,y,7.411,4.81,.098,.11,iron)
 }
 if(style===0||flat){
  for(let s of sides){
   const x=s*(flat?5.06:3.66)
   if(s===-1&&(round||bay)||s===1&&style===3)continue
   for(let j=-3;j<=3;j++){
    const u=x+j*.348,c=j%2?ivory:paint
    box(u,3.55,front+.686,.353,.105,1.137,c,0,0,0,.323)
    box(u,3.203,front+1.201,.352,.36,.096,c)
   }
  }
 }
 // Cast rain gutters and straps at each corner.
 for(const s of sides){
  const edge=z+s*(depth*.5+.026)
  part(0,H+.412,edge,.162,span,.162,0x525046,post,Math.PI/2,0,0,metal)
  for(const k of sides){
   const x=k*(w/2+.25)
   for(let j=1;j<=stories;j++)column(x,j*3.52-.27,z+s*(d/2-.22),.18,.148,brass)
   for(const y of [.77,1.094,1.432])box(x-k*.46,y,z+s*(d*.5+.283),.862,.094,.057,base)
  }
 }
 // Copper canopy fascia, fluted posts and triangular wall brackets.
 box(0,3.762,front+1.91,3.36,.172,.114,iron,metal)
 box(0,3.81,front+1.983,3.38,.043,.068,brass,metal)
 for(const s of sides){
  column(s*1.375,3.684,front+1.597,.336,.21,brass)
  box(s*1.375,3.325,front+.967,.121,1.42,.14,iron,metal,0,0,.86)
  for(const h of [1.48,2.83])column(s*1.375,h,front+1.597,.215,.111,brass)
  // A pair of courtyard urns.
  const u=s*1.805
  column(u,.516,front+1.584,.557,.5,0x864125,eight)
  column(u,.765,front+1.584,.669,.132,0xbd6940,eight)
  part(u,1.151,front+1.584,.912,1.15,.94,0x345327,shrub)
  for(let k=0;k<6;k++){
   const a=k*2.4
   part(u+Math.sin(a)*.28,1.336+.245*Math.cos(a*3),front+1.584+Math.cos(a)*.295,.25,.235,.236,k%2?0xf4c074:0xb72f2c,bush)
  }
 }
 if(style===1||style===3){
  // Narrow ornamental ridge over the entrance.
  for(let j=0;j<9;j++){
   const a=Math.PI*j/8
   box(Math.cos(a)*.513,H+2.81+Math.sin(a)*.426,front+.829,.23,.17,.216,ivory,0,0,a-Math.PI/2)
  }
 }
 // Ivy grows on one corner, leaving the windows and doors visible.
 if(style!==3){
  const s=style===2?-1:1,ymax=Math.min(H-.4,style===2?5.36:8.27)
  const phase=style*2.2
  for(let i=0;i<48;i++){
   const t=i/48,y=.612+ymax*t
   const x=s*(w/2-.403+.17*Math.sin(y*1.7+phase))
   const width=(1-.55*t)*(.34+.55*(.5+.5*Math.sin(i*.99)))
   for(const k of [-1,1]){
    const q=i*7.14+k*12.82
    const col=[0x355027,0x52743c,0x749344,0x486433][(i+(k+1))%4]
    part(x+Math.sin(q)*width*.66,y,front+.372+.17*Math.cos(q*2),width,.52,.418,col,bush,q)
   }
   if(i%4===0)part(x-.14,y,front+.613,.196,.162,.173,style===1?0xe6a2a0:ivory,bush)
  }
 }

 if(!flat)tree(style%2?6.91:-6.91,-3.52,5.11+level*.79)
}
