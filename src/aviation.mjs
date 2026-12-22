import {goods,catalog} from './town.mjs'
import {skills,training,crops,professions,phaseOf,seasons,farmYield} from './economy.mjs'

import {facility,shipmentTask,trainingTask} from './guidance.mjs'

export const flightLine=['school','college','frame','engine','dial','air']
const steps=['wood','wind','bakery','school','college','mine','mill','flax','loom','food','frame','engine','dial','air','camp']
export function flightTask(t,a,last){
 const stock=t.stock
 const shipment=shipmentTask(t,a,catalog,'jet','隼影')
 if(shipment)return shipment
 const find=id=>t.plots.find(b=>b.id===id&&!a.reason.has(b))
 if((stock.armor||stock.heavy)&&stock.ration<14&&last?.notices.get(find('air'))==='军粮预留给增援'){
  const id=['food','cow','hen'].find(id=>a.count(id))
  const text='预留 10 军粮 · 组装还缺 '+(14-stock.ration)
  if(id)return {target:find(id),text:text+' · 查看补给'}
  const task=facility(t,a,catalog,'food')
  return {...task,text:text+' · '+task.text}
 }
 for(const id of steps){
  const task=facility(t,a,catalog,id)
  if(task)return task
 }
 const blocked=trainingTask(t,a,catalog,steps,last)
 if(blocked)return blocked
 for(const id of ['frame','engine','dial','air']){
  if(id!=='air'&&stock[id]>=catalog.air.use[id])continue
  const lack=Object.entries(catalog[id].use).find(([k,n])=>stock[k]<n)
  if(lack)return {target:find(id),text:catalog[id].name+'等候'+goods[lack[0]]}
 }
 return {target:find('air'),text:'前往机场查看组装'}
}

export function flightReport(t,a,last){
 const s=t.stock
 const stock=Object.entries(catalog.air.use).map(([k,v])=>'<span class="'+(s[k]>=v?'met':'unmet')+'">'+goods[k]+' '+s[k]+'/'+v+'</span>').join('')
 const trainingLine=Object.entries(training).map(([id,q])=>{
  const b=t.plots.find(p=>p.id===id&&!a.reason.has(p))
  const ready=t.staff[q.job]
  const note=b?(ready>=q.cap*a.count(id)?'满额':((last?.notices.get(b)==='已达培训上限'?null:last?.notices.get(b))||'培训 '+(b.phase||0)+'/'+q.turns)):'未开课'
  return '<div>'+professions[q.job]+'　'+a.taken[q.job]+' / '+ready+' 人<small>'+note+'</small></div>'
 }).join('')
 return '<b>隼影库存 '+s.jet+' 架</b>　现有 / 单架用量<div class="jetParts">'+stock+'</div>在岗 / 已培养'+trainingLine
}

export function extra(b,t,a){
 const roles=Object.entries(skills[b.id]||{})
 if(roles.length)return '<br>其中'+roles.map(([k,n])=>professions[k]+' '+n*b.lv+' 人').join('、')
 const q=training[b.id]
 if(q)return '<br>本班进度 '+(b.phase||0)+' / '+q.turns+' 期 · 已有 '+t.staff[q.job]+' 名'+professions[q.job]
 if(crops[b.id]&&!t.plots.includes(b))return '<br>每级需 12 余水，堆肥可增产 25%'
 if(crops[b.id]){
  const {irrigated,enriched,key,total}=farmYield(b,t,a)
  if(b.pending)return '<br><b>等待入库 · '+b.pending+' '+goods[key]+'</b><br>腾出仓位后自动收完，或增建'+(key==='food'?'粮仓':'仓库')+'。施肥设置从下一季生效。'
  return '<br><b>'+seasons[phaseOf(b)]+' · 第 '+(phaseOf(b)+1)+' / 4 期</b>　预计 '+total+' '+goods[key]+'<br>'+
   (irrigated?'灌溉用水 '+12*b.lv:'缺水减产一半，请增建供水站')+'<br>'+(enriched?'收获时用 '+b.lv+' 堆肥，增产 25%':b.fertilize===false?'本田停用堆肥':'堆肥不足，由牧场和鸡场供应')+' · 库存 '+t.stock.compost
 }
 if(b.id==='cow'||b.id==='hen')return '<br>每批副产 '+(b.id==='cow'?2:1)+' 堆肥'
 return ''
}
