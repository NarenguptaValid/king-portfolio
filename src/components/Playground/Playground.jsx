import { useEffect, useRef, useState } from 'react'
import { categories } from '../../data/projects'
import { useExperience } from '../../hooks/useExperience'

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const FLOAT = [
  { dur: '13s', delay: '-2s', amp: '14px' },
  { dur: '10s', delay: '-6s', amp: '10px' },
  { dur: '15s', delay: '-4s', amp: '16px' },
  { dur: '9s', delay: '-1s', amp: '9px' },
  { dur: '12s', delay: '-8s', amp: '12px' },
]

function Sphere({ c, i, onOpen }) {
  const ref = useRef(null)
  const move = e => {
    const r = e.currentTarget.getBoundingClientRect()
    const x = clamp(((e.clientX - r.left) / r.width) * 100, 18, 82)
    const y = clamp(((e.clientY - r.top) / r.height) * 100, 18, 82)
    ref.current.style.setProperty('--lx', `${x}%`)
    ref.current.style.setProperty('--ly', `${y}%`)
    const dx = (e.clientX - (r.left + r.width / 2)) / r.width
    const dy = (e.clientY - (r.top + r.height / 2)) / r.height
    ref.current.firstChild.style.translate = `${-dx * 12}px ${-dy * 12}px`
  }
  const leave = () => {
    ref.current.style.removeProperty('--lx')
    ref.current.style.removeProperty('--ly')
    ref.current.firstChild.style.translate = ''
  }
  const f = FLOAT[i % FLOAT.length]
  const { x, y, k, km } = c.layout
  return (
    <button
      className="sphere"
      style={{ '--x': x, '--y': y, '--k': k, '--km': km }}
      aria-label={`Open ${c.title} gallery`}
      onPointerMove={move}
      onPointerLeave={leave}
      onClick={e => {
        const r = e.currentTarget.getBoundingClientRect()
        onOpen(c.id, { x: r.left + r.width / 2, y: r.top + r.height / 2 })
      }}
    >
      <span className="sphere-float" style={{ '--dur': f.dur, '--delay': f.delay, '--amp': f.amp }}>
        <span className="sphere-body" ref={ref}>
          <span className="sphere-env" />
          <span className="sphere-content">
            <span className="cap">{c.index}</span>
            <span className="s-title">{c.title}</span>
            <span className="s-desc">{c.blurb}</span>
            <span className="s-arrow" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none"><path d="M3 12h17M14 6l6 6-6 6" stroke="currentColor" strokeWidth="1.6" /></svg>
            </span>
          </span>
        </span>
      </span>
    </button>
  )
}

export default function Playground() {
  const { openGallery } = useExperience()
  const ref = useRef(null)
  const [off, setOff] = useState(true)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOff(!e.isIntersecting))
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return (
    <section id="playground" ref={ref} className={`playground${off ? ' is-off' : ''}`} aria-label="The Playground">
      <p className="cap corner tl">The Playground</p>
      <div className="sphere-field">
        {categories.map((c, i) => <Sphere key={c.id} c={c} i={i} onOpen={openGallery} />)}
      </div>
      
    </section>
  )
}
