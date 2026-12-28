const deposits=[[-412,91,-438,96],[-112,202,-138,206],[133,-83,154,-77],[275,-106,255,-107],[556,-81,561,-56],[-237,-191,-257,-188],[180,116,193,137],[-392,-149,-370,-149],[426,143,402,146],[-555,-231,-579,-227],[528,152,550,150],[-135,293,-160,290],[395,-287,419,-287]]

const previous=[[-499,128,'曙光主城'],[-162,130,'云谷'],[85,-23,'赤河关'],[212,-143,'长桥镇'],[498,-137,'天枢主城'],[-198,-166,'北岭矿区'],[234,159,'南湾矿区'],[-398,-208,'松岭机场'],[399,211,'东港补给站'],[-512,-210,'雪松哨站'],[505,178,'海角船坞'],[-205,272,'南线车站'],[360,-260,'霜山要塞']]
const oldFarms=[
 [-376,139,44,73,.14],[-319,124,42,69,.08],[-305,206,62,34,-.22],[-270,52,74,42,.36],[-203,40,48,58,.36],
 [-445,49,58,61,.17],[-535,26,68,49,-.26],[-574,164,52,78,.21],[-466,246,62,47,.23],[-563,230,75,34,.21],
 [-479,-85,42,67,.25],[-421,-67,59,53,-.23],[-559,-174,86,45,.24],[-257,-187,53,47,.18],
 [312,-156,55,70,-.24],[374,-142,42,64,-.24],[399,-198,46,42,.25],[488,-25,91,64,.3],
 [400,144,63,44,.21],[223,63,91,54,.14],[107,196,65,41,-.16],[161,93,53,73,-.15],[304,154,50,61,-.22],
 [561,99,63,54,.31],[470,96,52,66,.3],[378,-36,56,57,-.23],[177,-54,36,48,-.19]]
export const tracks=[[-347,-347],[-341,-266],[-328,-182],[-335,-93],[-321,-32],[-288,16],[-288,142],[-310,190],[-310,249],[-246,340]]
const oldTrenches=[[-392,164,.22],[-387,82,-.25],[-108,26,.14],[137,15,-.22],[308,-108,-.3],[-495,-42,.18],[515,43,.3]]
const houses=[
 [-357,138,12,10,8],[-339,135,10,9,7],[-320,139,11,12,8],[-303,154,10,9,6],[-358,96,11,10,7],[-310,75,9,9,6],[-388,108,10,8,6],[-384,147,9,10,8],
 [-463,24,13,10,6],[-443,22,10,10,7],[-461,43,9,12,8],[-488,-214,9,9,6],[-540,-209,10,11,7],
 [-580,79,12,9,8],[-561,82,9,13,9],[-227,249,9,9,8],[-200,245,12,10,9],[-173,254,8,9,7],
 [307,-117,12,9,9],[343,-116,9,11,7],[363,-118,12,10,8],[329,-170,11,10,8],[383,-164,12,11,8],
 [443,196,9,9,6],[465,162,11,11,8],[497,147,9,12,7],[482,160,10,8,7],[541,173,10,10,9],
 [336,-266,11,10,7],[554,38,11,12,9],[541,43,9,10,7],[506,51,12,12,8],[117,136,12,10,7],[97,132,9,10,6],
 [-202,101,10,9,7],[-171,101,10,10,13],[-156,100,12,10,11],[-137,105,12,11,6],[-131,126,9,14,8],[-154,176,14,10,8],[-130,177,10,10,12],[-201,162,10,12,13],
 [111,-25,9,10,14],[104,-49,10,14,11],[123,-47,11,13,7],[71,23,12,11,8],[91,24,10,10,7],
 [209,-179,12,13,21],[227,-177,12,15,28],[245,-176,13,12,15],[246,-151,13,13,19],[208,-91,9,10,11],[224,-97,12,13,13],[166,-174,9,14,21],[164,-194,12,12,14],
 [-188,-196,14,8,9],[-218,-194,10,9,7],[245,132,14,9,9],[259,158,10,12,8],
 [-365,-214,11,10,12],[-377,-240,12,9,8],[432,207,15,12,11],[423,176,12,9,8],
 [-367,68,9,11,10],[-348,61,9,10,8],[368,-201,11,13,14],[350,-199,11,12,8]]
const oldProps=[[-321,90,8,14],[318,-175,7,13],[-298,65,6,32],[-282,68,3,35],[-288,92,3,21],[498,232,10,16],[-142,-190,17,19],[289,159,16,21],[-407,-240,21,9],[421,251,34,11],[-466,77,10,7],[546,-157,10,7]]
function hash(x,z){let n=Math.imul(x,786433)+Math.imul(z,1492751)|0;n=Math.imul(n^(n>>>15),0x85ebca6b);return ((n^n>>>13)>>>0)/4294967296}
export function noise(x,z){
 let a=Math.floor(x),b=Math.floor(z),t=x-a,u=z-b
 t=t*t*(3-2*t);u=u*u*(3-2*u)
 return (hash(a,b)*(1-t)+hash(a+1,b)*t)*(1-u)+(hash(a,b+1)*(1-t)+hash(a+1,b+1)*t)*u
}
export function rng(s){return ()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)}
export const ramp=(lo,hi,x)=>{let t=Math.max(0,Math.min(1,(x-lo)/(hi-lo)));return t*t*(3-2*t)}
const basins=[
 [-1440,-786,250,92,.72],[-1260,-633,132,190,-.46],[-1130,-530,183,72,.21],[-1614,-962,155,58,.83],
 [-560,-840,92,150,.4],[-479,-978,130,47,-.66],[222,-922,154,64,.1],[405,-857,107,46,.73],
 [933,-668,260,123,-.56],[1168,-872,153,89,-.77],[864,-531,95,67,.3],
 [1577,-484,114,185,-.05],[1630,-259,127,129,-.18],[1784,-199,105,59,-.24],
 [-1814,-158,101,253,.4],[-1695,-329,65,128,.6],[-1482,142,165,92,-.42],[-1292,111,114,42,.54],
 [-1150,192,145,65,.32],[-1001,230,65,41,.8],[-1510,285,105,161,.16],[-1524,503,141,106,.2],
 [-1267,792,215,120,-.61],[-1103,665,142,72,-.4],[-930,655,82,59,.2],[-701,877,106,58,-.49],
 [1206,245,147,68,.36],[1415,362,111,43,.72],[1577,631,188,66,-.5],[1722,548,104,54,.32],
 [734,1026,224,149,-.38],[480,1165,264,171,-.52],[418,1238,352,134,0],[976,882,182,103,-.62],
 [964,732,65,169,.12],[690,814,52,105,.55],[126,1073,153,94,.52],[-29,988,106,66,.4],
 [-245,660,115,73,-.45],[-156,534,57,130,.42]
].map(([x,z,w,h,a])=>[x,z,w,h,Math.cos(a),Math.sin(a),Math.max(w,h)+112])
const basinGrid=new Map()
for(let item of basins){
 let [x,z,,,,,d]=item
 for(let i=Math.floor((x-d)/192);i<=Math.floor((x+d)/192);i++)
 for(let j=Math.floor((z-d)/192);j<=Math.floor((z+d)/192);j++){
 let id=i+j*64
 if(!basinGrid.has(id))basinGrid.set(id,[])
 basinGrid.get(id).push(item)
 }
}
export function wildShore(x,z){
 let list=basinGrid.get(Math.floor(x/192)+Math.floor(z/192)*64)
 if(!list)return 100
 let u=x+73*(noise(x/97,z/97)-.5)+28*(noise(x/28,z/31)-.5)
 let v=z+68*(noise(z/93,x/88)-.5)+24*(noise(z/29,x/23)-.5)
 let b=100
 for(let [a,d,w,h,c,s] of list){
 let i=u-a,j=v-d
 b=Math.min(b,(Math.sqrt(((i*c+j*s)/w)**2+((j*c-i*s)/h)**2)-1)*Math.min(w,h))
 }
 return b+(noise(x/11,z/11)-.5)*10
}
// All elevation, navigation cells and water share a 3.5-unit lattice.
export const X=2520,Z=1512,N=1441,M=865,step=3.5
export const bridges=[-553,0,546,-1085,1106], cross=z=>bridges.reduce((a,b)=>Math.abs(a-z)<Math.abs(b-z)?a:b)
export const river=z=>174*Math.sin(z/239)+72*Math.sin(z/96)+21*Math.sin(z/41)
export function width(z){
 let d=Math.abs(z-cross(z))
 return 21+ramp(15,115,d)*(17+12*Math.sin(z/58)+8*Math.sin(z/17)+70*Math.exp(-(((z-819)/97)**2))+48*Math.exp(-(((z+816)/109)**2)))
}
export const locations=[[-1900,496,'曙光主城'],[-1080,210,'云谷'],[226,-60,'赤河关'],[1060,-355,'长桥镇'],[1900,-580,'天枢主城'],[-785,-626,'北岭矿区'],[835,663,'南湾矿区'],[-1620,-440,'松岭机场'],[1838,891,'东港补给站'],[-2060,-1040,'雪松哨站'],[1944,858,'海角船坞'],[-1200,1100,'南线车站'],[1200,-1120,'霜山要塞']]
export const delta=locations.map(([x,z],i)=>[x-previous[i][0],z-previous[i][1]])
export function shift(i,x,z){return [x+delta[i][0],z+delta[i][1]]}
export const fields=deposits.map(([x,z,a,b],i)=>[...shift(i,x,z),...shift(i,a,b)])
export function townAt(x,z){
 let ix=0,best=Infinity
 previous.forEach(([a,b],i)=>{let d=(x-a)**2+(z-b)**2;if(d<best){ix=i;best=d}})
 return ix
}
export const towns=houses.map(([x,z,...etc])=>[...shift(townAt(x,z),x,z),...etc])
export const props=oldProps.map(([x,z,...etc],j)=>[...shift([1,3,1,1,1,10,5,6,7,8,0,4][j],x,z),...etc])
export const farms=oldFarms.map(([x,z,...etc])=>[...shift(townAt(x,z),x,z),...etc])
export const trenches=oldTrenches.map(([x,z,t])=>[...shift(townAt(x,z),x,z),t])
const across=z=>[[river(z)-110,z],[river(z)+110,z]]
export const roads=[
 [[-2400,579],[-2176,496],[-1780,496],[-1580,386],[-1430,388],[-1260,244],[-1080,232],[-815,177],[-644,42],[-325,76],...across(0),[212,-30],[411,-82],[586,-216],[887,-230],[1045,-328],[1270,-300],[1537,-501],[1780,-580],[2090,-580],[2420,-403]],
 [[-2360,-883],[-2080,-1020],[-1850,-992],[-1600,-1145],[-1260,-1124],[-854,-1220],[-601,-1072],...across(-1085),[472,-1160],[569,-1078],[902,-1199],[1199,-1096],[1590,-1115],[1834,-980],[2162,-1067],[2377,-933]],
 [[-2370,-316],[-1997,-540],[-1800,-521],[-1620,-418],[-1247,-433],[-1011,-600],[-766,-600],[-542,-553],...across(-553),[184,-638],[580,-501],[815,-509],[1060,-334],[1316,-545],[1510,-696],[1817,-580]],
 [[-1821,496],[-1586,670],[-1295,717],[-1070,600],[-752,526],[-544,639],[-110,546],...across(546),[489,634],[832,690],[1192,549],[1500,616],[1611,816],[1845,917],[1928,880],[1963,869],[2273,713]],
 [[-2360,1155],[-2102,1084],[-1808,1211],[-1500,1052],[-1192,1122],[-1021,1218],[-630,1181],...across(1106),[346,1188],[678,1061],[1126,1124],[1350,996],[1611,816]],
 [[-2080,-1020],[-2166,-805],[-1997,-540],[-2081,-213],[-1960,131],[-1900,496],[-2030,723],[-2102,1084]],
 [[-1600,-1145],[-1518,-737],[-1620,-418],[-1674,-55],[-1471,111],[-1430,388],[-1586,670],[-1500,1052]],
 [[-854,-1220],[-985,-912],[-766,-600],[-952,-307],[-891,-50],[-1080,232],[-1070,600],[-1200,866],[-1192,1122]],
 [[-601,-1072],[-446,-778],[-542,-553],[-392,-254],[-565,-126],[-644,42],[-407,317],[-544,639],[-453,916],[-630,1181]],
 [[569,-1078],[395,-860],[580,-501],[469,-309],[411,-82],[419,260],[489,634],[711,842],[678,1061]],
 [[1199,-1096],[1101,-816],[1316,-545],[1270,-300],[1106,-66],[1164,158],[1001,345],[1192,549],[1116,798],[1126,1124]],
 [[1834,-980],[1900,-580],[1740,-201],[1922,90],[1693,372],[1500,616]],
 [[2162,-1067],[2240,-704],[2090,-580],[2235,-194],[2177,271],[2273,713]],
 [[411,-82],[754,146],[1164,158],[1388,71],[1684,147],[1922,90],[2177,271]],
 [[-2081,-213],[-1674,-55],[-1382,-129],[-1128,-43],[-891,-50]],
 [[-2372,223],[-2176,496],[-2309,806],[-2102,1084]],
 [[-2030,723],[-1808,1211]],[[1001,345],[701,382],[489,634]]]
export const heights=new Float32Array(N*M),banks=new Float32Array(N*M),distRoad=new Float32Array(N*M).fill(400),cover=new Float32Array(N*M),biome=new Float32Array(N*M),edges=new Uint8Array(N*M)
const clearance=new Float32Array(N*M).fill(500)
export const ix=(x,z)=>Math.max(0,Math.min(M-1,Math.round((z+Z)/step)))*N+Math.max(0,Math.min(N-1,Math.round((x+X)/step)))
export const roadDist=(x,z)=>distRoad[ix(x,z)],bank=(x,z)=>banks[ix(x,z)],shore=bank
export const occupied=(x,z)=>!!edges[ix(x,z)]
export const pass=(x,z)=>bank(x,z)>6||Math.abs(cross(z)-z)<8.3&&Math.abs(x-river(cross(z)))<46
export const reserved=(x,z)=>clearance[ix(x,z)]<6||roadDist(x,z)<10
export function hill(x,z){
 let a=Math.max(0,Math.min(N-1.0001,(x+X)/step)),b=Math.max(0,Math.min(M-1.0001,(z+Z)/step))
 let i=Math.floor(a)+Math.floor(b)*N; a%=1;b%=1
 return a+b<=1?heights[i]*(1-a-b)+heights[i+1]*a+heights[i+N]*b:heights[i+1]*(1-b)+heights[i+N]*(1-a)+heights[i+N+1]*(a+b-1)
}
export const elevation=hill
function clearZone(x,z,w,h,obstacle=false){
 let k=ix(x,z)
 for(let j=-Math.ceil((h+75)/step);j<=(h+75)/step;j++)for(let i=-Math.ceil((w+75)/step);i<=(w+75)/step;i++){
 let m=k+i+j*N,a=Math.abs(m%N*step-X-x)-w,b=Math.abs(Math.floor(m/N)*step-Z-z)-h
 clearance[m]=Math.min(clearance[m],Math.max(a,b))
 if(obstacle&&Math.max(a,b)<3)edges[m]=1
 }
}

// Round bends before carving the land so road geometry and passability agree.
function curved(path){
 let result=[path[0]]
 for(let i=1;i<path.length-1;i++){
 let [x,z]=path[i],[u,v]=path[i-1],[a,b]=path[i+1]
 if(Math.abs(x-river(z))<136||locations.some(([cx,cz])=>Math.hypot(x-cx,z-cz)<72)){result.push([x,z]);continue}
 let f=Math.min(.225,65/Math.hypot(u-x,v-z)),g=Math.min(.225,65/Math.hypot(a-x,b-z))
 for(let k=0;k<=8;k++){
 let t=k/8,s=(1-t)**2*f,l=t*t*g
 result.push([x+(u-x)*s+(a-x)*l,z+(v-z)*s+(b-z)*l])
 }
 }
 return [...result,path.at(-1)]
}
for(let i=0;i<roads.length;i++)roads[i]=curved(roads[i])


// Lay out the bell tower village around two lanes and the freight platform.
// Place the lots before terrain carving so navigation and buildings agree.
export const villageLanes=[[-1276,190,-1211,190],[-1250,142,-1250,242],[-1273,211,-1212,211],[-1275,150,-1250,150]]
function alignLots(){
 for(let i=towns.length-1;i>=0;i--){
  const [x,z]=towns[i]
  if(x>=-1276&&x<=-1210&&z>=142&&z<=238)towns.splice(i,1)
 }
 const district=[
  [-1261,139,10,9,7],[-1261,160,9,10,7],[-1263,178,11,9,8],[-1262,201,10,9,7],
  [-1263,222,10,10,9],[-1238,222,11,9,8],[-1222,221,10,9,7],
  [-1238,201,10,10,8],[-1223,201,9,9,7],[-1239,145,10,9,9],
  [-1262,119,11,11,7],[-1238,125,10,10,8]]
 const lots=[...district]
 const sites=[[1164,-1121,7,13],...props,...locations.map(([x,z],i)=>[x,z,i===0||i===4?48:18,i===0||i===4?48:14]),
  ...fields.flatMap(([x,z,u,v])=>[[x,z,10,9],[u,v,10,9]])]
 for(const [x,z,w,d,h] of towns){
  // Test the corners as well as the centre, with room for the overhang.
  function valid(a,b){
   if(sites.some(([u,v,dx,dz])=>Math.abs(u-a)<dx+w*.5+1.4&&Math.abs(v-b)<dz+d*.5+1.4))return false
   if(lots.some(([u,v,dx,dz])=>Math.abs(u-a)<(dx+w)*.5+3&&Math.abs(v-b)<(dz+d)*.5+3))return false
   for(const dx of [-.5,0,.5])for(const dz of [-.5,0,.5])if(roadDist(a+dx*w,b+dz*d)<10)return false
   if(a>1910&&b>873||Math.abs(a-river(b))<width(b)+18)return false
   return true
  }
  for(let j=0;j<=260;j++){
   const u=x+Math.round(Math.sin(j*2.4)*Math.sqrt(j)*2.75)
   const v=z+Math.round(Math.cos(j*2.4)*Math.sqrt(j)*2.75)
   if(valid(u,v)){lots.push([u,v,w,d,h]);break}
  }
 }
 towns.splice(0,towns.length,...lots)
}
function prepare(){
 for(let path of roads)for(let j=1;j<path.length;j++){
 let [a,b]=path[j-1],[c,d]=path[j],u=c-a,v=d-b
 for(let l=Math.max(0,Math.floor((Math.min(b,d)+Z-74)/step));l<M&&l*step-Z<=Math.max(b,d)+74;l++)
 for(let k=Math.max(0,Math.floor((Math.min(a,c)+X-74)/step));k<N&&k*step-X<=Math.max(a,c)+74;k++){
 let x=k*step-X-a,z=l*step-Z-b,t=Math.max(0,Math.min(1,(x*u+z*v)/(u*u+v*v))),i=l*N+k
 distRoad[i]=Math.min(distRoad[i],Math.sqrt((x-t*u)**2+(z-t*v)**2))
 }
 }
 alignLots()
 clearZone(-1245,181,36,62)
 clearZone(-1848,648,91,84) // Southern development area and access road
 for(let [x,z] of locations)clearZone(x,z,90,65)
 for(let [x,z,a,b] of fields){clearZone(x,z,18,17);clearZone(a,b,18,17)}
 for(let [x,z,w,h] of towns)clearZone(x,z,w*.5,h*.5,true)
 for(let [x,z,w,h] of props)clearZone(x,z,w,h,true)
 clearZone(-1214,154,48,78);clearZone(1166,-385,28,30);clearZone(-1620,-475,100,34);clearZone(1855,932,56,25)
 for(let j=0;j<M;j++){
 let z=j*step-Z,r=river(z),w=width(z)
 for(let i=0;i<N;i++){
 let x=i*step-X,k=j*N+i,road=distRoad[k],pad=clearance[k]
 let u=x+118*(noise(x/221,z/240)-.5)+32*(noise(x/52,z/56)-.5),v=z+116*(noise(z/193,x/187)-.5)+26*(noise(z/54,x/51)-.5)
 let n=noise(u/293,v/235)*.61+noise(u/98,v/119)*.26+noise(u/44,v/45)*.13
 let climate=noise(x/411,z/384),snow=ramp(615,1470,-z+(climate-.5)*550),mesa=ramp(770,1980,x+z*.53+430*(climate-.5))*ramp(-500,430,z)
 let coastal=Math.max(1000-u,1160-z+118*Math.sin(x/174)+.38*(1770-x)+.72*(v-z))
 if(x>1830&&z>826)coastal=Math.min(coastal,Math.max(1953-x+5*Math.sin(z/12),884-z+8*Math.sin(x/22)))
 let lake=Math.min(wildShore(x,z),Math.max(-2240-u,Math.sqrt(((u+2170)/218)**2+((v-20)/315)**2)*210-178))
 let dist=Math.min(Math.abs(x-r)-w,Math.max(lake,45-road+24*(noise(x/41,z/61)-.5)+14*(noise(x/23,z/12)-.5),28-pad),Math.max(coastal,34-road+25*(noise(x/61,z/37)-.5)))
 if(x>1880&&x<2090&&z>844)dist=Math.min(dist,Math.max(1953-x+5*Math.sin(z/12),884-z+8*Math.sin(x/22)))
 banks[k]=dist
 let height=0
 if(dist<5)height=Math.max(-25,(dist-5)*.55)
 else{
 let ridge=Math.max(0,1-Math.abs(noise(u/455,v/324)-.52)*4.6)
 let rock=.44+noise(x/65,z/67)*.5+noise(x/20,z/24)*.26+noise(x/8,z/11)*.12
 let mass=ramp(.56,.83,n),spine=ramp(.35,.94,ridge)*ramp(.28,.72,n)
 let mountains=(mass*71+spine*78)*(1+snow*1.18)*rock
 let terrace=(ramp(.60,.68,n)*46+ramp(.71,.76,n)*31+spine*32)*(.86+.32*rock)
 let rolling=(3+noise(u/149,v/167)*18+noise(u/59,v/46)*3)
 let rim=ramp(-120,-8,Math.max(Math.abs(x)-X,Math.abs(z)-Z))*90*rock
 height=(mountains*(1-mesa)+terrace*mesa+rolling+rim)*ramp(13,66,road)*ramp(1,62,pad)*ramp(5,49,dist)
 }
 // Differential weathering cuts gullies into steep ground and exposes beds.
 // Apply above the vehicle lanes and below the snow line as one continuous surface.
 if(height>14){
  const uplift=ramp(14,56,height)*ramp(12,43,road)*ramp(6,38,pad)
  const strata=height+noise(x/131,z/93)*10+u*.039
  const fraction=strata/13-Math.floor(strata/13)
  const shelf=13*(ramp(.33,.74,fraction)-fraction)
  const wash=Math.abs(noise((u+v*.38)/46,v/65)-.5)
  const ribs=(.42-Math.abs(.52-noise((x-z*.38)/25,z/35))*2)*5.6
  height+=uplift*(shelf*(.72+.59*mesa)+ribs-6.4*(1-ramp(.014,.144,wash)))
 }
 heights[k]=height
 biome[k]=mesa-snow
 cover[k]=dist>6&&road>12&&pad>3?ramp(.364,.742,noise(u/104,v/100)*.5+.3*noise(x/33,z/34)+.2*noise(x/16,z/19)-mesa*.28-.17*snow+.055*Math.sin(x/620-1.3))*ramp(113,29,height):0
 }
 }
}
prepare()
export function scatter(){
 let trees=[],rocks=[],r=rng(1776)
 for(let j=0;j<565000;j++){
 let x=(r()-.5)*2*X,z=(r()-.5)*2*Z,k=ix(x,z),y=heights[k],b=banks[k]
 if(b<2||clearance[k]<4||distRoad[k]<10)continue
 if(r()<cover[k]*.81){
 let t=r()<(z<-460?.94:.61)?0:r()<.3?2:1
 trees.push([x,z,(7.5+8*r())*(t?.77:1),t,r()])
 }else if((b<14||y>35)&&r()<.21||r()<.012)rocks.push([x,z,1.3+r()*(y>35?9:3.7),r()])
 }
 return {trees,rocks}
}

