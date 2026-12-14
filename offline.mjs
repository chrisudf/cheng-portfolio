// Packs dist/ into a single offline/index.html: every file a page or script
// references is inlined as a base64 data URI, innermost files first, so the
// page also works when opened straight from disk. Run after `node build.mjs`.
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs'

const dist = new URL('./dist/', import.meta.url)
const types = {js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', webp: 'image/webp'}
const inlined = new Map()
const read = name => readFileSync(new URL(name, dist))
const uri = name => {
  if (!inlined.has(name)) {
    const ext = name.split('.').pop()
    const data = /^(js|css)$/.test(ext) ? Buffer.from(inline(read(name).toString('utf8'))) : read(name)
    inlined.set(name, `data:${types[ext]};base64,${data.toString('base64')}`)
  }
  return inlined.get(name)
}
// Replace quoted or attribute references such as "wall.js", './detail.js' or srcset="abyss.webp".
function inline(text) {
  return text.replace(/(["'(=])(?:\.\/)?([a-z][a-z-]*\.(?:js|css|svg|webp))(?=["')\s>])/g, (_, lead, name) => lead + uri(name))
}

const html = inline(read('index.html').toString('utf8'))
mkdirSync(new URL('./offline/', import.meta.url), {recursive: true})
writeFileSync(new URL('./offline/index.html', import.meta.url), html)
console.log('offline/index.html', html.length, 'bytes,', inlined.size, 'files inlined:', [...inlined.keys()].join(' '))
