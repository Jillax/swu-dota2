const roster=[
 [
  "Jillax",
  9490,
  ""
 ],
 [
  "暗魂永夜",
  8670,
  "风雨之鸦"
 ],
 [
  "Neuvillette",
  6920,
  "NYX"
 ],
 [
  "爱好发个誓太元师",
  6340,
  "南山雪"
 ],
 [
  "格里菲斯",
  3030,
  "不动的大图书馆"
 ],
 [
  "Makinohara Shouko",
  2850,
  "MY BLOODY VALENTINE"
 ],
 [
  "fll",
  2440,
  "冰之妖精"
 ],
 [
  "kaoyu",
  1800,
  "被封印的大魔法师"
 ],
 [
  "dorothy",
  1410,
  "**馆的吸血鬼少女"
 ],
 [
  "António Salazar",
  1060,
  "新国家体制"
 ],
 [
  "凤尾.",
  800,
  "华胥的亡灵"
 ],
 [
  "龙宫院圣哉",
  510,
  "帕秋莉GO"
 ],
 [
  "海风温和、菲比啾比",
  180,
  "幽人的庭师"
 ]
]
const icons={
 users:'M16 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2 M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M16 3a4 4 0 0 1 0 8 M18 14q4 1 4 6',
 trophy:'M6 3h12v6a6 6 0 0 1-12 0z M6 5H2q0 7 6 7M18 5h4q0 7-6 7M12 15v5M7 21h10',
 shield:'M12 2 3 6l1 8q1 4 8 8 7-4 8-8l1-8z M7 9l5-3 5 3-5 8z M7 9h10',
 chart:'M3 20h18M5 16v-4m7 4V8m7 8V3',
 arrow:'M5 12h14m-6-6 6 6-6 6',
 flag:'M5 22V3c5-4 9 4 15 0v11c-6 4-10-4-15 0',
 book:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4Q16 3 12 6v15',
 swords:'M3 3l5 1 11 15-1 1L4 8zM21 3l-5 1-3 4m8-5-1 5-4 4M8 14l-5 6 1 1 6-5M4 14l6 6m4 0 6-6',
 add:'M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M19 7v7m-3.5-3.5h7'
}
const ic=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'
const $=s=>document.querySelector(s), fmt=n=>n==null?'未收录':n.toLocaleString('en-US')
const avatar=r=>`<i class="avatar" style="background-position:${roster.indexOf(r)*100/(roster.length-1)}% 0"></i>`
const total=roster.reduce((a,r)=>a+r[1],0)
$('.join').insertAdjacentHTML('afterbegin',ic('add'))
function row(r){
 const i=roster.indexOf(r),n=r[1]
 return `<button class="row" onclick="profile(${i})"><em class="rank r${i}">${n?String(i+1).padStart(2,'0'):'—'}</em>${avatar(r)}<strong>${r[0]}${location.hash==="#members"?`<small>${r[2]}</small>`:""}</strong><div class="meter"><div style="width:${100*n/roster[0][1]}%"></div></div><b>${fmt(n)}</b><span>›</span></button>`
}
const stats=[['shield','公会级别','铂金级'],['trophy','华中区周排名','2,573'],['chart','排名百分位','86<small>%</small>'],['users','公会成员','13 <small>/ 50</small>']]
const logs=[['12.15','公会周排名升至 2,573','华中区第 86 百分位，较上周上升 439 名。'],['12.09','完成公会挑战','拿到第一滴血或完成助攻。'],['12.08','公会周排名 3,012','华中区第 84 百分位。'],['12.02','完成公会挑战','对敌方英雄施加移动速度减缓效果达到 3,000 秒。']]
const news=n=>logs.slice(0,n).map(([d,t,b])=>`<section><time>${d}</time><div><strong>${t}</strong><p>${b}</p></div></section>`).join('')
const title=(k,t,link='',label='查看全部')=>`<h2>${ic(k)}${t}${link?`<a href="#${link}">${label} ${ic('arrow')}</a>`:''}</h2>`
function home(){return `
<div class="hero"><div class="wrap intro">
<div class="eyebrow">✦　SOUTHWEST UNIVERSITY　<span>／</span>　DOTA 2</div>
<h1>西南大学不动的大图书馆</h1>
<div class="slogan"><b>[SWU.]</b>　知识与避世的少女</div>
<a class="primary" href="#members">${ic('book')} 成员档案 ${ic('arrow')}</a><a class="battleLink" href="#battles">${ic('swords')} 战绩中心</a>
</div></div>
<div class="wrap">
<div class="stats">${stats.map(([k,l,v],i)=>`<div><i>${ic(k)}</i><div>${l}<b>${v}${i===1?'<sup>↑ 439</sup>':''}</b></div></div>`).join('')}</div>
<div class="period">✦　公会周报　 ·　2026.12.15 — 12.22　 <a class="guildId" target="_blank" rel="noopener" href="https://www.dota2.com/webapi/IDOTA2Guild/GetGuildSummary/v0001/?guild_id=1180119">公会 ID 1180119 ↗</a></div>
<div class="grid">
<div class="card board">${title('trophy','贡献排行榜','members','全部成员')}
<div class="labels"><span>排名</span>成员<b>公会积分</b></div>${roster.slice(0,5).map(row).join('')}</div>
<div class="side"><div class="card challenge">${title('swords','本周挑战')}<span class="count">0 / 7</span>
<div class="goal">累计获得 400 次助攻 <b>0 <small>/ 400</small></b></div><div class="track"></div>
<div class="reward">✦　+12,500 公会积分</div><p>需与至少 3 名公会成员组队</p></div>
<div class="card">${title('flag','公会动态','log')}${news(2)}</div></div></div></div>`}
function render(){
 const page=['members','log','battles'].includes(location.hash.slice(1))?location.hash.slice(1):'home'
 $('dialog').close()
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+page))
 $('main').innerHTML=page==='home'?home():page==='battles'?battlePage():`<div class="hero mini"><div class="wrap"><div class="eyebrow">✦　SWU.　 /　 DOTA 2</div><h1>${page==='log'?'公会动态':'成员档案'}</h1></div></div><div class="wrap sub card">${page==='log'?title('flag','2026 年 12 月')+news(4):title('users','成员名册')+'<p>全员 13 人　·　个人积分合计 45,500　·　按贡献排序。点击成员查看分析。</p><div class="tools"><input type="search" placeholder="搜索成员昵称" aria-label="搜索成员昵称"><select aria-label="筛选成员"><option>全部成员</option><option>已绑定账号</option><option>待绑定账号</option></select></div><div id="rows"></div>'}</div>`
 if(page==='members'){
 const filter=()=>$('#rows').innerHTML=roster.filter(([s,n],i)=>s.toLowerCase().includes($('input').value.trim().toLowerCase())&&[true,!!accounts[i],!accounts[i]][$('select').selectedIndex]).map(row).join('')||'<p>没有符合条件的成员</p>'
 $('input').oninput=$('select').onchange=filter;filter()
 }
 if(page==='battles'){drawList();syncAll()}
 if(page==='members')document.querySelector('.sub p').innerHTML+=' <a class="link" href="#battles">查看近期战绩 →</a>'
 scrollTo(0,0)
}
function show(html){
 $('dialog').classList.remove('wide')
 $('dialog').scrollTop=0
 $('article').innerHTML=html;if(!$('dialog').open)$('dialog').showModal()}
function contribution(i){
 const r=roster[i],n=r[1]
 show(`<div class="person">${avatar(r)}<div><small>SWU.　/　${r[2]||"成员档案"}</small><h2>${r[0]}</h2></div></div><div class="tabs"><button onclick="profile(${i})">个人战绩</button><button class="selected">公会贡献</button></div>`+(n?`
 <div class="numbers"><div>公会排名<b>#${i+1}</b></div><div>公会积分<b>${fmt(n)}</b></div><div>全会积分占比<b>${(100*n/total).toFixed(1)}%</b></div></div>
 <p>${i?'距上一名 '+roster[i-1][0]+' 还差 '+fmt(roster[i-1][1]-n)+' 分。':'领先第二名 '+fmt(n-roster[1][1])+' 分。'}全会平均积分为 ${fmt(Math.round(total/roster.length))}。</p>
 <h3>成员积分对比</h3><select aria-label="选择对比成员" onchange="compare(${i},this.value)">${roster.map(([s],j)=>i===j?'':`<option value="${j}">${s}</option>`).join('')}</select><div id="compare"></div>`:'<p>已收录成员昵称和头像，本期积分及排名尚未收录。</p>')+'<small>数据来源　·　Dota 2 公会页面　2026.12.15 — 12.22</small>')
 if(n)compare(i,i?0:1)
}
function compare(i,j){
 const diff=roster[i][1]-roster[j][1]
 $('#compare').innerHTML=[i,j].map(k=>`<div class="goal">${roster[k][0]}<b>${fmt(roster[k][1])}</b></div><div class="meter"><div style="width:${100*roster[k][1]/9490}%"></div></div>`).join('')+`<p>${roster[i][0]} 比 ${roster[j][0]} ${diff>0?'多':'少'} ${fmt(Math.abs(diff))} 分</p>`
}
function join(){
 show(title('add','加入公会')+'<p>公会 ID 1180119　·　成立于 2026 年 10 月 22 日</p><p>在 Dota 2 客户端打开公会查找页面，搜索以下公会全名，核对标签 [SWU.] 后按游戏内提示申请加入。</p><h3>西南大学不动的大图书馆</h3><button class="primary" id="copy">复制公会名称</button><p>是否开放申请及剩余名额以游戏内显示为准。</p>')
 $('#copy').onclick=async function(){try{await navigator.clipboard.writeText($('article h3').textContent);this.textContent='已复制'}catch{this.textContent='请长按或选中上方名称复制'}}
}
$('dialog').onclick=e=>{if(e.target===$('dialog'))e.target.close()}
window.onhashchange=render;render()

