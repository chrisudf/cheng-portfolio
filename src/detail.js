const stories=[
  [
    ['A watchlist with wings','会飞的自选股'],
    ['An Android app for the stocks I follow. Each card shows the live price, where it sits inside its own PE band and what changed overnight, from new SEC filings to unusual options volume. Quotes stream in over a WebSocket, so the screen moves with the market instead of waiting for a refresh.',
     '一款跟踪自选股的安卓 app。每张卡片显示实时价格、当前处在自身市盈率区间的哪个位置，以及隔夜发生的变化，从新的 SEC 公告到异常的期权成交。行情通过 WebSocket 推送，屏幕随市场跳动，不用等下拉刷新。'],
    ['Valuation band','估值区间'],
    ['Price is earnings times a multiple. Draw the range of multiples a stock has traded at over the years and today’s price lands somewhere inside that band. The marker shows how far it sits from the cheap edge and from the expensive one.',
     '价格等于每股收益乘以市盈率。把一只股票多年来的市盈率范围画成一条带，今天的价格就落在带里的某个位置。标记显示它离便宜的一边和贵的一边各有多远。'],
    ['#3DF5C8','#2A6F97','#0B1620']
  ],
  [
    ['Reading the filings before the bell','开盘前读完公告'],
    ['A Python scanner that runs on a small cloud server several times a day. It checks every stock on the watchlist for new 8-K filings, share dilution, broken trends and unusual options flow, then sends a single email that puts what needs attention first. More than nine hundred tests keep each signal honest.',
     '一个跑在小型云服务器上的 Python 扫描器，每天定时运行几次。它逐只检查自选股的新 8-K 公告、增发稀释、趋势破位和异常期权成交，再发出一封邮件，把最该先看的放在最前面。九百多个测试守着每一条信号。'],
    ['Signal triage','信号分级'],
    ['Every row is a stock and every column a check. Most cells stay dark. Only a cell that turns red or orange earns a line in the morning email.',
     '每一行是一只股票，每一列是一项检查。大多数格子保持暗色，只有亮成红色或橙色的那一格，才会写进早上的邮件。'],
    ['#FF8A1F','#FF2E63','#140D12']
  ],
  [
    ['Two shelves, one price','两家货架，一个价格'],
    ['A Chrome extension that compares Coles and Woolworths while you shop. It adds an overlay to product pages, keeps a list of the items you care about and checks their prices every day at noon, then sends a notification or an email when one drops.',
     '一个 Chrome 插件，逛超市网站时直接比较 Coles 和 Woolworths 的价格。它在商品页上加一层浮窗，把关心的商品存进清单，每天中午查一次价，降价时弹出通知或发邮件提醒。'],
    ['Unit price check','单价核对'],
    ['Divide the shelf price by the pack size and compare the result with the unit price the store prints. When the two differ by more than double, the extension shows its own number instead.',
     '用售价除以规格，再和店家标出的单价对比。两者相差两倍以上时，插件改为显示自己算出的单价。'],
    ['#C6FF3D','#FF4F6D','#111417']
  ]
]

// Lightweight, project-specific vector studies reuse the cover palettes.
function study(i){
  const mono='font-family="monospace"'
  let paths=''
  if(!i){
    // Valuation band: PE range times rising earnings, with the price inside it.
    let upper=[],lower=[],price=[]
    for(let n=0;n<=40;n++){
      const x=70+n*19,base=372-n*4.4-Math.sin(n*.35)*9,width=104+n*1.4
      lower.push(x+' '+base.toFixed(1))
      upper.push(x+' '+(base-width).toFixed(1))
      price.push(x+' '+(base-width*(.5+.42*Math.sin(n*.41)*Math.cos(n*.11))).toFixed(1))
    }
    paths='<path d="M'+upper.join('L')+'L'+lower.reverse().join('L')+'Z" fill="currentColor" opacity=".16"/>'
    paths+='<path d="M'+upper.join('L')+'" stroke="currentColor" stroke-width="2" fill="none"/><path d="M'+lower.reverse().join('L')+'" stroke="currentColor" stroke-width="2" fill="none"/>'
    paths+='<path d="M'+price.join('L')+'" stroke="white" stroke-width="3" fill="none"/>'
    const [x,y]=price.at(-1).split(' ')
    paths+='<circle cx="'+x+'" cy="'+y+'" r="10" fill="#0b1620" stroke="white" stroke-width="4"/><text x="'+(x-24)+'" y="'+(y-26)+'" fill="white" font-size="21" '+mono+' text-anchor="end">TODAY</text>'
    paths+='<text x="70" y="'+(upper[0].split(' ')[1]-30)+'" fill="currentColor" font-size="19" '+mono+'>PE HIGH</text><text x="70" y="'+(+lower.at(0).split(' ')[1]+34)+'" fill="currentColor" font-size="19" '+mono+'>PE LOW</text>'
  }else if(i===1){
    // Signal grid: a few lit cells among many dark ones.
    const checks=['8-K','DILUTE','TREND','OPTIONS','PE','VOLUME']
    const lit={'1,0':'#FF2E63','3,2':'currentColor','4,3':'currentColor','6,1':'#FF2E63','8,4':'currentColor','9,3':'currentColor','2,5':'currentColor'}
    checks.forEach((c,k)=>paths+='<text x="'+(238+k*104)+'" y="48" fill="white" font-size="17" '+mono+' text-anchor="middle">'+c+'</text>')
    for(let r=0;r<11;r++){
      paths+='<text x="150" y="'+(94+r*33)+'" fill="#8d7480" font-size="17" '+mono+' text-anchor="end">'+String(r+1).padStart(2,'0')+'</text>'
      for(let k=0;k<6;k++)
        paths+='<rect x="'+(190+k*104)+'" y="'+(74+r*33)+'" width="96" height="26" fill="'+(lit[r+','+k]??'#2a1d24')+'"/>'
    }
  }else{
    // Unit price: recompute and replace a label that is off by more than double.
    paths='<path d="M90 96h330l40 40v190l-40 40H90Z" fill="none" stroke="white" stroke-width="3"/><circle cx="430" cy="231" r="11" fill="none" stroke="white" stroke-width="3"/>'
    paths+='<text x="124" y="156" fill="white" font-size="24" '+mono+'>SHELF   $6.00</text><text x="124" y="204" fill="white" font-size="24" '+mono+'>PACK    500 G</text>'
    paths+='<path d="M124 236h270" stroke="white" stroke-width="2"/><text x="124" y="290" fill="currentColor" font-size="30" '+mono+' font-weight="bold">$1.20 / 100 G</text>'
    paths+='<text x="560" y="156" fill="#8a9098" font-size="21" '+mono+'>STORE LABEL</text><text x="560" y="204" fill="#FF4F6D" font-size="30" '+mono+'>$12.00 / 100 G</text><path d="M552 194h274" stroke="#FF4F6D" stroke-width="4"/>'
    paths+='<text x="560" y="260" fill="#8a9098" font-size="21" '+mono+'>OFF BY 10×</text><path d="M560 300h200" stroke="currentColor" stroke-width="7"/><path d="M748 284l22 16-22 16" fill="none" stroke="currentColor" stroke-width="7"/>'
  }
  return '<svg viewBox="0 0 900 450" aria-hidden="true">'+paths+'</svg>'
}

export function createReader(input,dialog,projects){
  const style=document.createElement('link')
  style.rel='stylesheet'
  style.href='detail.css'
  const loaded=new Promise(resolve=>{style.onload=style.onerror=resolve})
  document.head.append(style)
  let current=0,frame=0,progress=0,entering=false,pending=false
  const name=i=>projects[i].querySelector('.name').textContent
  function draw(i){
    current=input.index=i
    input.select?.(i)
    const [title,intro,heading,note,palette]=stories[i]
    const cn=document.documentElement.lang==='zh-CN'
    const t=pair=>pair[+cn]
    dialog.style.setProperty('--accent',palette[0])
    dialog.innerHTML=`
      <div class="bar">
        <button class="return" autofocus>← &nbsp;${cn?'返回作品':'Back to work'}</button>
        <span>0${i+1} &nbsp;/&nbsp; 03</span>
      </div>
      <div class="reading"></div>
      <article tabindex="0">
        <div class="lead">
          <div class="headline">
            <span class="kicker">${cn?'个人项目':'Side project'} &nbsp; / &nbsp; ${projects[i].querySelector('.category').textContent}</span>
            <h2 id="title">${name(i)}</h2>
          </div>
          <img class="still" src="${projects[i].querySelector('img').src}" width="1024" height="508" alt="${name(i)}">
          <div class="brief">
            <h3>${t(title)}</h3>
            <div><p>${t(intro)}</p><div class="palette">${palette.map(c=>'<span style="--swatch:'+c+'">'+c+'</span>').join('')}</div></div>
          </div>
        </div>
        <section class="story">
          <figure>${study(i)}
            <figcaption><b>${t(heading)}</b><span>${t(note)}</span></figcaption>
          </figure>
          <button class="next"><span>${cn?'下一个作品':'Next project'} ↗</span>${name((i+1)%3)}</button>
        </section>
      </article>`
    const article=dialog.querySelector('article')
    const line=dialog.querySelector('.reading')
    article.onscroll=()=>line.style.transform='scaleX('+article.scrollTop/Math.max(1,article.scrollHeight-article.clientHeight)+')'
    dialog.querySelector('.return').onclick=leave
    dialog.querySelector('.next').onclick=()=>{
      if(!entering||progress<1)return
      draw((current+1)%3)
      history.replaceState({piece:current},'')
      dialog.querySelector('article').focus({preventScroll:true})
    }
  }
  // Hand off to the native resolution cover before the camera gets too close.
  // Reversing from any point reuses the same path without scrolling the page.
  function fly(forward){
    cancelAnimationFrame(frame)
    entering=forward
    const animated=input.motion.matches&&!input.list&&document.querySelector('#work.gallery')
    if(!forward&&animated)document.querySelector('#work').scrollIntoView({behavior:'instant'})
    input.flying=!!animated
    input.snap=!forward&&progress===1
    input.sync()
    let previous=performance.now()
    function advance(now){
      const dt=Math.min(55,Math.max(0,now-previous))
      previous=now
      progress=animated?Math.min(1,Math.max(0,progress+dt/(forward?690:-620))):Number(forward)
      const t=Math.min(1,progress/.92)
      input.zoom=t*t*(3-2*t)
      dialog.style.opacity=animated?Math.min(1,Math.max(0,(progress-.46)/.48)):1
      if(progress!==Number(forward)){
        frame=requestAnimationFrame(advance)
      }else{
        input.flying=false
        if(!forward){
          dialog.close()
          projects[current].focus({preventScroll:true})
        }
        input.sync()
      }
    }
    advance(previous)
  }
  function leave(){
    if(entering){
      entering=false
      history.back()
    }
  }
  dialog.oncancel=e=>{e.preventDefault();leave()}
  addEventListener('popstate',e=>{
    if(e.state?.piece!=null)open(e.state.piece,false)
    else if(dialog.open)fly(false)
  })
  async function open(i,push=true){
    if(pending)return
    pending=true
    await loaded
    pending=false
    draw(i)
    if(push)history.pushState({piece:i},'')
    if(!dialog.open)dialog.showModal()
    dialog.querySelector('article').focus({preventScroll:true})
    fly(true)
  }
  return open
}
