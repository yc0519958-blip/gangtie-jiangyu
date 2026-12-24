import {seasonLength,offers,deliver} from './exchange.mjs'
import {catalog,goods} from './town.mjs'
import {locations} from './region.mjs'

const fmt=n=>n.toLocaleString('zh-CN')
const sources={food:['wheat'],clothes:['flax','loom','tailor'],bread:['wind','bakery'],steel:['mine','mill'],ration:['food']}
const rule={
 food:'保留 3 期居民口粮',clothes:'保留 3 期居民成衣',bread:'保留 3 期居民面包和一批培训用量',
 steel:'保留在产车间一批用钢',ration:'保留 1 队出征军粮'
}
const reward=(o,n)=>(o.kind==='fund'?'战备金 +':'₵ +')+fmt(n)
const card=slot=>`<section class="ticket">
 <div class="quote"><img alt=""><div><b></b><small></small></div><em></em></div>
 <div class="quota"><i></i></div>
 <div class="deal"><button class="port"></button><button id="deal`+slot+`"></button></div>
</section>`
export const shopHTML=`<div id="exchange">
 <div class="season"><span></span><time></time></div>
 <div id="quotes">`+[0,1,2].map(card).join('')+`</div>
 <div id="terms">占领左侧据点，对应订单加价 25%。</div>
 <div id="receipts"></div>
 <button id="bookFunds"></button><button id="tradeDemo"></button>
</div>`

// Bind to the exact offer displayed. Replacing a quote while the pointer is
// down must never turn an old click into a different purchase.
export function marketPanel(root,{images,controls,visit,guide,army,changed,notify,current}){
 const $=selector=>root.querySelector(selector)
 const cards=Array.from(root.querySelectorAll('.ticket'),el=>({
  el,img:el.querySelector('img'),name:el.querySelector('b'),stock:el.querySelector('small'),
  reward:el.querySelector('em'),bar:el.querySelector('i'),port:el.querySelector('.port'),
  action:el.querySelector('.deal button:last-child')
 }))
 $('#bookFunds').onclick=army
 let key=''
 return function update(t,a,elapsed,speed,paused){
  const remaining=(seasonLength-t.turn%seasonLength)*10-elapsed
  const seconds=Math.max(1,Math.ceil(remaining/speed))
  $('.season time').textContent=paused?'已暂停':Math.floor(seconds/60)+'分'+String(seconds%60).padStart(2,'0')+'秒后换单'
  const list=offers(t,a,catalog,controls)
  const revision=JSON.stringify([t.turn,t.stock.fund,a.count('market'),list])
  if(revision===key)return
  key=revision
  $('.season span').textContent='第 '+(1+Math.floor(t.turn/seasonLength))+' 轮　已交 '+list.filter(o=>o.receipt).length+' / 3'
  for(const o of list){
   const c=cards[o.slot],sold=!!o.receipt
   const destination=locations[o.site][2]
   const supplier=sources[o.key].find(id=>!a.count(id))||o.source
   if(c.img.dataset.id!==o.source){c.img.dataset.id=o.source;c.img.src=images[o.source]}
   c.el.classList.toggle('sold',sold)
   c.el.classList.toggle('premium',!sold&&o.bonus)
   c.name.textContent=goods[o.key]+' × '+o.qty
   c.stock.textContent=sold?'订单已结清':'库存 '+o.stock+'　预留 '+o.reserve
   c.stock.title=rule[o.key]
   c.reward.textContent=reward(o,o.receipt||o.price)
   c.reward.classList.toggle('military',o.kind==='fund')
   c.bar.style.width=(sold?100:Math.min(100,100*o.available/o.qty))+'%'
   c.port.textContent=destination+(o.bonus?' +25%':' ↗')
   c.port.title='查看'+destination+' · '+(o.bonus?'已控制，报价提高 25%':'占领后对应订单加价 25%')
   c.port.onclick=()=>visit(o.site)
   const btn=c.action
   let label='交货',action='sell'
   if(sold){label='已交付';action='done'}
   else if(!a.count('market')){label='查看集市 ›';action='market'}
   else if(o.missing){label='缺 '+o.missing+' · 补货 ›';action='supply'}
   else if(o.reason){label=o.reason+' ›';action=o.kind==='fund'?'army':'done'}
   const id=action+'/'+o.token+'/'+supplier
   if(btn.dataset.id!==id){
    // Replacing only the changed action also keeps focus on unrelated buttons.
    const fresh=btn.cloneNode(false)
    fresh.dataset.id=id
    btn.replaceWith(fresh);c.action=fresh
    fresh.onclick=()=>{
     if(action==='market')return guide('market')
     if(action==='supply')return guide(supplier)
     if(action==='army')return army()
     if(action!=='sell')return
     const result=deliver(t,current(),catalog,controls,o.token)
     if(result.error)return notify(result.error)
     changed()
     notify(goods[o.key]+'已交付　'+reward(o,o.price))
    }
   }
   c.action.classList.toggle('confirm',action==='sell')
   c.action.disabled=action==='done'
   c.action.textContent=label
   c.action.title=action==='supply'?'前往'+catalog[supplier].name:rule[o.key]
  }
  const log=t.ledger
  $('#terms').textContent=a.count('market')?'库存需满足订单和预留量。点地名查看战区，占领后对应订单加价 25%。':'集市未营业，开工后才能交货。'
  $('#receipts').textContent='累计 '+(log?.delivered||0)+' 单　₵ '+fmt(log?.cash||0)+'　战备金 '+fmt(log?.funds||0)
  $('#bookFunds').textContent='待拨战备金 '+fmt(t.stock.fund)+'　前往军团 ›'
 }
}
