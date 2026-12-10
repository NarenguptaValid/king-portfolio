import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { site } from '../../data/site'
import { categories } from '../../data/projects'

export default function Services() {
  const ref = useRef(null)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const y1 = useTransform(p, [0, 0.18], ['110%', '0%'])
  const y2 = useTransform(p, [0.08, 0.26], ['110%', '0%'])
  const capO = useTransform(p, [0.2, 0.32], [0, 1])
  const mqO = useTransform(p, [0.35, 0.5], [0, 1])
  const mqX = useTransform(p, [0, 1], ['8%', '-38%'])
  const hs = useTransform(p, [0.75, 1], [1, 0.94])
  const ho = useTransform(p, [0.8, 1], [1, 0])
  const rs = useTransform(p, [0.75, 1], [0.1, 3])
  const ro = useTransform(p, [0.75, 0.88, 1], [0, 0.5, 0])
  const words = categories.map(c => c.title).join('  —  ')
  return (
    <section id="services" ref={ref} className="services" aria-label="Creative services">
      <div className="stage">
        <motion.div className="svc-head" style={{ scale: hs, opacity: ho }}>
          <h2 className="d-l">
            {site.services.heading.map((l, i) => (
              <span key={l} className="mask-line"><motion.span style={{ display: 'block', y: i ? y2 : y1 }}>{l}</motion.span></span>
            ))}
          </h2>
          <motion.p className="cap" style={{ opacity: capO, marginTop: '1.4rem' }}>{site.services.caption}</motion.p>
        </motion.div>
        <motion.div className="marquee" style={{ opacity: mqO, x: mqX }} aria-hidden="true">{words}  —  {words}</motion.div>
        <motion.i className="svc-ring" style={{ scale: rs, opacity: ro }} aria-hidden="true" />
      </div>
    </section>
  )
}
