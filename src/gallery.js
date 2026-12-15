// This module is loaded after the first frame. The four posters share one texture.
window.mountGallery=async (gl,input,texture,ready)=>{
  const {work,space,projects:tiles,dialog}=input
  const images=tiles.map(button=>button.querySelector('img'))
  const mesh=work.querySelector('.mesh')
  const count=tiles.length
  const views=[...work.querySelectorAll('.view button')]
  const view=views[0]
  const deck=work.querySelector('.deck')
  const tracks=deck.querySelector('.tracks')
  const counter=deck.querySelector('#counter')
  // A language change can replace a poster while the first set is decoding.
  const assets=[...images,mesh]
  assets.forEach(img=>img.loading='eager')
  async function decode(img){
    const url=img.src
    try{await img.decode()}catch(error){
      if(url!==img.src)return decode(img)
      throw error
    }
  }
  await Promise.all(assets.map(decode))
  if(gl.isContextLost())return
  // Stack the covers in a power-of-two atlas so WebGL 1 can mipmap it. The side
  // panels are drawn much smaller than the images and sparkle without mipmaps.
  // 2048 is within MAX_TEXTURE_SIZE on every WebGL device in use (4096+ in practice).
  const W=1024,H=2048
  const atlas=document.createElement('canvas')
  atlas.width=W;atlas.height=H
  const ctx=atlas.getContext('2d')
  // The second Blackwall pass uses clamp-to-edge for its non-power-of-two size.
  gl.activeTexture(gl.TEXTURE4)
  texture(gl.createTexture(),mesh.naturalWidth,mesh.naturalHeight)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,mesh)
  const covers=gl.createTexture()
  gl.activeTexture(gl.TEXTURE2)
  texture(covers,W,H)
  function upload(){
    if(gl.isContextLost()||images.some(img=>!img.complete||!img.naturalWidth))return
    images.forEach((img,i)=>ctx.drawImage(img,0,i*H/count,W,H/count))
    gl.activeTexture(gl.TEXTURE2)
    gl.bindTexture(gl.TEXTURE_2D,covers)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
    gl.activeTexture(gl.TEXTURE1)
  }
  upload()
  images.forEach(img=>img.onload=upload)
  let selected=0,grid=!!input.list
  const sections=[...space.querySelectorAll('section')]
  let flight=0,leaving=false
  function approach(){
    work.classList.toggle('approach',input.travel<.91||input.station>.1||!!flight)
    sections.forEach(el=>{
      if(el===work)return
      const d=el.offsetTop-scrollY
      el.classList.toggle('passing',!!flight||d>innerHeight*.46||d< -el.offsetHeight*.5)
    })
  }
  const root=document.documentElement
  function stop(){
    if(!flight)return
    cancelAnimationFrame(flight)
    flight=0
    input.skip=false
    root.classList.remove('route')
    approach()
  }
  // Link navigation follows a single eased path. Native input can interrupt it.
  space.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]')
    if(!a||!space.classList.contains("rooms")||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
    const target=sections.find(s=>'#'+s.id===a.hash)
    if(!target)return
    e.preventDefault()
    if(location.hash!==a.hash)history.pushState(null,'',a.hash)
    leaving=false
    travel(target)
  })
  function travel(target){
    if(scrollY===target.offsetTop&&!flight)return
    cancelAnimationFrame(flight)
    const start=performance.now(),from=scrollY,to=target.offsetTop
    const duration=leaving?790:Math.min(1520,730+270*Math.abs(to-from)/innerHeight)
    input.skip=target!==work
    root.classList.add('route')
    function go(now){
      const t=Math.min(1,Math.max(0,(now-start)/duration))
      scrollTo({top:from+(to-from)*t*t*(3-2*t),behavior:'instant'})
      if(t===1){
        stop()
        target.focus({preventScroll:true})
        if(leaving)history.replaceState(null,'','#'+target.id)
      }else flight=requestAnimationFrame(go)
    }
    flight=requestAnimationFrame(go)
    approach()
  }
  for(const event of ['touchstart','keydown','popstate'])addEventListener(event,stop,{passive:true})
  addEventListener('scroll',approach,{passive:true})
  addEventListener('resize',approach)
  approach()
  const tabs=tiles.map((tile,i)=>{
    const tab=document.createElement('button')
    tab.title=tile.querySelector('.name').textContent
    tab.setAttribute('aria-label',tab.title)
    tab.onclick=()=>change(i)
    tracks.append(tab)
    return tab
  })
  function change(i){
    // The camera has a continuous target. Only the visible labels wrap.
    const delta=i-selected
    input.turn=(input.turn||0)+(Math.abs(delta)>count/2?delta-Math.sign(delta)*count:delta)
    selected=input.index=i
    counter.textContent='0'+(i+1)
    tiles.forEach((tile,j)=>{
      const side=(j-i+count)%count
      tile.dataset.place=['front','right','back','left'][side]
      tabs[j].setAttribute('aria-pressed',i===j)
    })
    if(tiles.includes(document.activeElement))tiles[i].focus({preventScroll:true})
  }
  function mode(){
    const live=input.motion.matches&&!gl.isContextLost(),show=live&&!grid
    if(show)work.querySelector('.projects').classList.remove('rows')
    input.list=!show
    space.classList.toggle('rooms',live)
    work.classList.toggle('gallery',show)
    view.hidden=!live
    deck.hidden=!show
    for(const [i,button] of views.entries()){
      button.setAttribute('aria-pressed',i===(show?0:work.querySelector('.rows')?2:1))
    }
    input.sync()
  }
  input.flat=()=>{grid=true;mode()}
  view.onclick=()=>{grid=false;mode();work.scrollIntoView({behavior:'instant'})}
  input.select=change
  change(input.index||0)
  input.motion.addEventListener('change',mode)
  mode()
  ready()
  // Once the grid collapses into a stage, re-align any deep link.
  const target=location.hash.startsWith('#work/')?work:document.querySelector('section:target')
  target?.scrollIntoView({behavior:'instant'})

  const inView=()=>!input.list&&!dialog.open&&Math.abs(work.offsetTop-scrollY)<3
  let previous=0,switched=false,accum=0,direction=0
  const step=dir=>change((selected+dir+count)%count)
  for(const [i,button] of deck.querySelectorAll('.help button').entries())button.onclick=()=>step(i?1:-1)
  // Ignore decaying inertia, but accept a new impulse before the tail ends.
  let lastDelta=0,changedAt=0,horizontal
  space.addEventListener('wheel',e=>{
    if(e.ctrlKey||input.list)return
    const now=performance.now()
    const sideways=Math.abs(e.deltaX)>Math.abs(e.deltaY)
    const rotate=sideways||e.shiftKey
    const delta=(sideways?e.deltaX:e.deltaY)*(e.deltaMode?36:1)
    if(!delta)return
    const dir=Math.sign(delta)
    // Keep the rest of a swipe on its original axis through the camera move.
    const tail=now-previous<150
    if(leaving&&(tail||flight)&&dir===direction){
      previous=now
      e.preventDefault()
      return
    }
    leaving=false
    if(flight){stop();return}
    const i=sections.findIndex(s=>Math.abs(s.offsetTop-scrollY)<3)
    const next=sections[i+dir]
    if(i<0||(rotate?i!==1:!next||dir>0&&sections[i].offsetHeight>innerHeight+2))return
    const fresh=horizontal!==rotate||!tail||dir!==direction||
      (now-changedAt>370 && Math.abs(delta)>=Math.max(16,lastDelta))||
      (now-changedAt>235 && Math.abs(delta)>Math.max(10,lastDelta*1.8))
    horizontal=rotate
    lastDelta=Math.abs(delta)
    previous=now
    if(fresh){accum=0;switched=false}
    direction=dir
    e.preventDefault()
    if(switched)return
    accum+=Math.abs(delta)
    if(accum>=24){
      if(rotate)step(dir)
      else{
        leaving=true
        travel(next)
      }
      changedAt=now
      switched=true
      accum=0
    }
  },{passive:false})
  window.addEventListener('keydown',e=>{
    if(!inView()||e.metaKey||e.altKey||e.ctrlKey)return
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault()
      if(e.repeat)return
      step(e.key==='ArrowLeft'?-1:1)
      tiles[selected].focus({preventScroll:true})
    }
  })
  // Touch swipes and mouse drags share one path. A mouse drag swallows the click
  // that ends it, so letting go over a cover does not open it. Taps and keyboard
  // clicks (detail 0) always pass.
  let start,dragged
  const cancel=()=>{start=null;input.drag=0}
  const begin=p=>{cancel();dragged=false;if(inView())start=p}
  const move=p=>{
    if(!start)return
    const dx=start.clientX-p.clientX
    if(Math.abs(dx)>6&&p.buttons)dragged=true
    input.drag=Math.max(-1,Math.min(1,dx/(innerWidth*.68)))
  }
  const end=p=>{
    const dx=start&&inView()&&start.clientX-p.clientX
    if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(start.clientY-p.clientY))step(Math.sign(dx))
    cancel()
  }
  work.addEventListener('touchstart',e=>e.touches.length>1?cancel():begin(e.touches[0]),{passive:true})
  work.addEventListener('touchmove',e=>move(e.touches[0]),{passive:true})
  work.addEventListener('touchcancel',cancel)
  work.addEventListener('touchend',e=>end(e.changedTouches[0]),{passive:true})
  work.addEventListener('mousedown',e=>e.button||begin(e))
  addEventListener('mousemove',e=>e.buttons&1?move(e):start&&cancel())
  addEventListener('mouseup',e=>start&&end(e))
  work.addEventListener('click',e=>{if(dragged&&e.detail){dragged=false;e.preventDefault();e.stopPropagation()}},true)
  gl.canvas.addEventListener('webglcontextlost',()=>{
    grid=true;mode()
  })
}
