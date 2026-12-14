// All positions are in metres. +Z points through the doors, Y is up.
window.createWall = (canvas,input)=>{
  const gl=canvas.getContext('webgl',{alpha:false,depth:true,antialias:false,powerPreference:'low-power'})
  if(!gl) return
  const vertex=`
    attribute vec3 pos, normal;
    attribute vec2 info;
    uniform vec4 eye, lens, move, wave;
    uniform vec3 pointer;
    uniform vec4 room;
    uniform vec4 zone;
    uniform float dive;
    varying vec3 p, n;
    varying vec2 tag;
    varying float depth, glow;
    void main(){
      p=pos; n=normal; tag=info;
      float k=info.x, seed=info.y, t=move.x, rush=move.y;
      glow=1.;
      if(k==5.||k>=8.){
        if(zone.x<=.01){gl_Position=vec4(2.,2.,2.,1.);return;}
        if(k>=8.){
          float lane=abs(seed);
          float path=mod((t+lane*13.)*(5.1+lane*.76),104.)-52.;
          n=vec3(pos.xy,normal.y);
          if(k==8.)p.x+=step(.3,p.y)*(.04-p.x*.42);
          p.x=(p.x+path)*sign(seed);
          // Keep the traffic above the contact link, including on portrait displays.
          p.y+=1.+(16.+lane*3.)*(.72+mod(lane*.19,.31))/mix(1.5,lens.z,zone.y)+.4*sin(path*.13+seed);
          p.z+=84.+lane*3.+path*.075;
        }
        p.y*=smoothstep(.01,.59,zone.x);
      }
      if(k<3.&&k>=0.&&p.z>61.)p.x*=1.+2.*zone.x-1.45*zone.y;
      if(k==3.) p.x+=sign(p.x)*smoothstep(.56+seed*.17,.955,move.w)*5.5;
      if(k==1.) p.y+=sin(seed*42.+t*.57)*.19;
      if(k==6.){
        p.y=mod(p.y+t*(.07+seed*.32),11.)-.2;
        p.x+=sin(t*.42+seed*187.)*.25;
      }
      if(k==7. && (room.w<=0.||zone.x>.32)){gl_Position=vec4(2.,2.,2.,1.);return;}
      if(k==7.){
        // Rotate each panel around its vertical axis as it recedes to either side.
        float delta=mod(seed-room.x+1.5,3.)-1.5;
        float a=abs(delta), turn=delta*.68;
        float spread=room.y<=1.?1.98:min(1.36+.085*min(room.y,2.),2.23*room.z+.06);
        spread+=smoothstep(1.,1.48,a);
        float v=2.85/lens.z;
        float w=room.z*v*room.y;
        float dz=1.+.45*a;
        p.x=delta*spread*v*room.y+pos.x*w*cos(turn);
        p.y=.59+(.39*dz)*v+pos.y*w*.5+.026*(1.-dive)*sin(t*1.4+seed*2.);
        p.y+=8.*smoothstep(0.,.32,zone.x);
        p.z=43.+wave.w+2.85*dz-pos.x*w*sin(turn);
        n=vec3(pos.xy,a);
      }
      vec3 v=p*vec3(1.,move.z,1.)-eye.xyz;
      float cy=cos(eye.w),sy=sin(eye.w),cx=cos(lens.x),sx=sin(lens.x);
      vec3 q=vec3(v.x*cy-v.z*sy,v.y,v.x*sy+v.z*cy);
      v=vec3(q.x,q.y*cx-q.z*sx,q.y*sx+q.z*cx);
      depth=v.z;
      vec2 clip=v.xy*lens.yz;
      clip.y+=lens.w*depth;
      if(k==6.){
        vec2 metric=vec2(lens.z/lens.y,1.);
        vec2 delta=(clip/max(.1,depth)-pointer.xy)*metric;
        float d=length(delta);
        float push=pointer.z*exp(-20.*d*d);
        vec2 radial=(clip/max(.1,depth)-wave.xy)*metric;
        float band=length(radial)-wave.z*2.3;
        float shock=exp(-90.*band*band)*max(0.,1.-wave.z);
        clip+=.24*depth/metric*(push*delta/(d+.04)+shock*radial/(length(radial)+.02));
        glow=(.45+.2*sin(t*1.6+seed*60.)+push+shock+rush*.75)*smoothstep(.2,2.,depth);
        vec2 ray=normalize(v.xy+vec2(.001));
        vec2 streak=ray*n.y*(.5+seed*1.9)+vec2(-ray.y,ray.x)*n.x*.014;
        clip+=mix(n.xy*vec2(.012,.018+.06*step(.88,seed)),streak,rush)*lens.yz;
        n=normal;
      }
      gl_Position=vec4(clip,1.0008*depth-.16,depth);
    }`
  const fragment=`
    precision highp float;
    varying vec3 p,n;
    varying vec2 tag;
    varying float depth,glow;
    uniform vec4 move;
    uniform vec2 size;
    uniform sampler2D noiseTex, mirror, covers, material;
    uniform vec4 room;
    uniform vec4 zone;
    float grain(vec2 uv){return texture2D(noiseTex,uv/256.).r;}
    void main(){
      // Interpolated ids are not exact on every GPU (6.9999 != 7.), so round before comparing.
      float k=floor(tag.x+.5), seed=tag.y, t=move.x, rush=move.y;
      vec3 light=mix(vec3(.085,.87-.39*zone.y,1.),vec3(1.,.049,.087),zone.w);
      if(k>=8.){
        if(k==8.){
          gl_FragColor=vec4(vec3(.045,.024,.057)+max(0.,n.z)*vec3(.22,.14,.14),1.);
        }else{
          float lamp=texture2D(material,vec2(.5+(n.x+4.5)/12.8,.0625-n.y/12.8)).b;
          gl_FragColor=vec4(mix(vec3(1.,.06,.13),vec3(.46,.87,1.),step(.12,n.x))*lamp*2.4,1.);
        }
        return;
      }
      if(k==4.){
        float mask=texture2D(material,n.xy*vec2(.5,1.)).b;
        if(mask<.29)discard;
        gl_FragColor=vec4(.01+light*max(0.,mask-.53),1.);return;
      }
      if(k==7.){
        vec2 uv=vec2(.5+.499*n.x,(seed+.5-.49*n.y)/3.);
        vec2 edge=1.-abs(n.xy);
        vec3 rgb=texture2D(covers,uv).rgb;
        float border=min(edge.x,edge.y*.5);
        float corner=1.-step(.07,edge.x+edge.y*.5);
        rgb*=1.-.4*smoothstep(.05,1.,n.z);
        rgb+=light*(1.-smoothstep(.0,.008,border))*(.45+corner);
        rgb+=light*.16*exp(-border*45.);
        gl_FragColor=vec4(rgb,1.);return;
      }
      if(k==6.){
        float v=max(0.,1.-abs(n.x))*(1.-n.y*n.y)*glow;
        gl_FragColor=vec4((light+rush)*v,1.);return;
      }
      float dist=max(.1,depth);
      float h=max(0.,p.y);
      float mist=exp(-h*5.2/dist);
      vec3 col;
      if(k==-2.){
        vec2 uv=p.xz;
        float chips=(grain(uv*vec2(18.,92.))-.5)*exp(-dist*.035);
        float ripple=grain(uv*vec2(3.,33.))-.5;
        vec2 tile=fract(uv*vec2(.65,1.1));
        float seam=min(min(tile.x,1.-tile.x),min(tile.y,1.-tile.y));
        float wet=grain(uv*2.)*.36+grain(uv*.35)*.62;
        vec2 offset=vec2(chips*.009,ripple*.055+chips*.026)*wet;
        vec3 reflected=texture2D(mirror,gl_FragCoord.xy/size+offset).rgb;
        float amount=(.29+.79*wet+.45*chips)*smoothstep(.001,.019,seam);
        col=reflected*amount;
        col+=light*(.05+.32*wet)*exp(-abs(p.x)*.88)*(.6+chips);
        col+=light*(.42+.85*rush)*exp(-abs(abs(p.x)-2.05)*48.);
        col+=light*(.06+chips*.08)*exp(-seam*50.);
        col+=light*.12*smoothstep(6.,43.,dist);
      }else if(k==-1.||k==5.){
        float cloud=grain(p.xy*.067+vec2(t*.06,0.));
        float sun=exp(-abs(p.x/dist-zone.z*(1.-zone.y)*room.y/1.5)*2.1-h*3.2/dist);
        vec3 haze=mix(light*.79,vec3(.04,.24,.63),zone.y);
        col=vec3(.008,.018,.026)+light*mist*(.4+cloud*.2);
        float vapor=grain(p.xy*vec2(.09,.28)-vec2(t*.074,0.));
        vec3 sky=haze*sun*(1.46+cloud+vapor*.65)+light*sqrt(mist)*(.33+cloud*.5);
        sky+=vec3(.065,.088,.19)*vapor*cloud;
        if(k==5.){
          vec2 lit=texture2D(material,n.xy).rg;
          // The noise texture assigns independent phases and rates to window bays.
          vec2 cell=floor(n.xy*vec2(128.,64.))+floor(seed*137.)+.5;
          vec2 pulse=texture2D(noiseTex,cell/256.).rg;
          float on=smoothstep(-.13,.13,sin(t*(.19+.45*pulse.y)+pulse.x*36.)+.52);
          lit.r*=.08+.92*on;
          vec3 neon=mix(light,vec3(1.,.045,.19),step(.78,seed));
          vec3 lamps=.45+light*.55;
          float fog=smoothstep(11.,54.,dist-14.*(1.-zone.y));
          sky*=.055+.78*fog*fog;
          sky+=haze*.1*cloud+light*.13*mist;
          sky+=haze*.50*exp(-h*.68);
          sky+=(lamps*lit.r*1.88+neon*lit.g*2.4+light*.035)*n.z*(1.-fog*.62);
        }
        col=mix(col,sky,zone.x);
      }else{
        vec2 uv=vec2(abs(n.x)>.5?p.z:p.x,abs(n.y)>.5?p.z:p.y);
        float row=floor(uv.y*8.);
        float bars=grain(vec2(floor(uv.x*22.)+.5,floor(seed*102.)+.5));
        float pixels=grain(vec2(floor(uv.x*22.),row));
        float fleck=mix(.5,grain(uv*vec2(11.,68.)),.6*exp(-dist*.05));
        float line=pow(bars,10.)*1.7;
        float flash=exp(-abs(fract(h*.13+seed*4.+t*.16)-.5)*18.);
        line*=.7+flash*1.6;
        float shine=.066+.16*seed+.21*abs(n.x);
        float signal=(line+.13*pixels)*(.28+.72*fleck);
        float fog=1.-exp(-dist*.027);
        float fade=exp(-h*.13);
        float intensity=shine*(.33+signal)+signal*seed*.52;
        intensity*=.55+fade+.28*rush;
        if(k==1.) intensity*=.075;
        if(k==2.) intensity=(1.18+.87*seed)*(.72+.28*sin(t*1.7+seed*70.+h*1.2));
        if(k==3.){
          float slit=abs(p.x)-.035;
          float grid=grain(vec2(floor(p.x*6.),row+t*.26));
          intensity=(line*.5+.18*grid)*(.28+.82*fade);
          intensity+=exp(-abs(slit)*1.45)*(.52+rush*1.5)+1.32*exp(-abs(slit)*18.);
          intensity+=rush*(.11+grid*.32);
          intensity+=smoothstep(.3,.6,rush)*exp(-abs(uv.x+sign(p.x)*(-.024-5.5*smoothstep(.56+seed*.17,.955,move.w)))*8.)*2.;
        }
        col=light*intensity*(1.-.28*seed);
        col+=light*(.03+mist*.42)*fog;
        col+=light*(.22+.58*fleck)*exp(-h*1.14);
        col+=light*seed*.18*fade;
        col+=light*exp(-abs(p.x)*.19)*mist*mist*fog*.62;
        float dots=grain(uv*104.);
        col*=mix(mix(.68,.3+smoothstep(.64,.89,dots)*1.6,.45*exp(-dist*.06)),1.28,zone.w);
        col+=light*(.16+.5*dots)*exp(-abs(fract(h*.53)-.5)*83.)*seed;
      }
      col*=1.-.48*room.w-.34*zone.x;
      
      col+=vec3(.02,.036,.04)*(grain(gl_FragCoord.xy)-.5);
      gl_FragColor=vec4(col,1.);
    }`
  const program=gl.createProgram()
  function shader(type,src){
    const s=gl.createShader(type)
    gl.shaderSource(s,src)
    gl.compileShader(s)
    gl.attachShader(program,s)
    gl.deleteShader(s)
  }
  shader(gl.VERTEX_SHADER,vertex)
  shader(gl.FRAGMENT_SHADER,fragment)
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) return
  gl.useProgram(program)
  const loc=name=>gl.getUniformLocation(program,name)
  const eye=loc('eye'),lens=loc('lens'),move=loc('move'),size=loc('size')
  const zone=loc('zone'),room=loc('room'),dive=loc('dive')
  const mouse=loc('pointer'),wave=loc('wave')
  let state=2081
  const rand=()=> (state=Math.imul(1664525,state)+1013904223>>>0)/4294967296
  const data=[]
  function face(a,b,c,d,n,k,s){
    for(const v of [a,b,c,a,c,d]) data.push(...v,...n,k,s)
  }
  function box(x,y,z,w,h,d,k=0,s=rand()){
    const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2,H=y+h
    face([a,y,l],[b,y,l],[b,H,l],[a,H,l],[0,0,-1],k,s)
    for(const i of [a,b]) face([i,y,l],[i,y,r],[i,H,r],[i,H,l],[i===a?-1:1,0,0],k,s)
    face([a,H,l],[b,H,l],[b,H,r],[a,H,r],[0,1,0],k,s)
    if(y>0)face([a,y,l],[b,y,l],[b,y,r],[a,y,r],[0,-1,0],k,s)
  }
  // The silhouette stays at the entrance, behind the camera after crossing.
  const material=new Image()
  const quad=[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]
  for(let i=-5;i<5;i++){
    for(const [j,y] of quad){
      const u=(i+j)/10
      data.push(1.13*u,2.24*y,10+.56*u*u,u+.5,1-y,0,4,0)
    }
  }
  for(const s of [-1,1]){
    // Staggered city blocks, disconnected fragments and luminous conduits.
    for(let i=0;i<105;i++){
      const z=2+i*.57
      const x=4.7+rand()*2.8+(z>39?3.8:0)
      const high=(3+rand()*14)*Math.min(1,13/z+.12)
      box(s*x,0,z,.52+rand()*1.8,high,.4+rand()*1.2)
      if(i%2===0)box(s*(x+3),0,z,3,high*1.45,2.4)
      box(s*(x-1.15),0,z,.16+rand()*.56,.25+rand()*2.6,.22+rand()*.86)
      box(s*(x-1.37),rand()*2,z,.01+rand()*.022,rand()*high*1.4,.018,2)
      for(let j=0;j<3;j++){
        const w=.035+rand()**4*.54
        box(s*(2.8+rand()*2.4+(z>39?4:0)),rand()*9,z,w,w*(.2+rand()),w*.6,1)
      }
    }
    // Distant light shafts frame the gallery on narrow screens.
    for(let i=0;i<28;i++){
      const d=i*.65
      box(s*(5+d*.24),0,62+d,.45,5+(i*17%11),.5,0,i/28)
      if(i%4===0)box(s*(4.7+d*.24),0,62+d,.025,7,.03,2,.5)
    }
    // Each gate segment slides on its own track.
    for(let i=0;i<32;i++){
      const z=34+rand()*.5
      box(s*4.024,i*.56,z,8,.558,.62,3)
    }
  }
  // Pack UVs and relative side brightness in each facade's normal attribute.
  function tower(x,y,z,w,h,s=rand()){
    const a=x-w*.5,b=x+w*.5
    for(const [X,Z,brightness] of [[w,0,1],[0,w,.48]]){
      for(const [u,v] of quad){
        data.push((X?a:x>0?a:b)+u*X,y+h*(1-v),z+Z*u,
          (Math.floor(s*4)+.01+.98*u)*.25,v*Math.min(1,.25*h/w),brightness,5,s)
      }
    }
  }
  function spire(x,z,w,h){
    tower(x,0,z,w,h)
    tower(x+w*.13,h,z+.17,w*.57,w*.48)
    tower(x,h+w*.48,z+.27,.07,w*.82,.04)
    tower(x-w*.3,h,z+.2,.12,w*.74,.1)
    tower(x-w*.53,0,z-.2,w*.32,h*.71)
    // Set the elevator cores and recessed mechanical floors off the glass.
    tower(x+w*.46,0,z-.13,w*.13,h*.87,.36)
    for(const v of [.31,.72,.97])tower(x,h*v,z-.09,w*1.045,.095,.92)
  }
  spire(11.7,79,3.65,12.6)
  spire(-10,80,3.4,10.9)
  spire(7.7,82,2.1,7.8)
  for(let i=0;i<95;i++){
    const z=80+rand()*26
    const x=(rand()-.5)*72,w=.9+rand()*2.25,h=1+rand()**2*(z-72)*.41
    tower(x,0,z,w,h)
    if(i%2)tower(x,h,z+.1,w*.65,w*.41)
  }
  spire(-6,94,2.7,8.7)
  spire(5,98,2.6,9.1)
  spire(1,102,2.3,6.3)
  for(let i=-14;i<=14;i++){
    tower(1.6*i,0,90+rand()*15,1.3,.7+rand()**2*6)
  }
  // Shared flight paths. The hulls use depth testing, with the lights in the particle pass.
  const lanes=[1,-2,3,-4,-5,6]
  for(const i of lanes){
    box(0,0,0,1.46,.22,.55,8,i)
    box(-.12,.21,0,.74,.14,.4,8,i)
  }
  face([-170,0,110],[170,0,110],[170,250,110],[-170,250,110],[0,0,-1],-1,0)
  // Pack the three textured quads in the scene buffer so they also reflect.
  for(let i=0;i<3;i++)face([-1,-1,0],[1,-1,0],[1,1,0],[-1,1,0],[0,0,0],7,i)
  const solid=data.length/8
  face([-45,0,-1],[45,0,-1],[45,0,111],[-45,0,111],[0,1,0],-2,0)
  const lights=data.length/8
  for(const i of lanes)face([-4.5,-.8,-.31],[1.9,-.8,-.31],[1.9,.8,-.31],[-4.5,.8,-.31],[0,0,0],9,i)
  const count=2200
  for(let i=0;i<count;i++){
    const pos=[rand()*13-6.5,rand()*11,rand()*84],s=rand()
    for(const f of [-1,1]) for(const [u,v] of [[-1,-1],[-1,1],[1,-1]])data.push(...pos,u*f,v*f,0,6,s)
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW)
  data.length=0
  for(const [name,length,offset] of [['pos',3,0],['normal',3,12],['info',2,24]]){
    const i=gl.getAttribLocation(program,name)
    gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(i,length,gl.FLOAT,false,32,offset)
  }
  const reflection=gl.createTexture(),noise=gl.createTexture()
  const target=gl.createFramebuffer(),depth=gl.createRenderbuffer()
  function texture(tex,w,h,pixels=null){
    gl.bindTexture(gl.TEXTURE_2D,tex)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
    if(!pixels)for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE)
  }
  texture(noise,256,256,Uint8Array.from({length:256*256*4},()=>rand()*256))
  gl.uniform1i(loc('mirror'),1)
  gl.activeTexture(gl.TEXTURE3)
  texture(gl.createTexture(),1,1)
  gl.uniform1i(loc('material'),3)
  material.onload=()=>{
    if(gl.isContextLost())return
    gl.activeTexture(gl.TEXTURE3)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,material)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
    gl.activeTexture(gl.TEXTURE1)
  }
  material.src='material.webp'
  gl.activeTexture(gl.TEXTURE1)
  gl.enable(gl.DEPTH_TEST)
  gl.blendFunc(gl.ONE,gl.ONE)
  let width,height,mw,mh,n,aspect,fov,last=0,id=0,time=0,power=0,x=0,y=0,active=0
  let path=input.station, quality=1, slow=0, ready=false, slide=0, velocity=0, displayed=false
  function loadGallery(){
    const script=document.createElement('script')
    script.src='gallery.js'
    script.onerror=()=>{input.list=true;input.sync()}
    script.onload=()=>window.mountGallery(gl,input,texture,()=>{gl.uniform1i(loc('covers'),2);displayed=true}).catch(script.onerror)
    document.head.append(script)
  }
  const random=Math.random
  const bolt=document.querySelector('#bolt')
  const trail=[]
  function arc(now){
    // Very short-lived electrical afterimage. No geometry updates while at rest.
    if (!input.active) trail.length=0
    while(trail.length && now-trail[0].t>235) trail.shift()
    const end=trail[trail.length-1]
    const u=(1+input.x)*width/2,v=(1+input.y)*height/2
    if(input.active && (!end || Math.hypot(u-end.u,v-end.v)>3)) trail.push({u,v,t:now})
    if(trail.length<2){
      if(bolt.hasAttribute('d')) bolt.removeAttribute('d')
      return
    }
    let path='M'+trail[0].u+' '+trail[0].v
    for(let i=1;i<trail.length;i++){
      const a=trail[i-1],b=trail[i],du=b.u-a.u,dv=b.v-a.v
      const steps=Math.min(36,Math.ceil(Math.hypot(du,dv)/8))
      for(let j=1;j<steps;j++){
        path+='L'+Math.round(a.u+du*j/steps+random()*7-3.5)+' '+Math.round(a.v+dv*j/steps+random()*12-6)
      }
      path+='L'+b.u+' '+b.v
    }
    bolt.setAttribute('d',path)
  }
  function resize(){
    width=canvas.clientWidth; height=canvas.clientHeight
    if(!width||!height)return
    const mobile=width<740
    const ratio=Math.min(devicePixelRatio,mobile?1.25:1.4,Math.sqrt(2400000/(width*height)))*quality
    canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio)
    aspect=width/height
    fov=Math.min(1.5,Math.max(.97,aspect*1.57))
    n=mobile?1350:count
    mw=Math.ceil(canvas.width*.45);mh=Math.ceil(canvas.height*.45)
    texture(reflection,mw,mh)
    gl.bindFramebuffer(gl.FRAMEBUFFER,target)
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,reflection,0)
    gl.bindRenderbuffer(gl.RENDERBUFFER,depth)
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,mw,mh)
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth)
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    gl.uniform2f(size,canvas.width,canvas.height)
  }
  function tick(now){
    id=requestAnimationFrame(tick)
    const dt=Math.min((now-last)*.001,.1)
    const index=(input.turn||0)+(input.drag||0)
    const transition=Math.abs(path-input.station)>.0001||input.flying||Math.abs(slide-index)>.0005||Math.abs(velocity)>.01
    const moving=transition||input.held || Math.abs(power-input.travel)>.002 || (input.active && Math.abs(input.x-x)+Math.abs(input.y-y)>.02)
    if(!transition && dt<(moving ? .015 : .031))return
    if(dt<=0)return
    if(dt>(moving ? .03 : .047)) slow++
    else slow=Math.max(0,slow-1)
    if(slow>10 && quality>.68){quality*=.82;slow=0;resize()}
    last=now
    arc(now)
    time+=dt
    const pos=input.travel||0
    if(input.held)power=Math.max(pos,Math.min(1,(now-input.hit)/input.duration))
    else power=Math.max(pos,power-dt*1.65)
    // Exact critically damped spring, retaining velocity across new gestures.
    const rate=input.drag?31:input.flying?16:10
    const gap=slide-index, decay=Math.exp(-rate*dt), delta=(velocity+rate*gap)*dt
    slide=index+(gap+delta)*decay
    velocity=(velocity-rate*delta)*decay
    if(!transition||input.snap){slide=index;velocity=0;input.snap=false}
    const phase=(slide%3+3)%3
    const offset=1.35*(1-Math.cos(phase*2.0943951))
    const a=1-Math.exp(-dt*8)
    active+=(Number(input.active)-active)*a
    x+=((input.active?input.x:0)-x)*a
    y+=((input.active?input.y:0)-y)*a
    const blend=Math.max(0,Math.min(1,(power-.80)*5))
    const settle=blend*blend*(3-2*blend)
    const speed=power*power*(1.-settle)+settle
    path+=(input.station-path)*(1-Math.exp(-dt*14))
    if(Math.abs(path-input.station)<.0001||power<.99)path=input.station
    const first=Math.min(path,1),second=Math.max(0,path-1)
    const narrow=aspect<1||width<=740
    gl.uniform4f(zone,first,second,narrow?0:.38,+input.red)
    const show=displayed && !input.list ? settle*(1-first):0
    const horizontal=aspect<=1?.76:Math.min(.52,.9/aspect)
    // Push in slightly, leaving the whole image in frame until the handoff.
    const zoom=input.zoom||0
    const z=43*speed+offset*settle+zoom*.627+(11-offset)*first+14*second
    gl.uniform1f(dive,zoom)
    gl.uniform4f(room,phase,aspect,horizontal,show)
    const orbit=Math.max(0,1-power*2.4)
    const arcX=Math.sin(path*Math.PI)*.95
    const px=(1-zoom)*x*(2.32*orbit+.28*settle+.47*first)*Math.min(1,aspect)+arcX
    const py=1.33-.74*settle-(1-zoom)*y*(.86*orbit+.09*settle)+1.6*Math.exp(-(((z-10)/5)**2))
    const yaw=-Math.atan(px/(12.5-8.9*settle+first*3.3))
    const pitch=(1.33-.74*settle-py)*(.063+.21*settle)
    gl.uniform4f(eye,px,py+zoom*.39*2.85/fov-.01*first+.4*second,z,yaw)
    gl.uniform4f(lens,pitch,fov/aspect,fov,-.395+.34*speed-.175*settle+.23*zoom+(narrow?.49:-.09)*(first-second)-.12*second)
    gl.uniform3f(mouse,x,-y,active)
    gl.uniform4f(wave,input.origin?.[0]||0,-input.origin?.[1]||0,input.hit?(now-input.hit)*.001:3,offset)
    for(let reflectionPass=1;reflectionPass>=0;reflectionPass--){
      gl.bindFramebuffer(gl.FRAMEBUFFER,reflectionPass?target:null)
      gl.bindTexture(gl.TEXTURE_2D,reflectionPass?noise:reflection)
      gl.viewport(0,0,reflectionPass?mw:canvas.width,reflectionPass?mh:canvas.height)
      gl.uniform4f(move,time,power*(1-settle),reflectionPass?-1:1,power)
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLES,0,solid+(reflectionPass?0:6))
      if(!reflectionPass&&zoom<.94){
        gl.enable(gl.BLEND)
        gl.depthMask(false)
        gl.drawArrays(gl.TRIANGLES,lights,(n+lanes.length)*6)
        gl.depthMask(true)
        gl.disable(gl.BLEND)
      }
    }
    if(!ready){
      ready=true;canvas.classList.add('live')
      if(!input.loading){
        input.loading=true
        if('requestIdleCallback' in window&&!input.travel)requestIdleCallback(loadGallery,{timeout:400})
        else loadGallery()
      }}
  }
  function sync(){
    cancelAnimationFrame(id)
    if(input.running && !gl.isContextLost()){
      last=performance.now()-(input.flying?8:34)
      id=requestAnimationFrame(tick)
    }else{
      trail.length=0
      bolt.removeAttribute('d')
      if(!input.dialog.open){
        power=input.travel||0
        path=input.station
        slide=input.turn||0;velocity=0
        ready=false
        canvas.classList.remove('live')
      }
    }
  }
  resize()
  new ResizeObserver(resize).observe(canvas)
  canvas.addEventListener('webglcontextlost',()=>{
    cancelAnimationFrame(id)
    bolt.removeAttribute('d')
    canvas.hidden=true
  })
  return sync
}
