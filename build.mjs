// Build-time tool only. Runtime files in dist/ have no package dependencies.
// esbuild comes from package.json (`npm ci`); ESBUILD can point at a standalone binary instead.
import {execFileSync} from 'node:child_process'
import {readFileSync, writeFileSync} from 'node:fs'
const esbuild=process.env.ESBUILD ? null : await import('esbuild')
function minify(input,css,esm){
  if(esbuild)return esbuild.transformSync(input,{minify:true,target:'es2022',...(css?{loader:'css'}:{format:esm?'esm':'iife',charset:'utf8'})}).code
  return execFileSync(process.env.ESBUILD,['--minify','--target=es2022',...(css?['--loader=css']:[esm?'--format=esm':'--format=iife','--charset=utf8'])],{input})
}
// Inline WebGL 1 constants in the two render modules only (WebGLRenderingContextBase).
const enums={
  TEXTURE_2D:3553,TEXTURE_MIN_FILTER:10241,TEXTURE_WRAP_S:10242,TEXTURE_WRAP_T:10243,
  LINEAR:9729,LINEAR_MIPMAP_LINEAR:9987,CLAMP_TO_EDGE:33071,RGBA:6408,UNSIGNED_BYTE:5121,
  MAX_TEXTURE_SIZE:3379,TEXTURE1:33985,TEXTURE2:33986,TEXTURE3:33987,
  FRAMEBUFFER:36160,RENDERBUFFER:36161,DEPTH_COMPONENT16:33189,
  DEPTH_ATTACHMENT:36096,COLOR_ATTACHMENT0:36064,VERTEX_SHADER:35633,FRAGMENT_SHADER:35632,
  LINK_STATUS:35714,TRIANGLES:4,DEPTH_BUFFER_BIT:256,COLOR_BUFFER_BIT:16384,DEPTH_TEST:2929,
  FLOAT:5126,ARRAY_BUFFER:34962,STATIC_DRAW:35044,BLEND:3042,ONE:1
}
const html=readFileSync('src/index.html','utf8')
writeFileSync('dist/index.html',html.replace(/>\s+</g,'><'))
for(const name of ['main.js','wall.js','style.css','gallery.js','detail.js','detail.css']){
  const css=name.endsWith('.css')
  let input=readFileSync('src/'+name,'utf8')
  if(name==='style.css')input+='\n'+readFileSync('src/gallery.css','utf8')
  if(name==='wall.js'||name==='gallery.js')
    input=input.replace(/\bgl\.([A-Z][A-Z_0-9]*)\b/g,(key,id)=>enums[id]??key)
  if(name==='wall.js'){
    // GLSL strings have no preprocessor directives.
    // Rename shader-local variables only. Leave swizzles, uniforms, attributes
    // and their JS bindings untouched. Each shader has a separate local scope.
    input=input.replace(/`[^`]*`/g,shader=>{
      const code=shader.replace(/\/\/[^\n]*/g,'').replace(/\s+/g,' ').replace(/\s*([=(){};,*/+])\s*/g,'$1')
      const locals=[...code.slice(code.indexOf('void main')).matchAll(/(?:float|bool|vec[234]) (\w+)\s*[=;]/g)].map(m=>m[1])
      const ids=new Map()
      for(const name of new Set(locals)){
        if(name.length<3)continue
        const index=ids.size
        ids.set(name,String.fromCharCode(65+index%26)+(index<26?'':Math.floor(index/26)))
      }
      const result=code.replace(/(?<!\.)\b\w+\b/g,id=>ids.get(id)??id)
      if(code.match(/\.\w+/g).join()!==result.match(/\.\w+/g).join())throw Error('Shader fields changed')
      return result
    })
  }
  writeFileSync('dist/'+name,minify(input,css,name==='detail.js'))
}
await import('./size.mjs')
