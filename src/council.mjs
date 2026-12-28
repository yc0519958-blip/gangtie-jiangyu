import {services,rate} from './utilities.mjs'

export const panelHTML=`<section id="municipal">
 <button id="utilityDemo"></button>
 <div class="pressure"><div><small>电力余量</small><b id="energyLeft"></b></div><div><small>灌溉后余水</small><b id="waterLeft"></b></div></div>
 <div id="supplyChain"></div>
 <button id="trackLoad">定位燃油电站</button>
 <div id="emergency"></div>
 <div class="zones">${Object.keys(services).map((id,i)=>'<button id="zone-'+id+'">'+['消防','医疗','治安'][i]+'<b></b></button>').join('')}</div>
 <div id="coverageNote"></div>
 <details><summary>如何接通市政设施</summary>
 全部设施须连接城门道路。泵站每级提供两份原水，净水厂每级取一份，沿路最多 8 格。<br>
 油井 → 炼油厂 → 油运中心 → 燃油电站。每车最多装 12 燃油，每期走 3 格，途中断路暂停。电站每级每期耗油 2，发电 80。<br>
 点击服务按钮查看覆盖道路。每站基础覆盖 8 格，升级增加 4 格。至少一座应急设施运转时，每 16 期轮换事件。火灾会停产，疫情使人口减少，盗窃减少 30% 税收。无救援时 6 期后自行恢复。
 </details>
</section>`

export function deliveryText(d){
 if(d.load)return d.route.length?'运送 '+d.qty+' · '+Math.max(1,Math.ceil((d.route.length-1-d.load.distance)/rate))+' 期到达':'在途 '+d.qty+' · 检查道路与油运中心'
 if(d.b.paused)return '已暂停'
 if(!d.needed)return '储备充足'
 if(!d.hub)return '等待油运中心或空闲车次'
 return d.qty?'下一期装车':'等待炼油'
}
export function updatePanel(t,a,zone){
 const el=id=>document.getElementById(id)
 const {deliveries,response,bonus,counts}=a.city
 el('energyLeft').textContent=a.energy-a.used
 el('waterLeft').textContent=a.water-t.pop-[...a.irrigated].reduce((n,b)=>n+12*b.lv,0)
 el('supplyChain').innerHTML='原油 <b>'+t.stock.crude+'</b>　燃油 <b>'+t.stock.fuel+'</b>　运输中 <b>'+deliveries.reduce((n,d)=>n+(d.load?.qty||0),0)+'</b><br>'+
  (deliveries.length?deliveries.map((d,i)=>'电站 '+(i+1)+' · 存油 '+(d.b.fuel||0)+'　'+deliveryText(d)).join('<br>'):'建造燃油电站，接收油罐车配送')
 el('trackLoad').hidden=!deliveries.length
 const e=t.incident
 el('emergency').innerHTML=e?'<strong>'+services[e.kind]+' · '+(response?'已出车':'未覆盖')+'</strong>　'+(response?'预计 '+Math.max(1,Math.ceil((response.route.length-1-e.distance)/response.speed))+' 期抵达':'自然恢复 '+(6-e.age)+' 期'):'公共服务　住宅覆盖'
 for(const id of Object.keys(services)){
  const button=el('zone-'+id)
  button.querySelector('b').textContent=counts[id]+' / '+a.life.homes.size
  button.setAttribute('aria-pressed',String(id===zone))
 }
 el('coverageNote').textContent='覆盖加税 +'+bonus+'%　'+(zone?'高亮道路为服务范围':'点击查看范围')
}
