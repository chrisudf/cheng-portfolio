// Each poster is paired with a bilingual case study and screenshot groups.
// Group [row, ...shots], shot [stem, width, height or [en, zh], caption].
const stories=[
  {
    title:['Prices, valuation and filings in one watchlist','集中查看行情、估值与公告'],
    intro:['TickerWing is a mobile app for following a stock watchlist. Each row shows the current price, its position relative to a chosen valuation range and any active risk flags. The detail page adds a price chart and recent company filings.',
      'TickerWing 是一款自选股跟踪应用。列表中的每一行显示现价、相对于设定估值区间的位置，以及当前的风险提示。详情页提供价格走势和公司近期公告。'],
    decisions:[
      ['Separating live and scanned data','区分实时数据与扫描数据'],
      ['Quotes update throughout the day, while risk flags come from the most recent scan. The interface shows both timestamps so that the two are not confused.',
       '行情随成交更新，风险提示则来自最近一次扫描。界面分别标注两者的更新时间，避免混淆。'],
      ['If the WebSocket disconnects during trading, the app falls back to polling every 15 seconds. Both the stream and the polling pause when the app is in the background.',
       '交易时段内如 WebSocket 断开，应用会改为每 15 秒轮询一次报价。应用进入后台后，推送连接与轮询均会暂停。']
    ],
    flow:[['Quotes + scans','FastAPI','WebSocket / HTTP','React Native'],['行情与扫描结果','FastAPI','WebSocket / HTTP','移动端自选列表']],
    stack:'React Native · Expo · TypeScript · FastAPI · WebSocket · Firebase',
    repo:'tickerwing',
    facts:[['15 s',['Fallback interval during trading','交易时段备用轮询间隔']],['5 min',['Fallback interval when the market is closed','休市时备用轮询间隔']]],
    groups:[[true,
      ['wing-list',540,1169,['Live prices alongside risk flags from the last scan','实时行情和上次扫描的风险提示']],
      ['wing-detail',540,1169,['A year of closing prices against the selected range','过去一年的收盘价与设定的估值区间']]]],
    source:['Expo web build with market data from 14 Dec 2026.','截自 Expo 网页版，使用 2026 年 12 月 14 日的收盘数据。']
  },
  {
    title:['Price alerts across two supermarkets (more to come)','两家超市的到价提醒（更多超市陆续加入）'],
    intro:['Price Cart is a Chrome extension that shows Coles and Woolworths prices side by side on the product page. Items can be saved to a list with a target price, and an alert is sent when the target is reached.',
      'Price Cart 是一款 Chrome 插件，在商品页并列显示 Coles 与 Woolworths 的价格。商品可加入清单并设置目标价，到价时发送提醒。'],
    decisions:[
      ['Comparing on a like-for-like basis','统一比价口径'],
      ['Products are matched by barcode, and any purchase condition is shown next to the unit price. In the example, Woolworths charges $3.50 each when buying two, and $5.50 for a single bottle.',
       '插件通过条形码匹配同款商品，并在折算单价旁标注优惠条件。以示例中的椰子水为例，Woolworths 购买两瓶时每瓶 $3.50，单瓶售价为 $5.50。'],
      ['Coles prices are collected from the pages a user visits, and tracked Woolworths items are checked daily. Each price shows when it was recorded, and the list is stored locally in the browser.',
       'Coles 价格取自用户浏览过的商品页，清单中的 Woolworths 商品每日检查一次。每个价格均标注采集时间，清单保存在本地浏览器中。']
    ],
    flow:[['Product page','Barcode match','Unit price','List + alerts'],['商品页','条形码匹配','折算单价','清单与提醒']],
    stack:'JavaScript · Chrome Manifest V3 · Shadow DOM · Resend',
    repo:'price-cart-extension',
    facts:[['$5.50',['One bottle at Woolworths in the demo','示例中 Woolworths 单瓶售价']],['$3.50',['Per bottle when buying two','买两瓶时的每瓶单价']]],
    groups:[[true,
      ['cart-overlay',1000,818,['Both prices, including the minimum quantity for the deal','同款比价和多件优惠的购买条件']],
      ['cart-list',600,[981,951],['Price targets and paused alerts','目标价与暂停提醒的商品']]],
      [false,['cart-mail',1000,481,['The email sent when a price hits its target','商品达到目标价时的邮件']]]],
    source:['Extension running on saved sample data. The product page and mail window are mockups.','插件使用保存的样例数据运行，商品页背景和邮件外框为示意。']
  },
  {
    title:['Scheduled market scans and reports','定时市场扫描与报告'],
    intro:['Watchlist Scanner is a Python service that monitors a US stock watchlist from Brisbane. It emails a short update after the open and a ranked report before the close, and checks SEC filings every 15 minutes between scans.',
      'Watchlist Scanner 是一个 Python 服务，用于在布里斯班跟踪美股自选股。它在开盘后发送异动速报，收盘前发送按优先级排序的报告，并在两次扫描之间每 15 分钟检查一次 SEC 公告。'],
    decisions:[
      ['Scheduling across time zones','跨时区调度与漏跑检查'],
      ['New York observes daylight saving time and Brisbane does not. Runs and retries are scheduled in Brisbane time, and each one first checks the New York trading window.',
       '纽约实行夏令时，布里斯班则不实行。任务与重试按布里斯班时间安排，每次执行前先核对纽约的交易窗口。'],
      ['A separate check compares the reports generated with the exchange calendar: two on a full trading day, one on a half-day and none on a holiday.',
       '另有一项检查按交易日历核对报告数量：完整交易日两份，半日市一份，休市日零份，以便发现漏跑并避免节假日误报。']
    ],
    flow:[['Quotes + filings','Python / pandas','Ranked signals','Email report'],['行情与公告','Python / pandas','信号分级','邮件简报']],
    stack:'Python · pandas · yfinance · SEC EDGAR · cron · Resend',
    repo:'watchlist-scanner',
    facts:[['2',['Reports per full trading day','完整交易日的简报数']],['15 min',['Between SEC filing checks','SEC 公告检查间隔']]],
    groups:[[false,
      ['scan-table',1400,629,['Watchlist overview ranked by priority','按优先级排序的自选股概览']],
      ['scan-card',1000,[567,517],['The checks behind a single signal','单只标的的信号依据']],
      ['scan-pe',1400,715,['Historical P/E percentiles and forward estimates from the companion SEC backend','配套 SEC 后端展示的历史市盈率分位与未来预期']]]],
    source:['Watchlist only, 14 Dec 2026.','2026 年 12 月 14 日的报告，仅展示自选股。']
  },
  {
    title:['A portfolio rendered in WebGL','以 WebGL 实现的作品集'],
    intro:['Blackwall is the interactive scene behind this site. The entrance, project panels and skyline share one native WebGL scene. Visitors can hold the entrance control to move through it, or use the navigation to go directly to a section.',
      'Blackwall 是本站的交互场景。入口、项目展板与城市天际线位于同一个原生 WebGL 场景中。访客可长按入口按钮进入，也可通过导航直接前往各个区域。'],
    decisions:[
      ['Reducing rendering cost','控制渲染开销'],
      ['The ground reflection does not need full resolution. The mirrored view is rendered at 45% of the scene’s width and height, then distorted with noise to suggest a wet surface.',
       '地面倒影无需全分辨率渲染。镜像画面的宽高均为主画面的 45%，再以噪声扰动采样位置，模拟湿润地面。'],
      ['The four covers share one texture atlas. Animation on the centre panel runs in the shader, so it also appears in the reflection. When a project opens, the camera stops and text and images are laid out by the browser.',
       '四张封面共用一张纹理图集。居中展板的动效由着色器绘制，因此同步出现在倒影中。打开项目详情后相机停止，正文与图片由浏览器排版。']
    ],
    flow:[['Scene geometry','GLSL shaders','Mirror pass','Final frame'],['场景几何','GLSL 着色器','镜像渲染','画面合成']],
    stack:'WebGL · GLSL · JavaScript · CSS',
    repo:'cheng-portfolio',
    facts:[['1',['WebGL context','WebGL 上下文']],['45%',['Reflection width & height','倒影宽高比例']]],
    source:['Drag the divider to compare two renders from the same camera.','拖动分隔线，对比同一机位下的线框和最终画面。']
  }
]

// Small, hand-drawn glyphs shared by the stack and the data flow.
const paths={
  mobile:'M7 2h10v20H7zM10 18h4',
  code:'M8 6l-6 6 6 6m8-12 6 6-6 6M14 3l-4 18',
  data:'M4 6a8 3 0 1 0 16 0a8 3 0 1 0-16 0v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0',
  box:'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10',
  pulse:'M1 12h6l3-8 4 16 3-8h6',
  screen:'M2 4h20v15H2zM2 9h20M5 6.5h2',
  mail:'M2 5h20v14H2zM2 5l10 8L22 5',
  check:'M4 6h16M4 12h11M4 18h6M14 17l3 3 5-7'
}
const icon=id=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[id]}"/></svg>`
const techIcon=tech=>{
  if(/React|Expo/.test(tech))return 'mobile'
  if(/FastAPI|pandas|SEC|Firebase/.test(tech))return 'data'
  if(/Chrome|CSS/.test(tech))return 'screen'
  if(/WebGL|Shadow DOM/.test(tech))return 'box'
  if(/WebSocket|yfinance|cron/.test(tech))return 'pulse'
  return tech==='Resend'?'mail':'code'
}
const diagrams=[['pulse','data','code','mobile'],['screen','code','check','pulse'],['data','code','pulse','mail'],['box','code','pulse','screen']]

export function createReader(input,dialog,projects){
  const style=document.createElement('link')
  style.rel='stylesheet'
  style.href='detail.css'
  const loaded=new Promise(resolve=>{style.onload=style.onerror=resolve})
  document.head.append(style)
  let current=0,frame=0,progress=0,entering=false,pending=0
  const url=i=>'#work/'+projects[i].dataset.slug
  const name=i=>projects[i].querySelector('.name').textContent
  function draw(i){
    current=input.index=i
    input.select?.(i)
    const {title,intro,decisions,flow,stack,repo,groups,source,facts}=stories[i]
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
              <a href="shots/${file}-${cn?'zh':'en'}.webp" target="_blank" rel="noopener"><img src="shots/${file}-${cn?'zh':'en'}.webp" width="${w}" height="${h}" alt="${t(caption)}" loading="lazy" decoding="async" onerror="this.closest('.shots').hidden=true"></a>
              <p>${t(caption)}</p>
            </div>`}).join('')}
          </div>`
    }
    const link=`<a class="repo" href="https://github.com/chrisudf/${repo}" target="_blank" rel="noopener">${cn?'在 GitHub 查看源码':'View source on GitHub'} ↗</a>`
    const preview=groups?groups.map(group).join(''):`
      <div class="compare">
        <img src="${projects[i].querySelector('img').src}" width="1024" height="508" alt="${cn?'最终画面':'Final render'}">
        <img class="wire" src="${projects[i].querySelector('.mesh').src}" width="1024" height="508" alt="${cn?'线框':'Wireframe'}">
        <span>${cn?'线框':'Wireframe'}</span><span>${cn?'成片':'Render'}</span>
        <i aria-hidden="true"></i>
        <input type="range" min="0" max="100" value="50" aria-label="${cn?'线框占比':'Wireframe percentage'}">
      </div>`
    dialog.style.setProperty('--accent',getComputedStyle(projects[i]).getPropertyValue('--tone'))
    dialog.innerHTML=`
      <div class="bar">
        <button class="return" autofocus>← &nbsp;${cn?'返回作品':'Back to work'}</button>
        <div><button class="language">${cn?'EN':'中文'}</button><span>0${i+1} &nbsp;/&nbsp; 0${projects.length}</span></div>
      </div>
      <div class="reading"></div>
      <article tabindex="0">
        <div class="lead">
          <div class="headline">
            <span class="kicker">${cn?'个人项目':'Side project'} &nbsp; / &nbsp; ${projects[i].querySelector('.category span').textContent}</span>
            <h2 id="title">${name(i)}</h2>
          </div>
          <img class="still" src="${projects[i].querySelector('img').src}" width="1024" height="508" alt="${name(i)}">
          <div class="brief">
            <h3>${t(title)}</h3>
            <div><p>${t(intro)}</p>
              <p class="stack">${stack.split(' · ').map(tech=>'<span>'+icon(techIcon(tech))+tech+'</span>').join('')}</p>
              ${link}
            </div>
          </div>
        </div>
        <section class="shots" data-app="${projects[i].dataset.slug}">
          <div class="shots-head"><b>${groups?(cn?'产品截图':'Product preview'):(cn?'渲染对比':'Render comparison')}</b><span>${t(source)}${cn||!groups?'':' English labels are translations of the Chinese interface.'}</span></div>
          ${preview}
        </section>
        <section class="notes">
          <b class="kicker">${cn?'工程取舍':'Engineering decisions'}</b>
          <div class="decision">
            <h3>${t(decisions[0])}</h3>
            <div><p>${t(decisions[1])}</p><p>${t(decisions[2])}</p></div>
          </div>
          <div class="facts">${facts.map(([value,label])=>`<div><strong>${value}</strong><span>${t(label)}</span></div>`).join('')}</div>
          <b class="kicker">${cn?'数据流程':'Data flow'}</b>
          <ol class="flow">${t(flow).map((label,j)=>'<li>'+icon(diagrams[i][j])+label+'</li>').join('')}</ol>
          ${link}
        </section>
        <section class="story">
          <button class="next"><span>${cn?'下一个作品':'Next project'} ↗</span>${name((i+1)%projects.length)}</button>
        </section>
      </article>`
    const article=dialog.querySelector('article')
    const slider=article.querySelector('input')
    if(slider)slider.oninput=()=>slider.parentElement.style.setProperty('--cut',slider.value+'%')
    const line=dialog.querySelector('.reading')
    article.onscroll=()=>line.style.transform='scaleX('+article.scrollTop/Math.max(1,article.scrollHeight-article.clientHeight)+')'
    dialog.querySelector('.language').onclick=()=>{
      const section=[...article.children].reverse().find(el=>el.offsetTop<=article.scrollTop+80)
      document.querySelector('#lang').click()
      draw(i)
      const next=dialog.querySelector('article')
      if(section)next.scrollTop=next.querySelector('.'+section.className).offsetTop-80
      if(slider){
        const replacement=next.querySelector('input')
        replacement.value=slider.value
        replacement.oninput()
      }
      dialog.querySelector('.language').focus({preventScroll:true})
    }
    dialog.querySelector('.return').onclick=leave
    dialog.querySelector('.next').onclick=()=>{
      if(!entering||progress<1)return
      draw((current+1)%projects.length)
      history.replaceState(history.state,'',url(current))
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
      if(history.state?.fromGallery)history.back()
      else{
        history.replaceState(null,'','#work')
        fly(false)
      }
    }
  }
  dialog.oncancel=e=>{e.preventDefault();leave()}
  addEventListener('popstate',()=>{
    if(dialog.open&&!location.hash.startsWith('#work/'))fly(false)
  })
  async function open(i,push=true){
    const request=++pending
    await loaded
    if(request!==pending||(!push&&location.hash!==url(i)))return
    draw(i)
    if(push)history.pushState({fromGallery:true},'',url(i))
    if(!dialog.open)dialog.showModal()
    dialog.querySelector('article').focus({preventScroll:true})
    fly(true)
  }
  return open
}
