import { readFileSync, readdirSync, statSync } from 'node:fs'
import { gzipSync, brotliCompressSync } from 'node:zlib'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const dist = fileURLToPath(new URL('./dist/', import.meta.url))
const sizes = {}
for (const name of readdirSync(dist, {withFileTypes: true}).filter(e => e.isFile()).map(e => e.name)) {
  const data = readFileSync(join(dist, name))
  const code = /\.(html|svg|js|css)$/.test(name)
  sizes[name] = {
    raw: data.length,
    gzip: code ? gzipSync(data, {level: 9}).length : data.length,
    brotli: code ? brotliCompressSync(data).length : data.length
  }
}
const sum = names => Object.fromEntries(['raw','gzip','brotli'].map(k =>
  [k, names.reduce((total,name) => total + sizes[name][k], 0)]
))
const all = Object.keys(sizes)
const code = all.filter(n=>/\.(html|svg|js|css)$/.test(n))
const core = code.filter(n=>n!=='wall.js' && !/^(gallery|detail)\./.test(n))
const report = {
  ...sizes, code:sum(core),
  'mobile hero + code':sum([...core,'abyss-tall.webp']),
  'desktop hero + code':sum([...core,'abyss.webp']),
  'after loading WebGL':sum([...core,'wall.js']),
  'material + EN covers':sum(['material.webp','wing.webp','cart.webp','scan.webp']),
  'material + ZH covers':sum(['material.webp','wing-zh.webp','cart-zh.webp','scan-zh.webp']),
  'Blackwall pair':sum(['blackwall.webp','mesh.webp']),
  'gallery module':sum(['gallery.js']),
  'through gallery':sum(code.filter(n=>!n.startsWith('detail.'))),
  'project reader':sum(['detail.js','detail.css']),
  'all code':sum(code),
  'all files':sum(all)
}
// Project screenshots load lazily inside the reader, one language at a time, so they
// have their own budget and stay out of "all files".
const shots = {en: 0, zh: 0}
for (const name of readdirSync(join(dist, 'shots'))) {
  const lang = name.match(/-(en|zh)\.webp$/)?.[1]
  if (!lang) throw Error('Unexpected file in dist/shots: ' + name)
  shots[lang] += readFileSync(join(dist, 'shots', name)).length
}
// Every shot named in the project reader must exist in both languages.
const named = [...readFileSync(new URL('./src/detail.js', import.meta.url), 'utf8').matchAll(/\['([a-z-]+)',\d+,/g)].map(m => m[1])
for (const name of named) for (const lang of ['en', 'zh']) {
  try { statSync(join(dist, 'shots', `${name}-${lang}.webp`)) } catch { throw Error(`Missing screenshot dist/shots/${name}-${lang}.webp`) }
}
if (!named.length) throw Error('No screenshots found in src/detail.js')
console.log('Bytes (text compressed separately, images unchanged)')
console.table(report)
console.log('Screenshots per language (raw bytes):', shots)
// Measure the original three posters independently of the common fourth pair
// and the lazy portrait so regressions in each group are visible.
for (const name of ['wing','cart','scan','wing-zh','cart-zh','scan-zh','blackwall','mesh']) {
  const bytes = readFileSync(join(dist,name+'.webp'))
  if (bytes.toString('ascii',12,16)!=='VP8 ' ||
      (bytes.readUInt16LE(26)&16383)!==1024 || (bytes.readUInt16LE(28)&16383)!==508)
    throw Error('Expected a 1024 × 508 lossy WebP poster: '+name)
}
// The studio and skyline shaders ship in wall.js. The initial HTML, JS and CSS
// and the overall static transfer limits remain unchanged.
const cityBudget = 3*1024
if (report.code.gzip > 14.5*1024 ||
    report['after loading WebGL'].gzip > 21.5*1024 + cityBudget ||
    report['through gallery'].gzip > 24.5*1024 + cityBudget ||
    report['all code'].gzip > 35*1024 + cityBudget ||
    report['all files'].raw > 512*1024 ||
    sizes['cheng.webp'].raw > 88*1024 ||
    report['Blackwall pair'].raw > 82*1024 ||
    Math.max(report['material + EN covers'].raw, report['material + ZH covers'].raw) > 110*1024 ||
    Math.max(shots.en, shots.zh) > 400*1024) {
  console.error('Size budget exceeded')
  process.exitCode = 1
}
