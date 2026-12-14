import { readFileSync, readdirSync } from 'node:fs'
import { gzipSync, brotliCompressSync } from 'node:zlib'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const dist = fileURLToPath(new URL('./dist/', import.meta.url))
const sizes = {}
for (const name of readdirSync(dist)) {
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
  'material and covers':sum(['material.webp','wing.webp','scan.webp','cart.webp']),
  'gallery module':sum(['gallery.js']),
  'through gallery':sum(code.filter(n=>!n.startsWith('detail.'))),
  'project reader':sum(['detail.js','detail.css']),
  'all code':sum(code),
  'all files':sum(all)
}
console.log('Bytes (text compressed separately, images unchanged)')
console.table(report)
if (report.code.gzip > 12*1024 || report['after loading WebGL'].gzip > 18*1024 || report['through gallery'].gzip > 20.5*1024 || report['all code'].gzip > 26*1024 || report['all files'].raw > 375*1024) {
  console.error('Size budget exceeded')
  process.exitCode = 1
}
