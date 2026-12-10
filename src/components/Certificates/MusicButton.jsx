
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { site } from '../../data/site'
import { useExperience } from '../../hooks/useExperience'
import { playSting } from '../../utils/audio'
import { Eighth } from '../Footer/Notes'

const notes = Array.from({ length: 22 }, (_, i) => ({
  id: i,
  x: ((i * 47) % 100) - 50,
  y: ((i * 31) % 100) - 50,
  rotation: i % 2 ? 180 : -180,
  delay: (i % 7) * 0.045,
  size: 18 + (i % 4) * 9,
}))

export default function MusicButton() {
  const { scrollTo } = useExperience()
  const [active, setActive] = useState(false)
  const timers = useRef([])
  const sting = useRef(null)

  const start = () => {
    if (active) return

    setActive(true)
    sting.current = playSting(site.transitionAudio)

    timers.current.push(
      setTimeout(() => {
        scrollTo('contact', { duration: 1.6 })
      }, 1700)
    )

    timers.current.push(
      setTimeout(() => {
        setActive(false)
        sting.current = null
      }, 4300)
    )
  }

  useEffect(() => {
    return () => {
      timers.current.forEach(clearTimeout)
      sting.current?.stop?.()
    }
  }, [])

  return (
    <>
      <style>{`
        .cert-music-button {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 48px;
          height: 48px;
          border: 1px solid rgba(255,255,255,.55);
          border-radius: 50%;
          color: white;
          background: rgba(255,255,255,.07);
          cursor: pointer;
          transition: background .3s ease, transform .3s ease;
        }

        .cert-music-button:hover {
          background: white;
          color: black;
          transform: scale(1.12);
        }

        .cert-music-button:disabled {
          cursor: wait;
        }

        .cert-music-burst {
          position: fixed;
          inset: 0;
          z-index: 9999;
          overflow: hidden;
          pointer-events: none;
        }

        .cert-music-note {
          position: absolute;
          left: 50%;
          top: 50%;
          color: white;
          filter: drop-shadow(0 0 12px rgba(255,255,255,.8));
        }
      `}</style>

      <button
        type="button"
        className="cert-music-button"
        onClick={start}
        disabled={active}
        aria-label="Play music transition and go to contact"
        title="Go to contact"
      >
        <Eighth size={23} />
      </button>

      <AnimatePresence>
        {active && (
          <motion.div
            className="cert-music-burst"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            aria-hidden="true"
          >
            {notes.map(note => (
              <motion.div
                key={note.id}
                className="cert-music-note"
                initial={{
                  x: 0,
                  y: 0,
                  opacity: 0,
                  scale: 0.2,
                  rotate: 0,
                }}
                animate={{
                  x: `${note.x}vw`,
                  y: `${note.y}vh`,
                  opacity: [0, 1, 1, 0],
                  scale: [0.2, 1.8, 1.2, 0.4],
                  rotate: note.rotation,
                }}
                transition={{
                  duration: 2.8,
                  delay: note.delay,
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{ fontSize: note.size }}
              >
                <Eighth size={note.size} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
