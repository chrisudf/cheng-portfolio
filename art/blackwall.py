"""Bake two aligned passes of the site's actual entrance for the Blackwall slider.
Run with Chrome and cwebp or Pillow, only when the scene changes. Nothing is fetched.
"""
import base64, os, pathlib, shutil, subprocess, tempfile

root=pathlib.Path(__file__).resolve().parent.parent
chrome=os.environ.get('CHROME') or next((c for c in (
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    r'C:\Program Files\Google\Chrome\Application\chrome.exe',
    'chromium','google-chrome') if shutil.which(c)),None)
if not chrome: raise SystemExit('Set CHROME to the Chrome executable.')
material=base64.b64encode((root/'dist/material.webp').read_bytes()).decode()
src=(root/'src/wall.js').read_text()
def patch(needle,value):
    global src
    if needle not in src: raise RuntimeError('Update scene export for '+needle)
    src=src.replace(needle,value,1)

# A deterministic frame, a closer camera, and no gallery or animation loop.
patch('antialias:false','antialias:true,preserveDrawingBuffer:true')
patch("material.src='material.webp'", "material.src='data:image/webp;base64,"+material+"'")
patch('id=requestAnimationFrame(tick)','id=0')
patch('const z=43*speed','const z=3.9+43*speed')
patch('-.395+.34*speed','-.155+.34*speed')
patch('new ResizeObserver(resize).observe(canvas)','')
patch('return sync','material.decode().then(()=>tick(60))')
# UV coordinates on the six vertices of each rectangular face. Draw the edges
# in screen pixels in the mesh pass, preserving occlusion and ground reflections.
patch('const vertex=',"""gl.getExtension('OES_standard_derivatives')
  const vertex=""")
patch('attribute vec3 pos','attribute vec2 cornerUV; varying vec2 panel; attribute vec3 pos')
patch('p=pos;','panel=cornerUV; p=pos;')
patch('precision highp float;',"""#extension GL_OES_standard_derivatives : enable
    precision highp float;
    varying vec2 panel;""")
patch('float dist=max(.1,depth);',"""if(inputMesh && k>=0. && k<=3.){
      vec2 grid=min(panel,1.-panel)/max(fwidth(panel),vec2(.0001));
      float edge=1.-smoothstep(.2,1.,min(grid.x,grid.y));
      vec3 color=mix(vec3(.009,.011,.042),vec3(.42,.58,1.),edge*(.17+.88*exp(-.041*depth)));
      gl_FragColor=vec4(color,1.);return;
    }
    float dist=max(.1,depth);""")
patch('data.length=0',"""if(wire){
      const attr=gl.getAttribLocation(program,'cornerUV')
      const corners=new Float32Array(data.length/4)
      for(let i=0;i<data.length/8;i++)corners.set(quad[i%6],i*2)
      const mesh=gl.createBuffer(),scene=gl.getParameter(gl.ARRAY_BUFFER_BINDING)
      gl.bindBuffer(gl.ARRAY_BUFFER,mesh)
      gl.bufferData(gl.ARRAY_BUFFER,corners,gl.STATIC_DRAW)
      gl.enableVertexAttribArray(attr)
      gl.vertexAttribPointer(attr,2,gl.FLOAT,false,8,0)
      gl.bindBuffer(gl.ARRAY_BUFFER,scene)
    }
    data.length=0""")
patch('if(!gl) return','if(!gl) return\n  const wire=input.wire')
patch('if(inputMesh &&', 'if(${wire?"true":"false"} &&')
with tempfile.TemporaryDirectory() as tmp:
    tmp=pathlib.Path(tmp)
    for name,wire in [('blackwall',False),('mesh',True)]:
        page=tmp/(name+'.html')
        png=page.with_suffix('.png')
        page.write_text('<!doctype html><style>body{margin:0}canvas{width:1024px;height:508px}</style><canvas></canvas><i id="bolt"></i><a class="brand" hidden><img alt=""></a><i class="identity"></i><i class="email"></i><script>'+src+
          'window.createWall(document.querySelector("canvas"),{station:0,travel:0,loading:true,active:false,x:0,y:0,red:'+str(not wire).lower()+',wire:'+str(wire).lower()+',projects:Array(4)})</script>')
        subprocess.run([chrome,'--headless=new','--hide-scrollbars','--disable-background-networking','--force-device-scale-factor=1',
            '--user-data-dir='+str(tmp/'profile'),'--window-size=1024,508','--virtual-time-budget=2000',f'--screenshot={png}',page.as_uri()],
            check=True,capture_output=True,timeout=60)
        dest=root/'dist'/(name+'.webp')
        if shutil.which('cwebp'):
            subprocess.run(['cwebp','-quiet','-q','75','-m','6','-crop','0','0','1024','508',str(png),'-o',str(dest)], check=True)
        else:
            from PIL import Image
            Image.open(png).convert('RGB').crop((0,0,1024,508)).save(dest,quality=75,method=6)
        if dest.stat().st_size<3000: raise RuntimeError('Scene did not render')
        print(dest.name,dest.stat().st_size)
