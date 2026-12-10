import { useState } from 'react'
import { motion } from 'motion/react'

export default function LogoTile({ tool, on, i }) {
  const [ext, setExt] = useState('svg') // tries .svg, then .png, then shows the empty slot
  const base = tool.file ? tool.file.replace(/\.(svg|png)$/, '') : null
  const img = !tool.chip && base && ext
  const cls = `tile${!tool.chip && !img ? ' is-empty' : ''}${tool.chip ? ' is-chip' : ''}`
  return (
    <motion.li
      className={cls}
      initial={false}
      animate={on ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.9, y: 12 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: on ? 0.25 + i * 0.09 : 0 }}
    >
      {tool.chip ? (
        <span className="tile-ring chip label">{tool.name}</span>
      ) : (
        <span className={`tile-ring${tool.light ? ' light' : ''}${img ? '' : ' empty'}`}>
          {img ? (
            <img src={`/logos/${base}.${ext}`} alt={tool.name} width="48" height="48" decoding="async" draggable="false" onError={() => setExt(e => (e === 'svg' ? 'png' : null))} />
          ) : (
            <span className="cap" aria-hidden="true">+</span>
          )}
        </span>
      )}
      <span className="tile-name cap">{tool.name}{!tool.chip && !img ? ' — add logo' : ''}</span>
    </motion.li>
  )
}
