import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { contacts } from '../../data/contacts'
import { useExperience } from '../../hooks/useExperience'

// Block arrow with a V-shaped notch on the left tail, pointing right.
const ARROW = 'M12 96H690V12L988 180L690 348V264H12L92 180Z'

function Plane() {
  const svg = (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2AABEE" /><stop offset="1" stopColor="#229ED9" /></linearGradient>
      </defs>
      <path d="M2.4 11.4 21.5 3.5 17.9 20.3 12.4 15.9 9.4 19 9.2 13.6Z" fill="url(#tg)" />
      <path d="M9.2 13.6 17.2 7.2 11 14.4Z" fill="#1B8BC4" />
    </svg>
  )
  return contacts.telegram
    ? <a className="plane" href={contacts.telegram} target="_blank" rel="noopener noreferrer" aria-label="Telegram">{svg}</a>
    : <span className="plane" aria-hidden="true">{svg}</span>
}

export default function EndScreen() {
  const { loopBack, loop, reduced } = useExperience()
  const [leaving, setLeaving] = useState(false)
  useEffect(() => setLeaving(false), [loop])
  const go = () => {
    if (leaving) return
    setLeaving(true)
    setTimeout(loopBack, reduced ? 0 : 1000)
  }
  return (
    <section id="end" className="end" aria-label="End">
      <p className="cap corner tl">THE END</p>
      <motion.div className="end-wrap" animate={leaving && !reduced ? { x: '60vw', opacity: 0, scale: 1.15 } : { x: 0, opacity: 1, scale: 1 }} transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}>
        <button className="end-btn" onClick={go} aria-label="End. Return to the start.">
          <svg viewBox="0 0 1000 360" className="end-svg" aria-hidden="true">
            <path d={ARROW} className="end-outline" />
            <path d={ARROW} pathLength="1000" className="end-run" />
          </svg>
          <span className="end-word">END</span>
        </button>
        <Plane />
      </motion.div>
    </section>
  )
}
