import { motion } from 'motion/react'

// Letters (or words) rise out of a mask. `show` switches the animation on.
export default function SplitText({ text, by = 'char', delay = 0, stagger = 0.07, duration = 1, show = true, className = '' }) {
  const parts = by === 'char' ? [...text] : text.split(' ')
  return (
    <span className={className} aria-label={text} style={{ display: 'inline-flex' }}>
      {parts.map((p, i) => (
        <span key={i} className="mask" aria-hidden="true">
          <motion.span
            style={{ display: 'inline-block' }}
            initial={{ y: '110%' }}
            animate={{ y: show ? 0 : '110%' }}
            transition={{ duration, ease: [0.16, 1, 0.3, 1], delay: delay + i * stagger }}
          >
            {p === ' ' ? '\u00A0' : p}
          </motion.span>
        </span>
      ))}
    </span>
  )
}
