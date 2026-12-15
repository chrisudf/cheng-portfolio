const $ = selector => document.querySelector(selector)
const $$ = selector => [...document.querySelectorAll(selector)]
const dialog = $('dialog')
const projects = $$('.project')
let chinese = navigator.language.startsWith('zh')
const theme=$('#theme')
let red=false
try{
  red=localStorage.chengTheme==='red'
  if(localStorage.chengLang)chinese=localStorage.chengLang==='zh'
}catch{}
const themeColor=$('meta[name=theme-color]')
function applyTheme(){
  document.documentElement.classList.toggle('red',red)
  themeColor.content=red?'#0e0507':'#03090c'
  theme.setAttribute('aria-pressed',red)
}
applyTheme()
theme.onclick=()=>{
  red=input.red=!red
  applyTheme()
  if(motion.matches){
    $('.world').animate({translate:['-7px','11px','-3px','0','3px','0']},{duration:320,easing:'steps(7)'})
    $('.glitch').animate({opacity:[1,0,1,0]},320)
  }
  try{localStorage.chengTheme=red?'red':'teal'}catch{}
}
let reader
function prepareReader(){
  return reader ??= import('./detail.js').then(m=>m.createReader(input,dialog,projects)).catch(()=>{
    reader=null
    return index=>{
      const copy=projects[index].querySelector('img').cloneNode()
      dialog.replaceChildren(copy,projects[index].querySelector('.name').cloneNode(true))
      dialog.onclick=()=>dialog.close()
      dialog.showModal()
    }
  })
}
projects.forEach((project,index)=>project.onclick=async()=>{
  const open=await prepareReader()
  if(!dialog.open)open(index)
})
const views = $$('.view button:not(#spaceView)')
views.forEach((button,i) => button.onclick = () => {
  input.list=true
  input.flat?.()
  $('.projects').classList.toggle('rows',i===1)
  work.scrollIntoView({behavior:'instant'})
  views.forEach(item => item.setAttribute('aria-pressed',item===button))
})
function menu(open){
  $('#nav').classList.toggle('open',open)
  $('#menu').setAttribute('aria-expanded',open)
}
$('#menu').onclick = () => menu(!$('#nav').classList.contains('open'))
document.addEventListener('keydown',e => {
  if (e.key === 'Escape' && $('#nav').classList.contains('open')) {
    menu(false)
    $('#menu').focus()
  }
})
document.addEventListener('click',e=>{
  if (!e.target.closest('#menu')) menu(false)
})
function translate(){
  document.documentElement.lang = chinese ? 'zh-CN':'en'
  $$('[data-zh]').forEach(img=>{
    img.dataset.en ??= img.src
    const src=chinese?img.dataset.zh:img.dataset.en
    if(img.src!==src)img.src=src
  })
  $$('[data-cn]').forEach(el => {
    el.dataset.en ??= el.textContent
    el.textContent = chinese ? el.dataset.cn : el.dataset.en
  })
  for (const [el,en,cn] of [
    [$('.help button'),'Previous project','上一个项目'],[$('.help button:last-child'),'Next project','下一个项目'],
    [theme,'Red / Teal','红色 / 蓝绿色'],[views[0],'Grid','网格视图'],[views[1],'List','列表视图'],
    [$('#menu'),'Menu','菜单'],[$('#copy'),'Copy email','复制邮箱'],[$('#lang'),'切换为中文','Switch to English']
  ]) {
    el.title = chinese ? cn : en
    el.setAttribute('aria-label',el.title)
  }
}
$('#lang').onclick = () => {
  chinese = !chinese
  translate()
  try{localStorage.chengLang=chinese?'zh':'en'}catch{}
}
translate()
let reset
$('#copy').onclick = async () => {
  const text = $('#copy span')
  const email = $('.email a')
  clearTimeout(reset)
  try {
    await navigator.clipboard.writeText(email.textContent)
    const box=email.getBoundingClientRect()
    input.tx=(box.left+box.width/2)/innerWidth
    input.ty=1-(box.top+box.height/2)/scene.clientHeight
    input.sent=performance.now()
    text.textContent = chinese ? '已复制':'Copied'
  } catch {
    const range = document.createRange()
    range.selectNodeContents(email)
    const selection = window.getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    text.textContent = chinese ? '已选中邮箱':'Email selected'
  }
  reset = setTimeout(()=>text.textContent='',2200)
}
const format = new Intl.DateTimeFormat('en-GB',{timeZone:'Australia/Brisbane',timeStyle:'medium'})
let timer
new IntersectionObserver(([entry])=>{
  clearInterval(timer)
  if (entry.intersectionRatio > 0) {
    const clock = () => $('#time').textContent = format.format(new Date())
    clock()
    timer = setInterval(clock,1000)
  }
},{threshold:.01}).observe($(".location"))

const scene = $('#home'), space=$('#space')
const breach = $('#breach')
const reticle = $('.reticle')
const flare = $('.flare')
const title = $('.bio')
const motion = matchMedia('(prefers-reduced-motion:no-preference)')
const input = {red,space,projects,dialog,motion,sync:syncScene,x:0,y:0,active:false,held:false,visible:false,hit:0,duration:1650}
let pointer, frame, loaded, render, crossing
scene.style.setProperty('--duration',input.duration+'ms')
const work = $('#work'),about=$('#about'),contact=$('#contact')
input.work=work
const links=$$('#nav a')
let selected
function enterWork(){
  if (!input.held || !input.running) return
  input.travel=1
  rest()
  if(location.hash!=='#work') history.pushState(null,'','#work')
  work.scrollIntoView({behavior:'instant'})
  work.focus({preventScroll:true})
}
function update(){
  frame = 0
  const {clientX:x,clientY:y,target,pointerType} = pointer
  const screen = x+'px '+y+'px'
  reticle.hidden = pointerType !== 'mouse'
  reticle.style.translate = screen
  reticle.classList.toggle('lock', !!target.closest('a,button'))
  if (!input.visible || !space.contains(target)) {input.active=false;flare.style.opacity=0;return}
  const dx = 2*x/innerWidth-1
  const dy = 2*y/scene.clientHeight-1
  Object.assign(input,{x:dx,y:dy,active:true})
  flare.style.translate = screen
  flare.style.opacity = 1
  title.style.translate = dx*9+'px '+dy*6+'px'
}
function track(e){
  if (!motion.matches || dialog.open) return
  pointer = e
  if (!frame) frame = requestAnimationFrame(update)
}
function hold(on){
  if (on === input.held) return
  clearTimeout(crossing)
  input.held = on
  scene.classList.toggle('holding',on)
  breach.setAttribute('aria-pressed',on)
  if (on) {
    input.hit = performance.now()
    crossing = setTimeout(enterWork,input.duration)
    input.origin = [input.x,input.y]
  }
}
function rest(){
  cancelAnimationFrame(frame)
  frame = 0
  hold(false)
  reticle.hidden = true
  input.active = false
  flare.style.opacity = 0
  title.style.translate = ''
}
function syncScene(){
  input.running = input.visible && motion.matches && !document.hidden && (!dialog.open||input.flying) && (!input.list || input.travel < 1 || input.station>0)
  if (!input.running||dialog.open) rest()
  if (input.running && !loaded){
    loaded = true
    const script = document.createElement('script')
    script.src = 'wall.js'
    script.onload = () => {
      render = window.createWall($('canvas'),input)
      render?.()
    }
    document.head.append(script)
  }
  render?.()
}
new IntersectionObserver(([e])=>{
  input.visible = e.intersectionRatio >= .002
  syncScene()
},{threshold:.002}).observe(space)
function travel(){
  const max=scene.offsetHeight
  const before=input.travel===1&&!input.station
  const y=scrollY, end=about.offsetTop, last=contact.offsetTop
  input.travel=Math.min(1,Math.max(0,y/max))
  input.station=Math.min(2,Math.max(0,y<end?1+(y-end)/max:Math.max(1,2+(y-last)/max)))
  const i=y<max*.5?0:y<end-max*.5?1:y<last-max*.5?2:3
  if(i!==selected){
    links[selected]?.removeAttribute('aria-current')
    links[i].setAttribute('aria-current','location')
    selected=i
  }
  if(i===1&&!reader&&!input.skip)prepareReader()
  if(input.list && before!==(input.travel===1&&!input.station))syncScene()
}
addEventListener('scroll',travel,{passive:true})
addEventListener('resize',travel)
new ResizeObserver(travel).observe(space)
travel()
motion.addEventListener('change',syncScene)
document.addEventListener('visibilitychange',syncScene)
dialog.addEventListener('close',syncScene)
window.addEventListener('pointermove',track,{passive:true})
scene.addEventListener('pointerdown',e=>{
  if (!motion.matches || e.button || !e.isPrimary || e.target.closest('header,a')) return
  pointer = e
  cancelAnimationFrame(frame)
  update()
  scene.setPointerCapture(e.pointerId)
  hold(true)
})
function release(e){
  if (e.isPrimary) e.pointerType==='touch' ? rest() : hold(false)
}
window.addEventListener('pointerup',release)
window.addEventListener('pointercancel',release)
breach.oncontextmenu = e=>e.preventDefault()
breach.onkeydown = e=>{
  if (e.key===' ' || e.key==='Enter'){
    e.preventDefault()
    if (!e.repeat) {rest();input.x=input.y=0;hold(true)}
  }
}
breach.onkeyup = e=>{if(e.key===" " || e.key==="Enter") hold(false)}
document.documentElement.addEventListener('pointerleave',rest)
window.addEventListener('blur',rest)
window.addEventListener('resize',rest)
window.addEventListener('keydown',e=>{if(e.key==='Escape'||e.key==='Tab')rest()})

// Direct project links work even without WebGL and on a fresh page load.
async function routeProject(){
  const index=projects.findIndex(el=>location.hash==='#work/'+el.dataset.slug)
  if(index<0)return
  work.scrollIntoView({behavior:'instant'})
  const open=await prepareReader()
  open(index,false)
}
addEventListener('hashchange',routeProject)
routeProject()
