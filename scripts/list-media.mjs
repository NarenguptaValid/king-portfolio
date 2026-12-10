// Prints every media file the site expects, with the ratio and size to use. Run: npm run media
import fs from 'node:fs'
import path from 'node:path'
import { categories, projects } from '../src/data/projects.js'
import { certificates } from '../src/data/certificates.js'
import { toolScenes, skills } from '../src/data/about.js'

const pub = path.resolve(import.meta.dirname, '..', 'public')
const has = f => fs.existsSync(path.join(pub, f.replace(/^\//, '')))
const REC = { image: { '16/9': '1920 x 1080', '1/1': '1600 x 1600', '4/5': '1280 x 1600' }, video: { '16/9': '1920 x 1080', '9/16': '1080 x 1920', '1/1': '1080 x 1080' } }
const rows = []
const add = (file, what, ratio, rec) => rows.push(`| ${file.replace(/^\//, '')} | ${what} | ${ratio} | ${rec} | ${has(file) ? 'in place' : 'MISSING'} |`)

for (const c of categories) {
  for (const it of projects[c.id]) {
    const n = it.id.slice(-2)
    const ratio = it.aspect.replace('/', ':')
    for (const s of [].concat(it.src ?? [])) {
      if (!s.startsWith('/')) continue
      add(s, `${c.title} #${n} (${it.type})`, ratio, it.type === 'video' ? `${REC.video[it.aspect]}, ${s.endsWith('.webm') ? 'WebM' : 'MP4 H.264'}` : `${REC.image[it.aspect]}, JPG or WebP`)
    }
    if (it.poster?.startsWith('/')) add(it.poster, `${c.title} #${n} poster (frame shown before play)`, ratio, `${REC.video[it.aspect]}, JPG`)
  }
}
for (const c of certificates) if (c.image?.startsWith('/')) add(c.image, c.title, '1.414:1 (A4 landscape)', '1600 x 1131, JPG or PNG')
for (const t of [...toolScenes.flatMap(s => s.groups.flatMap(g => g.tools)), ...skills].filter(t => t.file)) {
  const png = t.file.replace(/\.svg$/, '.png')
  const ok = has(`logos/${t.file}`) || has(`logos/${png}`)
  rows.push(`| logos/${t.file} | ${t.name} logo | square-ish | SVG, or PNG 512 px with transparency (name it ${png}) | ${ok ? 'in place' : 'ADD YOURS'} |`)
}
console.log('| File (inside public/) | Used for | Ratio | Recommended | Status |\n| --- | --- | --- | --- | --- |')
console.log(rows.join('\n'))
