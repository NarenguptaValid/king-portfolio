import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useDragControls } from 'motion/react'
import { categories, projects } from '../../data/projects'
import { useExperience } from '../../hooks/useExperience'
import { useWindowSize } from '../../hooks/useWindowSize'
import MediaFrame from './MediaFrame'

const CINE = [0.76, 0, 0.24, 1]
const OUT = [0.16, 1, 0.3, 1]
const pad = n => String(n).padStart(2, '0')
const Arrow = ({ dir = 1 }) => (
  <svg width="18" height="12" viewBox="0 0 18 12" fill="none" aria-hidden="true" style={{ transform: dir < 0 ? 'scaleX(-1)' : undefined }}>
    <path d="M0 6h16M11 1l5 5-5 5" stroke="currentColor" strokeWidth="1.4" />
  </svg>
)

function Overlay({ gallery, close, reduced }) {
  const cat = categories.find(c => c.id === gallery.id)
  const items = projects[gallery.id] || []
  const [i, setI] = useState(0)
  const { vw, vh } = useWindowSize()
  const root = useRef(null)
  const controls = useDragControls()
  const go = useCallback(d => setI(v => Math.max(0, Math.min(items.length - 1, v + d))), [items.length])

  useEffect(() => {
    const prev = document.activeElement
    root.current?.querySelector('.back')?.focus()
    return () => prev?.focus?.()
  }, [])
  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Escape') close()
      else if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
      else if (e.key === 'Tab') {
        const f = [...root.current.querySelectorAll('button:not(:disabled),input,a[href]')].filter(n => n.offsetParent)
        if (!f.length) return
        const first = f[0]
        const lastEl = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastEl.focus() }
        else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus() }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [close, go])

  const R = Math.hypot(vw, vh) * 1.05
  const from = `circle(0px at ${gallery.x}px ${gallery.y}px)`
  const to = `circle(${R}px at ${gallery.x}px ${gallery.y}px)`
  const off = vw < 900 ? 0.94 : 0.8
  const t = reduced ? { duration: 0.01 } : { duration: 0.9, ease: CINE }
  return (
    <motion.div
      ref={root}
      className="gallery"
      role="dialog"
      aria-modal="true"
      aria-label={`${cat.title} gallery`}
      initial={reduced ? { opacity: 0 } : { clipPath: from }}
      animate={reduced ? { opacity: 1 } : { clipPath: to }}
      exit={reduced ? { opacity: 0 } : { clipPath: from, transition: { duration: 0.8, ease: CINE } }}
      transition={t}
    >
      <div className="g-top">
        <button className="back" onClick={close}><Arrow dir={-1} /> BACK</button>
        <p className="cap">{cat.index} — {cat.title}</p>
        <p className="cap" aria-live="polite">{pad(i + 1)} / {pad(items.length)}</p>
      </div>

      <motion.div
        className="g-stage"
        drag="x"
        dragControls={controls}
        dragListener={false}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.15}
        onPointerDown={e => { if (!e.target.closest('button,input,a')) controls.start(e) }}
        onDragEnd={(_, info) => {
          if (info.offset.x < -70 || info.velocity.x < -400) go(1)
          else if (info.offset.x > 70 || info.velocity.x > 400) go(-1)
        }}
      >
        {items.map((it, k) => {
          const here = k === i
          return (
            <motion.article
              key={it.id}
              className="slide"
              aria-hidden={!here}
              aria-label={`${it.title}, ${k + 1} of ${items.length}`}
              initial={false}
              animate={{ x: (k - i) * off * vw, scale: here ? 1 : 0.92, opacity: here ? 1 : 0.35 }}
              transition={reduced ? { duration: 0.01 } : { duration: 0.7, ease: OUT }}
              style={{ pointerEvents: here ? 'auto' : 'none' }}
            >
              <div className="slide-media">{Math.abs(k - i) <= 1 && <MediaFrame item={it} active={here} />}</div>
              <div className="slide-info">
                <p className="cap">{pad(k + 1)}{it.year ? ` · ${it.year}` : ''}</p>
                <h3 className="d-m" style={{ fontSize: 'clamp(1.75rem, 4vw, 4rem)' }}>{it.title}</h3>
                <p className="body">{it.description}</p>
                <ul className="tags cap">{it.tags.map(tg => <li key={tg}>{tg}</li>)}</ul>
              </div>
            </motion.article>
          )
        })}
      </motion.div>

      <div className="g-bottom">
        <button className="round" onClick={() => go(-1)} disabled={i === 0} aria-label="Previous project"><Arrow dir={-1} /></button>
        <div className="g-progress" aria-hidden="true"><i style={{ transform: `scaleX(${(i + 1) / items.length})` }} /></div>
        <button className="round" onClick={() => go(1)} disabled={i === items.length - 1} aria-label="Next project"><Arrow /></button>
      </div>
    </motion.div>
  )
}

export default function Galleries() {
  const { gallery, closeGallery, reduced } = useExperience()
  return <AnimatePresence>{gallery && <Overlay key="overlay" gallery={gallery} close={closeGallery} reduced={reduced} />}</AnimatePresence>
}
