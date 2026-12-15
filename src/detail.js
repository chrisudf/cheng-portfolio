// Each story: title, intro, study heading, study note, palette, stack, repository,
// screenshot groups. Screenshots live in shots/<name>-<en|zh>.webp. A group is
// [row, ...shots]: side by side when row is true, stacked otherwise. A shot is [name,
// width, height, caption], with height as [en, zh] when the two files differ. In a row
// the ratio sets each column so the shots share one height.
const stories=[
  [
    ['Your watchlist, with context','带着上下文的自选股'],
    ['An Android app for the stocks I follow. Each row shows the live price, how far it sits from its own value zone and which risk lights are on. Tap a ticker for the chart, valuation, insider trades, new filings and what the big 13F funds did last quarter. Quotes stream over a WebSocket from my own FastAPI backend, and alerts reach the phone through Firebase.',
     '一款跟踪自选股的安卓 app。每一行显示实时价格、离它自己的价值区有多远、亮了哪几盏风险灯。点进个股，能看到走势、估值、内部人交易、新公告，以及大机构上一季度在 13F 里的增减仓。行情由我自己写的 FastAPI 后端经 WebSocket 推送，提醒通过 Firebase 推到手机。'],
    ['Valuation band','估值区间'],
    ['Price is earnings times a multiple. Draw the range of multiples a stock has traded at over the years and today’s price lands somewhere inside that band. The marker shows how far it sits from the cheap edge and from the expensive one.',
     '价格等于每股收益乘以市盈率。把一只股票多年来的市盈率范围画成一条带，今天的价格就落在带里的某个位置。标记显示它离便宜的一边和贵的一边各有多远。'],
    ['#3DF5C8','#2A6F97','#0B1620'],
    'React Native · Expo · TypeScript · FastAPI · WebSocket · Firebase',
    'tickerwing',
    [[true,
      ['wing-list',540,1169,['Watchlist: live price, distance to the value zone and risk lights','自选列表：实时价格、离价值区的距离和风险灯']],
      ['wing-detail',540,1169,['Ticker page: a year of closes against the value zone','个股页：一年的收盘走势和价值区']]]],
    ['Captured from the app running on real data from the 14 Dec 2026 close.','截自 app 实际运行，数据是 2026-12-14 收盘。']
  ],
  [
    ['The market, read twice a day','每天读两遍市场'],
    ['A Python scanner on a small cloud server. Shortly after the open and again before the close it works through every stock on the watchlist: value zone, trend and drawdown, new 8-K filings, share offerings, insider buying and unusual options volume. Then it sends one email, sorted by what can be acted on, down to a specific option contract. Between scans it checks SEC filings every 15 minutes, and more than nine hundred tests keep each signal honest.',
     '一个跑在小型云服务器上的 Python 扫描器。开盘后不久和收盘前各跑一次，逐只检查自选股：价值区、趋势和回撤、新的 8-K 公告、增发、内部人买入和异常期权成交。然后发出一封邮件，按能不能动手排序，具体到哪一张期权合约。两次扫描之间每 15 分钟查一次 SEC 公告，九百多个测试守着每一条信号。'],
    ['Signal triage','信号分级'],
    ['Every row is a stock and every column a check. Most cells stay dark. Only a cell that turns red or orange earns a line in the email.',
     '每一行是一只股票，每一列是一项检查。大多数格子保持暗色，只有亮成红色或橙色的那一格，才会写进邮件。'],
    ['#FF8A1F','#FF2E63','#140D12'],
    'Python · pandas · yfinance · SEC EDGAR · cron · Resend',
    'watchlist-scanner',
    [[false,
      ['scan-table',1400,629,['The overview table, sorted by what can be acted on','概览表，按能不能动手排序']],
      ['scan-pe',1400,715,['The PE page in the companion SEC backend: where each stock’s multiple sits in its own history, next to forward estimates','配套 SEC 后端里的 PE 分位页：每只股票的市盈率在自己历史里的位置，旁边是前瞻预期']],
      ['scan-card',1000,[567,517],['One stock’s signal, with a suggested put to sell','单只股票的信号，附一张建议卖出的看跌期权']]]],
    ['Captured from the report and the PE page for the 14 Dec 2026 close, watchlist only.','截自 2026-12-14 收盘的报告和 PE 分位页，只含自选股。']
  ],
  [
    ['Two shelves, one price','两家货架，一个价格'],
    ['A Chrome extension that compares Coles and Woolworths while you shop. On a product page it finds the same item at the other store by its barcode and compares multi-buy deals per unit. Items go on a list with a target price. Woolworths prices are checked every day at noon, and a notification or an email arrives when something reaches its target. It runs in your own browser, so the stores see an ordinary visit instead of a scraper.',
     '一个 Chrome 插件，逛超市网站时直接比较 Coles 和 Woolworths 的价格。在商品页上，它按条形码找到另一家的同一件商品，多件优惠按单件折算后再比。商品可以加进清单并设目标价；Woolworths 的价格每天中午查一次，到价时弹通知或发邮件。它跑在你自己的浏览器里，超市看到的是一次普通访问，而不是爬虫。'],
    ['Unit price check','单价核对'],
    ['Divide the shelf price by the pack size and compare the result with the unit price the store prints. When the two differ by more than double, the extension shows its own number instead.',
     '用售价除以规格，再和店家标出的单价对比。两者相差两倍以上时，插件改为显示自己算出的单价。'],
    ['#C6FF3D','#FF4F6D','#111417'],
    'JavaScript · Chrome Manifest V3 · Shadow DOM · Resend',
    'price-cart-extension',
    [[true,
      ['cart-overlay',1000,818,['The overlay on a product page: the same item at both stores','商品页浮层：同一件商品在两家的价格']],
      ['cart-list',600,[981,951],['The price list: target prices, a paused item and a match at both stores','比价清单：目标价、暂停的条目，以及两家都到价的商品']]],
     [false,
      ['cart-mail',1000,481,['The alert email when items reach their target','到价提醒邮件']]]],
    ['The extension’s real code running on saved product data. The product page behind the overlay is a placeholder, and the email is the extension’s own template in a plain mail frame.','插件的真实代码，跑在保存下来的商品数据上；浮层后面的商品页是占位图，邮件是插件自己的模板，套了一个简单的邮件框。']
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
    const [title,intro,heading,note,palette,stack,repo,groups,source]=stories[i]
    const cn=document.documentElement.lang==='zh-CN'
    const t=pair=>pair[+cn]
    const size=([,w,h])=>[w,Array.isArray(h)?h[+cn]:h]
    const ratio=s=>{const [w,h]=size(s);return w/h}
    const group=([row,...shots])=>{
      // A row shares one height, so each column gets its image's aspect ratio in fr.
      const columns=row?shots.map(s=>ratio(s).toFixed(3)+'fr').join(' '):'1fr'
      const span=row?shots.reduce((sum,s)=>sum+ratio(s),0):Math.max(...shots.map(ratio))
      const mixed=row&&shots.some(s=>ratio(s)>1)&&shots.some(s=>ratio(s)<1)
      // Stacked shots keep their relative pixel widths, and a stack is at most 0.78 of its
      // widest file, so text in every screenshot comes out at about the same size.
      const widest=Math.max(...shots.map(([,w])=>w))
      return `
          <div class="frames${row?' row':''}${mixed?' mixed':''}" style="grid-template-columns:${columns};--span:${span.toFixed(3)}${row?'':`;--cap:${Math.round(widest*.78)}px`}">${shots.map(s=>{const [file,,,caption]=s,[w,h]=size(s);return`
            <div class="shot"${row?'':` style="max-width:${(100*w/widest).toFixed(1)}%"`}>
              <a href="shots/${file}-${cn?'zh':'en'}.webp" target="_blank" rel="noopener"><img src="shots/${file}-${cn?'zh':'en'}.webp" width="${w}" height="${h}" alt="${cn?'查看原图':'Open full-size screenshot'}" loading="lazy" decoding="async" onerror="this.closest('.shots').hidden=true"></a>
              <p>${t(caption)}</p>
            </div>`}).join('')}
          </div>`
    }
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
            <div><p>${t(intro)}</p>
              <p class="stack">${stack}</p>
              <a class="repo" href="https://github.com/chrisudf/${repo}" target="_blank" rel="noopener">${cn?'GitHub 上的源码':'Source on GitHub'} ↗</a>
              <div class="palette">${palette.map(c=>'<span style="--swatch:'+c+'">'+c+'</span>').join('')}</div></div>
          </div>
        </div>
        <section class="shots">
          <div class="shots-head"><b>${cn?'真实截图':'Screenshots'}</b><span>${t(source)}${cn?'':' The interface is in Chinese; labels were translated for this page.'}</span></div>
${groups.map(group).join('')}
        </section>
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
