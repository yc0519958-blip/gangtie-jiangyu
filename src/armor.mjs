// Abstract batches. A single city-wide order configures all assembly halls.
export const models={
 armor:{id:0,name:'泰坦',type:'主战坦克',use:{engine:1,plate:2,track:2,turret:1}},
 heavy:{id:5,name:'破晓',type:'双炮重坦',use:{engine:2,plate:4,track:2,turret:2}}
}
export const armoredGoods={coal:'煤炭',plate:'装甲板',track:'履带',turret:'炮塔'}
export const landPlants=['coal','plate','track','turret','engine','tank']
export const landSkills={plate:{tech:2},track:{tech:2},turret:{tech:2,eng:1},tank:{tech:4,eng:2}}
export const supplySteps=['wind','bakery','school','college','mine','mill','wood',...landPlants,'camp']
export function rawCost(model,catalog){
 const totals={}
 for(const [id,qty] of Object.entries(model.use)){
  const c=catalog[id]
  for(const [item,n] of Object.entries(c.use))totals[item]=(totals[item]||0)+n*qty/c.make[id]
 }
 return totals
}
export function unitRecipe(b,t,catalog){
 if(b.id!=='tank')return catalog[b.id]
 const order=t.order
 return {...catalog.tank,use:models[order].use,make:{[order]:1}}
}

// Feed one complete set before building buffers. Share engines and personnel with aircraft.
export function industryRank(b,t){
 const land=t.priority==='land',id=b.id
 if(id==='engine')return 0
 if(id in landSkills)return land?1:2
 if(['air','frame','dial'].includes(id))return land?2:1
 return 0
}
export function productionOrder(b,t){
 const id=b.id,land=t.priority==='land'
 if(['wheat','corn','veg','flax','wood','mine','coal'].includes(id))return 1
 if(['loom','wind','mill'].includes(id))return 2
 if(id==='school')return 4
 if(id==='college')return 5
 if(id==='air'||id==='tank')return 10+Number((id==='tank')!==land)
 if(id==='engine')return t.stock.engine<2?5.5:9
 const need=models[t.order].use[id]
 if(need)return t.stock[id]<need?(land?6:7):8
 if(id==='frame'||id==='dial')return t.stock[id]<1?(land?7:6):8
 return 3
}

export function armorTask(t,a,catalog,last){
 const s=t.stock,model=models[t.order]
 if(s[t.order]&&s.recruit>=3&&s.ration>=10)return {dispatch:true,text:'派出'+model.name+'增援前线'}
 const relevant=s[t.order]?(s.recruit<3?['camp']:[]):supplySteps
 const find=id=>t.plots.find(b=>b.id===id)
 const plan=id=>({id,text:'建造'+catalog[id].name})
 for(const id of relevant){
  if(!find(id)){
   if(a.used+catalog[id].power>a.energy)return plan('power')
   if(a.jobs+catalog[id].jobs>t.pop&&t.pop>=Math.min(a.housing,a.water))return plan(a.water<a.housing?'water':'home')
   return plan(id)
  }
 }
 if(s.ration<10&&!['cow','hen','food'].some(id=>a.count(id)))return plan('food')
 for(const id of relevant){
  if(a.count(id))continue
  const target=find(id),why=a.reason.get(target)||''
  if(why.includes('电力'))return plan('power')
  if(why.includes('工人')&&t.pop>=Math.min(a.housing,a.water))return plan(a.water<a.housing?'water':'home')
  if(why.includes('名')){
   const eng=why.includes('工程师'),school=eng?'college':'school'
   if(a.count(school)&&t.staff[eng?'eng':'tech']>=a.count(school)*(eng?12:24))return plan(school)
   return {target:find(school),text:'等待'+(eng?'工程师':'技工')+' · 查看培训'}
  }
  return {target,text:catalog[id].name+' · '+why}
 }
 if(s[t.order])return {target:find(s.recruit<3?'camp':'food')||find('cow')||find('hen'),text:s.ration<10?'等待军粮 · 需要 10 份':'等待兵营训练预备兵'}
 const reserved=last?.notices.get(find('tank'))
 if(t.priority==='air'&&reserved?.includes('预留'))return {target:find('engine'),text:'航空优先 · 查看发动机厂'}
 for(const [id,n] of Object.entries(model.use)){
  if(s[id]>=n)continue
  const target=find(id)
  if(!target)continue
  const note=last?.notices.get(target)
  return {target,text:catalog[id].name+' · '+(note||'等待零件入库')}
 }
 return {target:find('tank'),text:'查看战车总装'}
}
