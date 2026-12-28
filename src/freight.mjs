import {catalog,point,key,each} from './town.mjs'

// 'in' means the building receives a service. For 'out', prefer a real
// consumer on the street network, then a store, finally the northern gate.
export const fleet={}
function add(id,name,body,paint,load,sites='',direction='out'){
 fleet[id]={id,name,body,paint,load,sites:sites.split(' ').filter(Boolean),direction}
}
add('wheat','麦收栏板车','stake',0xad3823,'扎捆麦秸与小麦袋','wind silo food')
add('corn','玉米运粮车','hopper',0x397050,'散装玉米粒','silo cow hen food')
add('veg','菜园轻卡','crate',0x358570,'番茄、胡萝卜和青菜筐','market food silo')
add('cow','牧场冷藏车','van',0x487d98,'牧场军粮 · 保温箱厢','army camp silo')
add('hen','禽场配给车','crate',0xc06a29,'禽蛋托盘与军粮筐','army camp silo')
add('silo','粮仓转运车','hopper',0x996336,'散装谷物','wind food cow hen')
add('flax','亚麻收割车','stake',0x477a87,'麻杆与纤维捆','loom depot')
add('wind','面粉配送车','stake',0xa15732,'扎口面粉袋','bakery market')
add('bakery','烘焙送货车','awning',0xaf452a,'长面包与烤盘','market home flat school college')
add('loom','布匹运输车','stake',0x355886,'彩色卷布','tailor frame depot')
add('tailor','成衣厢车','van',0x813751,'成衣与衣箱','market flat home')
add('wood','林场原木车','timber',0x256056,'捆扎原木','frame turret depot')
add('quarry','矿山石方车','tipper',0xc58529,'灰岩与石料','depot')
add('mine','铁矿自卸车','tipper',0x9f3c27,'赤铁矿石','mill track depot')
add('coal','煤矿翻斗车','tipper',0x475866,'块煤','plate turret depot')
add('mill','钢卷重卡','long',0x335d81,'热轧钢卷','plate engine frame turret track depot')
add('food','军粮冷链车','van',0x39716e,'密封军粮箱','army camp air silo')
add('depot','仓储集装车','crate',0x376087,'封装木箱与物资托盘')
add('frame','机体运输车','long',0x34687a,'固定翼机身与机翼组件','air depot')
add('engine','动力总成车','long',0xa66a26,'发动机与装配底座','tank air depot')
add('dial','精仪防震车','van',0x244768,'精密仪表防震箱','air depot')
add('plate','装甲板运输车','long',0x5c6550,'捆扎装甲钢板','tank depot')
add('track','履带运输车','long',0x725233,'成套履带总成','tank depot')
add('turret','炮塔运输车','long',0x794034,'炮塔与支撑座','tank depot')
add('tank','坦克低平板车','low',0x7a3328,'泰坦主战坦克')
add('heavy','重型低平板车','low',0x5e693c,'破晓双炮重坦')
add('air','机场地勤油罐车','tank',0xcd891f,'航空燃油与加注设备','depot','in')
add('army','军需补给车','canvas',0x526043,'前线补给箱')
add('repair','抢修工程车','crane',0xb55a21,'吊臂、工具柜与维修包','army tank')
add('camp','军团运兵车','canvas',0x455438,'预备兵与野战背囊')
add('market','集市配送车','awning',0x9c3924,'蔬果与口粮','home flat')
add('home','社区送货车','crate',0x42825e,'住户日用食品','market silo','in')
add('flat','街区送货车','van',0x295876,'住户日用箱','market silo','in')
add('water','市政供水车','tank',0x257b9a,'供水罐与输水管','home flat garden')
add('power','电力抢修车','crane',0xbc7720,'电缆卷盘与检修臂','hall depot')
add('garden','园艺养护车','crate',0x357044,'盆栽与花苗','depot','in')
add('hall','市政邮务车','van',0x296853,'公文、信函与邮袋')
add('school','技校通勤车','coach',0xcb902c,'机械技工通勤','home flat','in')
add('college','大学通勤车','coach',0x2f5178,'师生与工程师通勤','flat home','in')
add('gun','城防保障车','crate',0x515d44,'加固防护箱','army depot','in')

// Routine supplies only. Emergency vehicles and fuel deliveries to power plants
// are controlled by dispatchScene, using their actual incident and fuel state.
add('pump','泵站检修车','crane',0x287fa8,'起重机与检修设备','depot','in')
add('filter','净水保障车','tank',0x217683,'净水储罐','water home flat')
add('well','原油槽车','tank',0x45433d,'原油储罐','refinery')
add('refinery','成品油运输车','tank',0xc27d29,'燃油储罐','freight')
add('freight','油运维护车','van',0xae6825,'输油管件与工具','depot','in')
add('turbine','电站抢修车','crane',0xb58e2b,'起重机与发电设备','engine depot','in')
add('fire','消防器材车','van',0xb33425,'防护服与消防器材','depot','in')
add('clinic','医疗物资车','van',0x308586,'药品与医疗用品','depot','in')
add('police','警务保障车','van',0x345685,'执勤装备与物资','depot','in')

export const freightId=(b,order)=>b.id==='tank'&&order==='heavy'?'heavy':b.id
export const siteName=b=>b?catalog[b.id].name:'北侧城门'
const directions=[[0,1],[1,0],[0,-1],[-1,0]]
function entrance(b,net){
 let best=net.links.get(b)
 const [dx,dz]=directions[b.rot||0]
 each(b,(x,z)=>{
  const r=net.tiles.get(key(x+dx,z+dz))
  if(net.roads.has(r))best=r
 })
 return best
}

export function itinerary(b,t,net,reason){
 if(!fleet[b.id]||reason.has(b)||!net.links.has(b))return null
 const id=freightId(b,t.order),config=fleet[id]
 const start=entrance(b,net),docks=new Map()
 for(const site of t.plots){
  if(site===b||reason.has(site)||!config.sites.includes(site.id)||!net.links.has(site))continue
  const road=entrance(site,net)
  // Opposite doors on the same road tile use a short kerbside transfer.
  if(!docks.has(road))docks.set(road,[])
  docks.get(road).push(site)
 }
 const parents=new Map([[start,null]]),steps=new Map([[start,0]])
 let best=Infinity,end,partner=null
 for(const road of parents.keys()){
  for(const site of docks.get(road)||[]){
   const rank=config.sites.indexOf(site.id)*3+steps.get(road)+(road===start?2:0)
   if(rank<best){best=rank;end=road;partner=site}
  }
  if(steps.get(road)>=best)continue
  for(const [x,z] of directions){
   const next=net.tiles.get(key(road.x+x,road.z+z))
   if(net.roads.has(next)&&!parents.has(next)){
    parents.set(next,road);steps.set(next,steps.get(road)+1)
   }
  }
 }
 const path=[]
 if(!end)end=net.tiles.get('0,0')
 for(let road=end;road;road=parents.get(road))path.push(point(road.x,road.z))
 path.reverse()
 if(!partner)path.push(point(0,-2.5))
 if(path.length===1){
  const p=path[0],along=directions.find(([x,z])=>net.roads.has(net.tiles.get(key(start.x+x,start.z+z))))||[0,-1]
  path.push({x:p.x+along[0]*6,z:p.z+along[1]*6})
  path[0]={x:p.x-along[0]*3,z:p.z-along[1]*3}
 }
 const inbound=config.direction==='in'
 return {b,id,partner,source:inbound?partner:b,dest:inbound?b:partner,path:inbound?path.reverse():path}
}

// Follow the right-hand lane on both legs. Round inside and outside bends,
// then make a slow U-turn within the width of the street at each stop.
export function lane(path){
 const points=[],offset=1.69
 function add(x,z){
  const p=points.at(-1)
  const s=p?p.s+Math.hypot(x-p.x,z-p.z):0
  if(!p||s>p.s+.0001)points.push({x,z,s})
 }
 function leg(nodes){
  let dx=0,dz=0
  for(let i=0;i<nodes.length-1;i++){
   const {x,z}=nodes[i],next=nodes[i+1]
   const u=Math.sign(next.x-x),v=Math.sign(next.z-z)
   if(i===0)add(x+v*offset,z-u*offset)
   else if(u!==dx||v!==dz){
    const a=x+dz*offset-dx*4,b=z-dx*offset-dz*4
    const c=x+v*offset+u*4,d=z-u*offset+v*4
    const k=x+(v+dz)*offset,l=z-(u+dx)*offset
    for(let j=0;j<=8;j++){
     const t=j/8,r=1-t
     add(r*r*a+2*r*t*k+t*t*c,r*r*b+2*r*t*l+t*t*d)
    }
   }
   dx=u;dz=v
  }
  const end=nodes.at(-1)
  for(let j=0;j<=14;j++){
   const a=j*Math.PI/14,s=Math.sin(a)*offset,c=Math.cos(a)*offset
   add(end.x+dz*c+dx*s,end.z-dx*c+dz*s)
   if(!j)points.at(-1).dock=true
  }
 }
 leg(path);leg([...path].reverse())
 const length=points.at(-1).s
 function sample(at){
  const s=(at%length+length)%length
  let lo=0,hi=points.length-1
  while(hi-lo>1){
   const mid=(hi+lo)>>1
   if(points[mid].s<=s)lo=mid
   else hi=mid
  }
  const a=points[lo],b=points[hi],t=(s-a.s)/(b.s-a.s)
  return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t}
 }
 return {sample,length,unload:points.find(p=>p.dock).s}
}
