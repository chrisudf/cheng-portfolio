// Each poster is paired with a bilingual case study and screenshot groups.
// Group [row, ...shots], shot [stem, width, height or [en, zh], caption].
const stories=[
  {
    title:['Your watchlist, beyond the price.','股价之外，还要看什么？'],
    intro:['A price change tells me very little on its own. I built TickerWing to see how close a stock is to my valuation range, which risk flags are on and what the company just filed. A tap opens the chart and the filings behind the numbers.',
      '光看涨跌幅，我很难判断哪只股票值得细看。我做了 TickerWing，把现价、我设定的估值区间和风险提示放在同一行。点开一只股票，就能对照走势图，查到公司最近提交的公告。'],
    decisions:[
      ['Two clocks, one screen','两种更新频率，一张自选列表'],
      ['Quotes change throughout the day. Risk flags come from the last scan. I show both timestamps so a fresh price never makes an older assessment look live.',
       '股价随成交更新，风险提示却来自上一次扫描。我把两个更新时间分别标出来，避免让人误以为刚跳动的行情也更新了风险判断。'],
      ['If the WebSocket drops during trading, the app checks prices every 15 seconds. It pauses both the stream and the fallback when it moves to the background.',
       '交易时段如果 WebSocket 断开，应用就改为每 15 秒请求一次报价。切到后台时，推送连接和轮询都会暂停。']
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
    title:['Two supermarkets. One shopping list.','两家超市，一张清单。'],
    intro:['I used to switch tabs to check if a special was really cheaper. Price Cart puts both prices on the product page. I can save an item, set a target and get an alert when the price drops.',
      '看到超市特价，我总要切到另一家网站，确认到底哪边划算。现在打开商品页就能看到两家的价格，还能把商品加入清单，设好目标价，到价时收到提醒。'],
    decisions:[
      ['What does one actually cost?','买几件，才能拿到这个单价？'],
      ['I match products by barcode and keep the purchase condition next to the price. In this example, Woolworths charges $3.50 each only if you buy two. A single bottle costs $5.50.',
       '我用条形码匹配同款商品，把优惠条件和折算后的单价放在一起。以图里的椰子水为例，Woolworths 要买两瓶才是每瓶 $3.50，只买一瓶是 $5.50。'],
      ['Coles prices come from pages you visit. The extension checks tracked Woolworths items daily and shows when each price was seen. Your list stays in the browser.',
       'Coles 的价格来自你浏览过的商品页，Woolworths 清单里的商品每天检查一次。插件会标明每个价格的采集时间，清单保存在本地浏览器里。']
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
    title:['Two scans. One clear picture.','一天两次扫描，先看重要变化。'],
    intro:['US markets trade through the night in Brisbane. I built a Python scanner that emails me a short update after the open and a ranked report before the close. Between scans it checks SEC filings every 15 minutes.',
      '在布里斯班，美股交易时段横跨深夜。我写了一个 Python 扫描器，开盘后发一封异动速报，收盘前再把自选股按优先级整理成邮件。两次扫描之间，它每 15 分钟检查一次 SEC 公告。'],
    decisions:[
      ['When is a missing report a bug?','没收到邮件，是休市还是漏跑？'],
      ['New York changes its clocks twice a year. Brisbane doesn’t. I schedule retries in Brisbane time and check the New York trading window before each run.',
       '纽约每年要调两次时钟，布里斯班全年不变。我在本地安排多个执行和重试时间，每次先按纽约时间核对交易窗口。'],
      ['A separate check compares generated reports with the exchange calendar. It expects two on a full day, one on a half-day and none on a holiday.',
       '我另做了一道检查，按交易日历核对报告数量。正常交易日两份，半日市一份，休市零份。这样能发现漏跑，也不会在节假日误报。']
    ],
    flow:[['Quotes + filings','Python / pandas','Ranked signals','Email report'],['行情与公告','Python / pandas','信号分级','邮件简报']],
    stack:'Python · pandas · yfinance · SEC EDGAR · cron · Resend',
    repo:'watchlist-scanner',
    facts:[['2',['Reports per full trading day','完整交易日的简报数']],['15 min',['Between SEC filing checks','SEC 公告检查间隔']]],
    groups:[[false,
      ['scan-table',1400,629,['Watchlist overview ranked by priority','按优先级排序的自选股概览']],
      ['scan-card',1000,[567,517],['A closer look at the checks behind one signal','展开单只标的，查看信号依据']],
      ['scan-pe',1400,715,['Historical P/E percentiles and forward estimates from the companion SEC backend','配套 SEC 后端展示的历史市盈率分位与未来预期']]]],
    source:['Watchlist only, 14 Dec 2026.','2026 年 12 月 14 日的报告，仅展示自选股。']
  },
  {
    title:['From a mesh to a city at night.','从一组网格到一座夜城。'],
    intro:['I wanted moving between projects to feel like walking through a gallery. I built the gate, floating panels and skyline in one WebGL scene. Hold down the entrance control to fly through, or go straight to the work with the navigation.',
      '我想让浏览作品的过程像走进一座展厅。于是我用原生 WebGL 把闸门、悬浮展板和城市天际线放在同一个场景里。长按可以穿过闸门，也能从导航直接进入展厅。'],
    decisions:[
      ['Where can I spend fewer pixels?','哪些地方可以少画一些像素？'],
      ['The wet pavement only needs a soft reflection. I render a mirrored view at 45% of the scene’s width and height, then distort it with noise to suggest water between the tiles.',
       '湿地砖上的倒影本来就模糊。我把镜像画面的宽高各缩到主画面的 45%，再用噪声扰动采样位置，模拟砖缝里的积水。'],
      ['All four covers share a texture. I animate the centre panel in the shader, so the effect also appears in its reflection. When you open a project, the camera stops and the browser takes over the text and images.',
       '四块展板共用一张纹理图集。居中封面的动效由着色器绘制，地面倒影也跟着变化。打开详情后，相机停下，正文和图片交给浏览器排版。']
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
