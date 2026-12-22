// The city, workshop and battlefield must agree on what a shipment needs.
export function shortage(s,k){
 const missing=[]
 if(!s[k])missing.push('装备未入库')
 if(s.recruit<3)missing.push('缺 '+(3-s.recruit)+' 名预备兵')
 if(s.ration<10)missing.push('缺 '+(10-s.ration)+' 军粮')
 return missing.join(' · ')
}

export function facility(t,a,catalog,id){
 if(a.count(id))return null
 const target=t.plots.find(b=>b.id===id)
 const reason=a.reason.get(target)
 if(target&&(target.paused||reason?.includes('道路')))return {target,text:catalog[id].name+' · '+reason}
 const c=catalog[id],lv=target?.lv||1
 if(a.used+c.power*lv>a.energy)return {id:'power',text:'电力不足 · 增建热电厂'}
 if(a.jobs+c.jobs*lv>t.pop&&t.pop>=Math.min(a.water,a.housing)){
  return a.water<a.housing?{id:'water',text:'供水不足 · 增建供水站'}:{id:'home',text:'住房不足 · 增建住宅'}
 }
 if(!target)return {id,text:'建造'+c.name}
 if(reason?.includes('工人'))return {target,text:'还缺 '+(a.jobs+c.jobs*lv-t.pop)+' 名工人 · 等待居民迁入'}
 if(reason?.includes('名'))return null // The training planner deals with qualifications.
 return {target,text:c.name+' · '+(reason||'等待开工')}
}

export function shipmentTask(t,a,catalog,k,name){
 const s=t.stock
 if(!s[k])return null
 if(!shortage(s,k))return {dispatch:true,text:'派出'+name+'增援前线'}
 const needCrew=s.recruit<3
 const producers=['food','cow','hen']
 if(s.ration<10&&!producers.some(id=>a.count(id))){
  const id=producers.find(id=>t.plots.some(b=>b.id===id))||'food'
  return facility(t,a,catalog,id)
 }
 if(needCrew){
  const task=facility(t,a,catalog,'camp')
  if(task)return task
 }
 const supply=needCrew&&s.ration>=3?'camp':producers.find(id=>a.count(id))
 const target=t.plots.find(b=>b.id===supply&&!a.reason.has(b))
 return {target,text:shortage(s,k)+' · 查看补给'}
}

// Ignore stopped duplicates if another connected building of the same type runs.
export function trainingTask(t,a,catalog,steps,last){
 for(const id of steps){
  if(a.count(id))continue
  const target=t.plots.find(b=>b.id===id)
  const why=a.reason.get(target)
  if(!why?.includes('名'))continue
  const eng=why.includes('工程师')
  const waiting=eng&&t.plots.some(b=>b.id==='college'&&last?.notices.get(b)==='等待空闲技工')
  const school=eng&&!waiting?'college':'school',job=school==='college'?'eng':'tech'
  const source=t.plots.find(b=>b.id===school&&!a.reason.has(b))
  const note=last?.notices.get(source)
  if(t.staff[job]>=a.count(school)*(job==='eng'?12:24))return {id:school,text:'培训满额 · 增建'+catalog[school].name}
  if(note?.includes('缺面包'))return {target:t.plots.find(b=>b.id==='bakery'&&!a.reason.has(b)),text:'培训缺面包 · 查看面包房'}
  return {target:source,text:'等待'+(job==='eng'?'工程师':'技工')+' · 查看培训'}
 }
 return null
}
