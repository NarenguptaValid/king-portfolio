// Fails the build if any named import from an installed package does not exist in that version.
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..', 'src')
const files = []
const walk = d => {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, f.name)
    if (f.isDirectory()) walk(p)
    else if (/\.(jsx?|mjs)$/.test(f.name)) files.push(p)
  }
}
walk(root)

const cache = {}
const load = async pkg => {
  if (!(pkg in cache)) cache[pkg] = await import(pkg).catch(e => { console.error(`✗ cannot import "${pkg}": ${e.message}`); return null })
  return cache[pkg]
}
let bad = 0
let checked = 0
for (const file of files) {
  const src = fs.readFileSync(file, 'utf8')
  const rel = path.relative(root, file)
  for (const m of src.matchAll(/import\s+(?:(\w+)\s*,\s*)?\{([^}]+)\}\s*from\s*['"]([^'".][^'"]*)['"]/g)) {
    const mod = await load(m[3])
    if (!mod) { bad++; continue }
    for (const raw of m[2].split(',')) {
      const n = raw.trim().split(/\s+as\s+/)[0]
      if (!n) continue
      checked++
      if (!(n in mod)) { console.error(`✗ ${rel}: "${n}" is not exported by ${m[3]}`); bad++ }
    }
  }
  for (const m of src.matchAll(/import\s+(\w+)\s+from\s*['"]([^'".][^'"]*)['"]/g)) {
    const mod = await load(m[2])
    checked++
    if (!mod) bad++
    else if (!('default' in mod)) { console.error(`✗ ${rel}: ${m[2]} has no default export`); bad++ }
  }
}
console.log(bad ? `verify-imports: ${bad} problem(s)` : `verify-imports: ${checked} package imports verified against the installed versions`)
process.exit(bad ? 1 : 0)
