
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  motion,
  AnimatePresence,
  animate,
  useAnimationFrame,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from 'motion/react'
import { certificates } from '../../data/certificates'
import { site } from '../../data/site'
import { useExperience } from '../../hooks/useExperience'
import { useWindowSize } from '../../hooks/useWindowSize'
import { clamp01, eio, eo, lerp } from '../../utils/math'
import { playSting } from '../../utils/audio'
import { Beamed, Eighth } from '../Footer/Notes'

const N = certificates.length
const T0 = 0.08
const FORM = 0.74
const SLOT = (FORM - T0) / N
const pad = n => String(n).padStart(2, '0')

const MUSIC_NOTES = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  x: ((i * 47) % 100) - 50,
  y: ((i * 31) % 100) - 50,
  rotate: i % 2 ? 270 : -270,
  delay: (i % 7) * 0.045,
}))

function geom(vw, vh) {
  const W = Math.min(560, Math.max(260, vw * 0.38))
  const R = Math.min(vw * 0.3, vh * 0.32)
  const ringW = Math.min(W, ((2 * Math.PI * R) / N) * 0.86)
  return { vw, vh, W, H: W / 1.414, R, ringS: ringW / W }
}

function reveal(p, i, g) {
  const u = (p - (T0 + i * SLOT)) / SLOT

  if (u < 0) return { x: 0.18 * g.vw, y: 0.12 * g.vh, r: 6, s: 0.9, o: 0 }

  if (u < 0.45) {
    const e = eo(u / 0.45)
    return {
      x: lerp(0.18 * g.vw, 0, e),
      y: lerp(0.12 * g.vh, 0, e),
      r: lerp(6, 0, e),
      s: lerp(0.9, 1, e),
      o: e,
    }
  }

  if (u < 0.8) return { x: 0, y: 0, r: 0, s: 1, o: 1 }

  const d = u - 0.8
  const e = eo(clamp01(d / 0.2))
  const extra = Math.max(0, d - 0.2)

  return {
    x: lerp(0, -0.27 * g.vw, e) - extra * 0.02 * g.vw,
    y: lerp(0, 0.04 * g.vh, e) + extra * 0.012 * g.vh,
    r: lerp(0, -5, e) - extra * 1.6,
    s: lerp(1, 0.72, e) - extra * 0.035,
    o: lerp(1, 0.38, e) * clamp01(1 - Math.max(0, extra - 3) / 1.5),
  }
}

function state(p, i, g) {
  if (p <= FORM) return reveal(p, i, g)

  const a = reveal(FORM, i, g)
  const e = eio(clamp01((p - (FORM + 0.012 * i)) / 0.14))
  const th = (i / N) * Math.PI * 2 - Math.PI / 2
  const ang = th - (1 - e) * ((120 * Math.PI) / 180)
  const rad = g.R * (1 + 0.5 * (1 - e))

  let rr = (th * 180) / Math.PI + 90

  while (rr - a.r > 180) rr -= 360
  while (rr - a.r < -180) rr += 360

  return {
    x: lerp(a.x, Math.cos(ang) * rad, e),
    y: lerp(a.y, Math.sin(ang) * rad, e),
    r: lerp(a.r, rr, e),
    s: lerp(a.s, g.ringS, e),
    o: lerp(a.o, 1, e),
  }
}

function Face({ item }) {
  return item.image ? (
    <img src={item.image} alt={item.title} decoding="async" loading="lazy" />
  ) : (
    <>
      <span className="cap">Placeholder</span>
      <span className="title">{item.title}</span>
      <span className="cap">Replace in src/data/certificates.js</span>
    </>
  )
}

function Card({ i, p, g, item, onOpen }) {
  const st = useTransform(p, v => state(v, i, g))
  const x = useTransform(st, s => s.x)
  const y = useTransform(st, s => s.y)
  const rotate = useTransform(st, s => s.r)
  const scale = useTransform(st, s => s.s)
  const opacity = useTransform(st, s => s.o)

  return (
    <motion.div
      className="cert"
      style={{
        x, y, rotate, scale, opacity,
        width: g.W,
        height: g.H,
        marginLeft: -g.W / 2,
        marginTop: -g.H / 2,
        zIndex: i,
      }}
    >
      <button className="cert-in" onClick={() => onOpen(i)} aria-label={`Open ${item.title}`}>
        <Face item={item} />
      </button>
    </motion.div>
  )
}

function Viewer({ i, close }) {
  const item = certificates[i]

  useEffect(() => {
    const k = e => e.key === 'Escape' && close()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [close])

  return (
    <motion.div
      className="viewer"
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={close}
    >
      <button className="back" autoFocus onClick={close}>CLOSE</button>
      <div className="viewer-card" onClick={e => e.stopPropagation()}>
        <Face item={item} />
      </div>
    </motion.div>
  )
}

function MusicBurst({ active }) {
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          className="cert-music-burst"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="cert-music-flash"
            initial={{ scale: 0, opacity: 0.9 }}
            animate={{ scale: 18, opacity: 0 }}
            transition={{ duration: 2, ease: 'easeOut' }}
          />

          {[0, 1, 2, 3].map(i => (
            <motion.div
              key={`ring-${i}`}
              className="cert-music-ring"
              initial={{ scale: 0.1, opacity: 0 }}
              animate={{ scale: [0.1, 8 + i * 2], opacity: [0, 0.7, 0] }}
              transition={{ duration: 2.5, delay: i * 0.25, ease: 'easeOut' }}
            />
          ))}

          {MUSIC_NOTES.map((note, i) => (
            <motion.div
              key={note.id}
              className="cert-music-note"
              initial={{ x: 0, y: 0, scale: 0, opacity: 0, rotate: 0 }}
              animate={{
                x: `${note.x * 2.5}vw`,
                y: `${note.y * 2.1}vh`,
                scale: [0, 2.2, 1.2, 0.5],
                opacity: [0, 1, 1, 0],
                rotate: note.rotate,
              }}
              transition={{ duration: 3, delay: note.delay, ease: [0.16, 1, 0.3, 1] }}
            >
              {i % 3 === 0 ? <Beamed /> : <Eighth />}
            </motion.div>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default function Certificates() {
  const { reduced, lock, scrollTo, unlockFooter } = useExperience()
  const ref = useRef(null)
  const musicRun = useRef({ timers: [], sting: null })

  const { scrollYProgress: p } = useScroll({
    target: ref,
    offset: ['start start', 'end end'],
  })

  const { vw, vh } = useWindowSize()
  const g = useMemo(() => geom(vw, vh), [vw, vh])

  const [idx, setIdx] = useState(0)
  const [viewer, setViewer] = useState(null)
  const [musicPlaying, setMusicPlaying] = useState(false)

  const spin = useMotionValue(0)
  const formed = useRef(false)
  const hover = useRef(false)

  const headO = useTransform(p, [0, FORM, 1], [1, 1, 0.12])
  const capO = useTransform(p, [0.06, 0.1, FORM - 0.02, FORM + 0.02], [0, 1, 1, 0])

  useMotionValueEvent(p, 'change', v => {
    const f = v >= 0.992

    if (f !== formed.current) {
      formed.current = f
      if (!f) animate(spin, Math.round(spin.get() / 360) * 360, { duration: 0.6 })
    }

    setIdx(Math.max(0, Math.min(N - 1, Math.floor((v - T0) / SLOT))))
  })

  useAnimationFrame((_, dt) => {
    if (formed.current && !hover.current && !reduced) {
      spin.set(spin.get() + dt * 0.004)
    }
  })

  const open = viewer !== null

  useEffect(() => {
    if (!open) return
    lock(true)
    return () => lock(false)
  }, [open, lock])

  useEffect(() => {
    return () => {
      const r = musicRun.current
      r.timers.forEach(clearTimeout)
      r.sting?.stop?.()
    }
  }, [])

  const stopMusic = () => {
    const r = musicRun.current
    r.timers.forEach(clearTimeout)
    r.timers = []
    r.sting?.stop?.()
    r.sting = null
    setMusicPlaying(false)
  }

  const startMusic = () => {
    const r = musicRun.current

    if (musicPlaying) {
      stopMusic()
      unlockFooter()
      scrollTo('contact')
      return
    }

    r.sting = playSting(site.transitionAudio)
    setMusicPlaying(true)

    r.timers.push(setTimeout(() => {
      unlockFooter()
      scrollTo('contact', { duration: reduced ? 0.5 : 1.8 })
    }, reduced ? 100 : 3200))

    r.timers.push(setTimeout(() => {
      r.sting = null
      setMusicPlaying(false)
    }, reduced ? 700 : 4800))
  }

  const viewerEl = (
    <AnimatePresence>
      {open && <Viewer i={viewer} close={() => setViewer(null)} />}
    </AnimatePresence>
  )

  return (
    <>
      <style>{`
        .cert-music-button {
          position: absolute;
          right: var(--margin, 30px);
          bottom: 35px;
          z-index: 20;
          width: 48px;
          height: 48px;
          display: grid;
          place-items: center;
          border: 1px solid rgba(255,255,255,.55);
          border-radius: 50%;
          color: white;
          background: rgba(255,255,255,.06);
          cursor: pointer;
          transition: background .3s ease, transform .3s ease;
        }

        .cert-music-button:hover {
          background: white;
          color: black;
          transform: scale(1.12);
        }

        .cert-music-button svg {
          width: 23px;
          height: 23px;
        }

        .cert-music-burst {
          position: fixed;
          inset: 0;
          z-index: 999;
          display: grid;
          place-items: center;
          pointer-events: none;
          overflow: hidden;
        }

        .cert-music-note {
          position: absolute;
          color: white;
          width: 34px;
          height: 34px;
          filter: drop-shadow(0 0 12px rgba(255,255,255,.8));
        }

        .cert-music-note svg {
          width: 100%;
          height: 100%;
        }

        .cert-music-flash {
          position: absolute;
          width: 100px;
          height: 100px;
          border: 2px solid white;
          border-radius: 50%;
          box-shadow: 0 0 35px rgba(255,255,255,.7);
        }

        #certificates {
          position: relative;
        }

        @media (max-width: 640px) {
          .cert-music-button {
            right: 20px;
            bottom: 20px;
            width: 44px;
            height: 44px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .cert-music-button {
            transition: none;
          }
        }
      `}</style>

      <section
        id="certificates"
        ref={ref}
        className={reduced ? '' : 'certs'}
        aria-label="Certifications"
      >
        {reduced ? (
          <>
            <h2
              className="d-l"
              style={{ padding: 'var(--margin)', fontSize: 'clamp(2rem, 5vw, 4rem)' }}
            >
              CERTIFICATIONS
            </h2>

            <ul className="c-list">
              {certificates.map((c, i) => (
                <li key={c.id}>
                  <button
                    className="cert-in"
                    style={{ width: '100%' }}
                    onClick={() => setViewer(i)}
                    aria-label={`Open ${c.title}`}
                  >
                    <Face item={c} />
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <div className="stage">
            <motion.h2
              className="d-l c-head"
              style={{
                opacity: headO,
                fontSize: 'clamp(2.4rem, 5.5vw, 5.5rem)',
              }}
            >
              CERTIFICATIONS
            </motion.h2>

            <motion.p className="cap c-cap" style={{ opacity: capO }}>
              {pad(idx + 1)} / {pad(N)} — {certificates[idx].title}
            </motion.p>

            <motion.div
              className="c-origin"
              style={{ rotate: spin }}
              onPointerEnter={() => (hover.current = true)}
              onPointerLeave={() => (hover.current = false)}
            >
              {certificates.map((c, i) => (
                <Card
                  key={`${c.id}-${vw}x${vh}`}
                  i={i}
                  p={p}
                  g={g}
                  item={c}
                  onOpen={setViewer}
                />
              ))}
            </motion.div>
          </div>
        )}

        <button
          type="button"
          className="cert-music-button"
          onClick={startMusic}
          aria-label={musicPlaying ? 'Skip to contact footer' : 'Play music and go to contact footer'}
          title="Music"
        >
          <Eighth size={23} />
        </button>

        <MusicBurst active={musicPlaying && !reduced} />
        {viewerEl}
      </section>
    </>
  )
}
