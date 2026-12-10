
import { useEffect, useRef, useState } from 'react'
import { motion, useScroll } from 'motion/react'
import { site } from '../../data/site'
import { useExperience } from '../../hooks/useExperience'
import { playSting } from '../../utils/audio'
import { Eighth } from '../Footer/Notes'

export default function Navigation() {
  const {
    active,
    gallery,
    last,
    navHidden,
    scrollTo,
    openGallery,
    reduced,
    setNavHidden,
  } = useExperience()

  const [open, setOpen] = useState(false)
  const [playing, setPlaying] = useState(false)
  const run = useRef({ timers: [], sting: null })

  const { scrollYProgress } = useScroll()
  const idx = gallery ? 4 : Math.max(0, site.nav.findIndex(n => n.id === active))
  const hidden = navHidden || !!gallery

  const finish = natural => {
    const r = run.current

    r.timers.forEach(clearTimeout)
    r.timers = []

    if (!natural) r.sting?.stop?.()

    r.sting = null
    setPlaying(false)
    setNavHidden(false)
  }

  const playMusicTransition = () => {
    const r = run.current

    if (playing) {
      finish(false)
      scrollTo('contact')
      return
    }

    r.sting = playSting(site.transitionAudio)
    setPlaying(true)
    setOpen(false)
    setNavHidden(true)

    r.timers.push(
      setTimeout(
        () => scrollTo('contact', { duration: 1.4 }),
        reduced ? 100 : 3000
      )
    )

    r.timers.push(
      setTimeout(
        () => finish(true),
        reduced ? 600 : 5200
      )
    )
  }

  const go = (item, e) => {
    e.preventDefault()
    setOpen(false)

    if (item.id === 'galleries') {
      if (!gallery) {
        scrollTo('playground', { immediate: true })
        openGallery(last)
      }
      return
    }

    scrollTo(item.id)
  }

  useEffect(() => {
    if (!playing) return

    const handleKey = e => {
      if (e.key === 'Escape') {
        finish(false)
        scrollTo('contact')
      }
    }

    window.addEventListener('keydown', handleKey)

    return () => window.removeEventListener('keydown', handleKey)
  }, [playing])

  useEffect(() => {
    return () => {
      const r = run.current
      r.timers.forEach(clearTimeout)
      r.sting?.stop?.()
    }
  }, [])

  const links = site.nav.map((n, i) => (
    <a
      key={n.id}
      href={`#${n.id}`}
      className={i === idx ? 'on' : ''}
      aria-current={i === idx ? 'true' : undefined}
      onClick={e => go(n, e)}
    >
      <span className="dot" />
      <span className="lbl" aria-hidden="true">{n.label}</span>
      <span className="sr-only">{n.label}</span>
    </a>
  ))

  return (
    <>
      <style>{`
        .music-nav-item {
          list-style: none;
          display: flex;
          justify-content: center;
          margin-top: 18px;
        }

        .music-nav-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          color: #fff;
          background: transparent;
          border: 0;
          padding: 8px;
          cursor: pointer;
          font: inherit;
        }

        .music-nav-btn svg {
          width: 20px;
          height: 20px;
        }

        .music-nav-btn:hover {
          opacity: 0.65;
        }

        .music-nav-mobile {
          display: flex;
          align-items: center;
          gap: 8px;
          width: 100%;
          padding: 12px;
          color: #fff;
          background: transparent;
          border: 0;
          cursor: pointer;
          text-align: left;
          font: inherit;
        }
      `}</style>

      <nav aria-label="Sections" className={`rail${hidden ? ' hide' : ''}`}>
        <span className="rail-line" aria-hidden="true">
          <motion.i style={{ scaleY: scrollYProgress }} />
        </span>

        <ol>
          {links.map((l, i) => (
            <li key={i}>{l}</li>
          ))}

          <li className="music-nav-item">
            <button
              type="button"
              className="music-nav-btn"
              onClick={playMusicTransition}
              aria-label={playing ? 'Skip to contact' : 'Play transition sound and go to contact'}
              title={playing ? 'Skip to contact' : 'Music transition'}
            >
              <Eighth size={20} />
              <span className="sr-only">
                {playing ? 'Skip to contact' : 'Music transition'}
              </span>
            </button>
          </li>
        </ol>
      </nav>

      <div className={`pill${hidden ? ' hide' : ''}`}>
        <button
          className="pill-btn"
          aria-expanded={open}
          aria-label="Sections menu"
          onClick={() => setOpen(o => !o)}
        >
          {String(idx + 1).padStart(2, '0')} / {String(site.nav.length).padStart(2, '0')}
        </button>

        {open && (
          <nav aria-label="Sections (mobile)" className="pill-list">
            {site.nav.map((n, i) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                className={i === idx ? 'on' : ''}
                onClick={e => go(n, e)}
              >
                {String(i + 1).padStart(2, '0')} {n.label}
              </a>
            ))}

            <button
              type="button"
              className="music-nav-mobile"
              onClick={playMusicTransition}
            >
              <Eighth size={18} />
              {playing ? 'SKIP TO CONTACT' : 'MUSIC'}
            </button>
          </nav>
        )}
      </div>
    </>
  )
}
