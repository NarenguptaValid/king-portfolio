// Checks that every local path used in src/data exists in public/. Missing logos are only warnings.
import fs from 'node:fs'
import path from 'node:path'

const pub = path.resolve(import.meta.dirname, '..', 'public')
const data = f => import(new URL(`../src/data/${f}`, import.meta.url))
const { site } = await data('site.js')
const { toolScenes, skills } = await data('about.js')
const { projects } = await data('projects.js')
const { certificates } = await data('certificates.js')
const exists = rel => fs.existsSync(path.join(pub, rel.replace(/^\//, '')))
const local = s => typeof s === 'string' && s.startsWith('/')

const errors = []
const missingLogos = []
const tools = [...toolScenes.flatMap(s => s.groups.flatMap(g => g.tools)), ...skills].filter(t => !t.chip)
for (const t of tools) if (t.file && !exists(`logos/${t.file}`) && !exists(`logos/${t.file.replace(/\.svg$/, '.png')}`)) missingLogos.push(`${t.name} -> public/logos/${t.file}`)
for (const [cat, items] of Object.entries(projects)) {
  for (const it of items) for (const s of [].concat(it.src ?? [], it.poster ?? [])) if (local(s) && !exists(s)) errors.push(`${cat}/${it.id}: ${s}`)
}
for (const c of certificates) if (local(c.image) && !exists(c.image)) errors.push(`${c.id}: ${c.image}`)
if (local(site.transitionAudio) && !exists(site.transitionAudio)) errors.push(`site.transitionAudio: ${site.transitionAudio}`)

console.log(`check-assets: ${tools.length - missingLogos.length} of ${tools.length} tool logos are present in public/logos.`)
if (missingLogos.length) console.log(`  Empty slots until you add them:\n  - ${missingLogos.join('\n  - ')}`)
if (errors.length) {
  console.error(`check-assets: missing files referenced in src/data:\n  - ${errors.join('\n  - ')}`)
  process.exit(1)
}
console.log('check-assets: all referenced media files exist.')
