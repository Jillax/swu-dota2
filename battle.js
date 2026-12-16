const empty=new Set()
const memory={}, pending=new Map(), failures=new Set(), attempts={}
let mode='all'
const validGame=m=>m && [0,7].includes(m.lobby_type) && ['match_id','player_slot','hero_id','start_time','duration','game_mode','kills','deaths','assists'].every(k=>Number.isSafeInteger(m[k])&&m[k]>=0)&&typeof m.radiant_win==='boolean'&&m.duration>0
function cached(id){
 if(!memory[id]){
  let item=initial[id]
  try{
   const local=JSON.parse(localStorage.getItem('swu-'+id))
   if(local?.games?.length&&local.games.every(validGame)&&(!item||local.at>item.at))item=local
  }catch{}
  memory[id]=item
 }
 return memory[id]
}
const dateTime=ms=>new Date(ms).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',year:'2-digit',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false})
function repaint(id){
 if($('#battleList')) drawList()
 if($('#combat')?.dataset.id==id) drawPlayer(id)
}
async function sync(id,force=false){
 if(!id||pending.has(id))return
 const age=Date.now()-(cached(id)?.at||0)
 if(age>=0&&age<(force?30000:300000)){
  if(force&&$('#combat .sync small'))$('#combat .sync small').textContent='刚刚已同步'
  return
 }
 if(Date.now()-(attempts[id]||0)<(force?15000:180000))return
 attempts[id]=Date.now()
 pending.set(id,true)
 repaint(id)
 try{
  const r=await fetch('https://api.opendota.com/api/players/'+id+'/matches?limit=200&significant=0&project=lobby_type&project=duration&project=game_mode&project=hero_id&project=start_time&project=kills&project=deaths&project=assists&project=gold_per_min&project=xp_per_min&project=hero_damage',{signal:AbortSignal.timeout(12000),cache:'no-store'})
  if(!r.ok)throw Error(r.status)
  const list=await r.json()
  const games=list.filter(validGame).slice(0,20)
  if(!games.length){
   if(!cached(id)){empty.add(id);failures.delete(id);return}
   throw Error('No public matches')
  }
  empty.delete(id)
  memory[id]={at:Date.now(),games}
  failures.delete(id)
  try{localStorage.setItem('swu-'+id,JSON.stringify(memory[id]))}catch{}
 }catch{failures.add(id)}
 finally{pending.delete(id);repaint(id)}
}
let syncing=false
async function syncAll(){
 if(syncing)return
 syncing=true
 try{
 for(const id of accounts.filter(Boolean)){
  if(!$('#battleList'))break
  await sync(id)
  await new Promise(resolve=>setTimeout(resolve,1100))
 }
 }finally{syncing=false}
}
function refreshVisible(){
 if(document.hidden)return
 if($('#battleList'))syncAll()
 if($('dialog').open&&$('#combat'))sync(Number($('#combat').dataset.id))
}
setInterval(refreshVisible,60000)
document.addEventListener('visibilitychange',refreshVisible)
const won=m=>(m.player_slot<128)===m.radiant_win
const pct=v=>(100*v).toFixed(1).replace(/\.0$/,'')+'%'
function statsFor(ms){
 const n=ms.length,w=ms.filter(won).length
 const sum=k=>ms.reduce((s,m)=>s+m[k],0)
 const k=sum('kills'),d=sum('deaths'),a=sum('assists')
 const avg=(key,perMinute=false)=>{
  const rows=ms.filter(m=>Number.isFinite(m[key]))
  return rows.length?Math.round(rows.reduce((s,m)=>s+m[key]*(perMinute?60/m.duration:1),0)/rows.length):null
 }
 const pool={}
 for(const m of ms)(pool[m.hero_id]??=[]).push(m)
 return {n,w,rate:pct(w/n),kda:((k+a)/Math.max(1,d)).toFixed(2),avg:[k,d,a].map(x=>(x/n).toFixed(1)).join(' / '),heroes:Object.entries(pool).sort((a,b)=>b[1].length-a[1].length),axes:[k/n,a/n,avg('gold_per_min'),avg('xp_per_min'),avg('hero_damage',true)]}
}
const heroName=h=>heroNames[h]?.[0]||'英雄 #'+Number(h)
const thumbnail=h=>heroNames[h]?`<img loading="lazy" alt="" src="https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/heroes/${heroNames[h][1]}.png" onerror="this.style.display='none'">`:''
const form=ms=>'<div class="form">'+ms.slice(0,5).map(m=>`<i class="${won(m)?'win':'loss'}">${won(m)?'胜':'负'}</i>`).join('')+'</div>'
function battlePage(){
 return `<div class="hero mini"><div class="wrap"><div class="eyebrow">✦　SWU.　 /　 OPENDOTA</div><h1>战绩中心</h1></div></div><div class="wrap sub card">${title('swords','成员近况')}<p>取每人最近 20 场公开匹配或天梯比赛，含加速模式。近五场从左至右由新到旧，点击成员查看详细战绩。</p><div id="battleList"></div><p>页面打开时自动检查更新，缓存 5 分钟。数据由 OpenDota 提供，收录可能延迟。已绑定的 11 个账号均于 2026 年 12 月 16 日通过 Valve 接口核对公会归属。</p></div>`
}
function drawList(){
 $('#battleList').innerHTML=roster.map((r,i)=>{
 const id=accounts[i],ms=cached(id)?.games,s=ms?.length?statsFor(ms):null
 return `<button class="battleRow ${id?'':'unbound'}" onclick="profile(${i})"><span class="identity">${avatar(r)}<strong>${r[0]}</strong></span>${s?`<span>胜率<b class="green">${s.rate}</b></span><span>KDA<b>${s.kda}</b></span><span>常用英雄<b>${heroName(s.heroes[0][0])}</b></span><span>近五场${form(ms)}</span>`:''}<small>${!id?'待绑定':pending.has(id)?'同步中…':failures.has(id)?(s?'缓存记录':'同步失败'):s?'同步于 '+dateTime(cached(id).at):empty.has(id)?'暂无公开比赛':'等待同步'}</small> ›</button>`
 }).join('')
}
function profile(i){
 const id=accounts[i],r=roster[i]
 mode='all'
 show(`<div class="person">${avatar(r)}<div><small>SWU.　/　${r[2]||"成员档案"}</small><h2>${r[0]}</h2></div></div>
 <div class="tabs"><button class="selected">个人战绩</button><button onclick="contribution(${i})">公会贡献</button></div>
 ${id?`<div id="combat" data-id="${id}"></div>`:'<p>尚未确认该成员的 Dota 2 好友 ID，暂不展示战绩。</p>'}`)
 $('dialog').classList.add('wide')
 if(id){drawPlayer(id);sync(id)}
}
function radar(axes){
 const names=['场均击杀','场均助攻','每分金钱','每分经验','每分伤害'],limits=[15,25,900,1200,1200]
 const point=(i,r)=>[160+Math.sin(i*Math.PI*2/5)*r,119-Math.cos(i*Math.PI*2/5)*r]
 const polygon=rs=>rs.map((r,i)=>point(i,r).join(',')).join(' ')
 const values=axes.map((x,i)=>Math.min(1,x/limits[i])*75)
 return `<svg class="radar" viewBox="0 0 320 223" role="img" aria-label="五维表现">${[1,2,3,4,5].map(t=>`<polygon points="${polygon(axes.map(()=>15*t))}"/>`).join('')}
 ${axes.map((x,i)=>`<path d="M160 119 L${point(i,75).join(' ')}"/>`).join('')}
 ${axes.includes(null)?'':`<polygon points="${polygon(values)}" fill="#a67aff55" stroke="#c3a0ff" stroke-width="2"/>`}
 ${axes.map((x,i)=>{const [a,b]=point(i,104);return `<text x="${a}" y="${b}">${names[i]}<tspan x="${a}" dy="16" fill="#f4d49d">${x===null?'—':+x.toFixed(1)}</tspan></text>`}).join('')}</svg>`
}
function drawPlayer(id){
 const data=cached(id), all=data?.games||[], ms=all.filter(m=>mode==='all'||(mode==='turbo')===(m.game_mode===23))
 const box=$('#combat')
 const last=box.querySelector('details')?.open
 const status=pending.has(id)?'同步中…':failures.has(id)?(data?'同步失败，显示缓存':'暂无公开记录或接口不可用'):data?'同步于 '+dateTime(data.at):empty.has(id)?'暂无公开比赛':'正在获取'
 box.innerHTML=`<div class="sync"><a class="link" href="https://www.opendota.com/players/${id}" target="_blank" rel="noopener">OpenDota ↗　${id}</a><small>${status}</small><button class="link" onclick="sync(${id},true)" ${pending.has(id)?'disabled':''}>刷新</button></div>
 <a class="proof" href="https://www.dota2.com/webapi/IDOTA2Guild/GetGuildPersonaInfo/v0001/?guild_id=1180119&amp;account_id=${id}" target="_blank" rel="noopener">✓　已核对公会归属　·　SWU. 1180119 ↗</a><div class="modes">${[['all','全部'],['normal','非加速'],['turbo','加速']].map(([key,name])=>`<button class="${mode===key?'selected':''}" onclick="mode='${key}';drawPlayer(${id})">${name}</button>`).join('')}</div>`
 if(!ms.length){box.innerHTML+=`<p>${data?'最近的公开比赛中没有该模式的记录。':'尚未取得可展示的比赛记录。'}</p>`;return}
 const s=statsFor(ms)
 box.innerHTML+=`<div class="combatStats"><div>近 ${s.n} 场胜率<b class="green">${s.rate}</b></div><div>胜 / 负<b>${s.w} / ${s.n-s.w}</b></div><div>KDA<b>${s.kda}</b></div><div>场均击杀 / 死亡 / 助攻<b>${s.avg}</b></div></div>
 <div class="duo"><div><h3>五维表现</h3>${radar(s.axes)}</div><div><h3>常用英雄</h3>${s.heroes.slice(0,5).map(([h,rows])=>`<div class="heroRow">${thumbnail(h)}${heroName(h)}<small>${rows.length} 场</small><b>${pct(rows.filter(won).length/rows.length)}</b></div>`).join('')}</div></div>
 <details ${last?'open':''}><summary>统计口径与雷达图刻度</summary><p>从最近 200 条公开记录中筛选匹配和天梯，取最近 ${all.length} 场，再按模式筛选。KDA 为总击杀加总助攻除以总死亡，死亡为零时分母取 1。常用英雄按出场数排序，右侧为胜率。雷达图外圈依次为 15 击杀、25 助攻、900 金钱/分、1,200 经验/分、1,200 对英雄伤害/分。超出外圈按上限绘制，数值保留原始均值。缺失指标跳过，整项缺失不绘制多边形。刻度为本站设定，非官方评分。时间为北京时间。</p></details>
 <h3>近期战绩　<small>点击查看比赛详情 ↗</small></h3>
 ${ms.map(m=>`<a class="game" href="https://www.opendota.com/matches/${m.match_id}" target="_blank" rel="noopener"><b class="${won(m)?'green':'red'}">${won(m)?'胜':'负'}</b>${thumbnail(m.hero_id)}<span>${heroName(m.hero_id)}<small>${m.game_mode===23?'加速':m.lobby_type===7?'天梯':'非天梯'}</small></span><span>${m.kills} / ${m.deaths} / ${m.assists}</span><small>${Math.floor(m.duration/60)}:${String(m.duration%60).padStart(2,'0')}</small><small>${dateTime(m.start_time*1000)}</small></a>`).join('')}`
}
