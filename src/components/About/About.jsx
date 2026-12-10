
import { useRef, useState } from 'react'
import {
  motion,
  useScroll,
  useTransform,
  useMotionValueEvent,
} from 'motion/react'
import { about, toolScenes, skills } from '../../data/about'
import { site } from '../../data/site'
import { useExperience } from '../../hooks/useExperience'
import LogoTile from './LogoTile'

const N = 6
const E = [0.16, 1, 0.3, 1]

const rise = (on, delay = 0) => ({
  initial: false,
  animate: on
    ? { opacity: 1, y: 0 }
    : { opacity: 0, y: 30 },
  transition: {
    duration: 0.9,
    ease: E,
    delay: on ? delay : 0,
  },
})

// ABOUT INTRO
function Intro({ on }) {
  return (
    <div className="scene-in about-intro">
      <style>{`
        .about-intro {
          position: relative;
          isolation: isolate;
          width: 100%;
          min-height: 75vh;
          display: flex;
          flex-direction: column;
          justify-content: center;
          overflow: hidden;
          padding: 35px 0;
          background:
            radial-gradient(ellipse at 50% 50%, rgba(35, 42, 55, 0.28), transparent 65%),
            #020204;
        }

        .about-intro::before {
          content: "";
          position: absolute;
          z-index: -3;
          inset: -20%;
          pointer-events: none;
          opacity: 0.8;
          background-image:
            radial-gradient(1px 1px at 10% 20%, #fff 99%, transparent),
            radial-gradient(1px 1px at 30% 75%, #aaa 99%, transparent),
            radial-gradient(2px 2px at 65% 25%, #fff 99%, transparent),
            radial-gradient(1px 1px at 85% 65%, #ddd 99%, transparent),
            radial-gradient(1px 1px at 50% 50%, #fff 99%, transparent),
            radial-gradient(1px 1px at 20% 90%, #aaa 99%, transparent);
          background-size:
            230px 210px,
            310px 290px,
            370px 350px,
            270px 260px,
            330px 300px,
            420px 380px;
          animation: aboutStarDrift 65s linear infinite;
        }

        .about-intro::after {
          content: "";
          position: absolute;
          z-index: 5;
          inset: 0;
          pointer-events: none;
          opacity: 0.10;
          background: repeating-linear-gradient(
            to bottom,
            transparent 0px,
            transparent 3px,
            rgba(255,255,255,0.18) 4px
          );
        }

        .about-orbits {
          position: absolute;
          z-index: -2;
          inset: 0;
          display: grid;
          place-items: center;
          pointer-events: none;
          perspective: 900px;
        }

        .about-orbit {
          position: absolute;
          width: min(85vw, 900px);
          aspect-ratio: 1;
          border: 1px solid rgba(210,220,240,0.09);
          border-radius: 50%;
          transform: rotateX(72deg) rotateZ(-20deg);
          animation: orbitDrift 35s linear infinite;
        }

        .about-orbit:nth-child(2) {
          width: min(65vw, 680px);
          transform: rotateX(72deg) rotateZ(35deg);
          border-color: rgba(255,255,255,0.07);
          animation-direction: reverse;
        }

        .about-orbit:nth-child(3) {
          width: min(110vw, 1150px);
          transform: rotateX(75deg) rotateZ(-45deg);
          border-color: rgba(255,255,255,0.045);
        }

        .about-intro-content {
          position: relative;
          z-index: 2;
          width: 100%;
        }

        .about-label {
          color: rgba(255,255,255,0.55);
          font-size: 10px;
          letter-spacing: 0.42em;
          text-transform: uppercase;
          margin-bottom: 30px;
        }

        .about-name-wrap {
          position: relative;
          width: 100%;
          overflow: visible;
        }

        .about-name {
          position: relative;
          display: inline-block;
          margin: 0;
          color: #e8e9ed;
          font-size: clamp(3.4rem, 10.5vw, 9rem);
          line-height: 0.95;
          font-weight: 950;
          letter-spacing: -0.075em;
          text-transform: uppercase;
          white-space: nowrap;
          background: linear-gradient(
            180deg,
            #ffffff 0%,
            #aeb3bd 18%,
            #ffffff 35%,
            #555b65 52%,
            #f8f8f8 68%,
            #777d87 82%,
            #ffffff 100%
          );
          background-clip: text;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          filter: drop-shadow(0 8px 22px rgba(255,255,255,0.12));
          animation: nameGlitch 5s infinite;
        }

        .about-name::before,
        .about-name::after {
          content: attr(data-text);
          position: absolute;
          inset: 0;
          pointer-events: none;
          background: none;
          -webkit-text-fill-color: #fff;
          color: #fff;
          opacity: 0;
        }

        .about-name::before {
          animation: glitchWhite 4.5s infinite;
          text-shadow: -4px 0 rgba(180,185,195,0.9);
        }

        .about-name::after {
          animation: glitchGrey 4.5s infinite;
          text-shadow: 4px 0 rgba(100,105,115,0.9);
        }

        .about-intro-info {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 35px;
          align-items: end;
          margin-top: 55px;
        }

        .about-info-label {
          margin: 0 0 13px;
          color: rgba(255,255,255,0.42);
          font-size: 10px;
          letter-spacing: 0.3em;
          text-transform: uppercase;
        }

        .about-description {
          max-width: 500px;
          margin: 0;
          color: rgba(235,238,245,0.78);
          font-size: clamp(14px, 1.4vw, 18px);
          line-height: 1.8;
        }

        .about-education {
          margin-top: 38px;
          padding-top: 22px;
          border-top: 1px solid rgba(255,255,255,0.17);
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 20px;
          flex-wrap: wrap;
        }

        .about-education-name {
          margin: 0;
          color: #fff;
          font-size: clamp(17px, 2vw, 25px);
          font-weight: 650;
          letter-spacing: -0.03em;
        }

        .about-education-degree {
          margin: 8px 0 0;
          color: rgba(255,255,255,0.58);
          font-size: 13px;
          line-height: 1.6;
        }

        .about-coordinate {
          color: rgba(255,255,255,0.3);
          font-family: monospace;
          font-size: 9px;
          letter-spacing: 0.16em;
        }

        @keyframes aboutStarDrift {
          from { transform: translateY(0); }
          to { transform: translateY(-150px); }
        }

        @keyframes orbitDrift {
          from { rotate: 0deg; }
          to { rotate: 360deg; }
        }

        @keyframes nameGlitch {
          0%, 87%, 91%, 95%, 100% { transform: translate(0); }
          88% { transform: translate(-3px, 1px) skewX(-2deg); }
          89% { transform: translate(3px, -1px) skewX(2deg); }
          90% { transform: translate(-2px, 0); }
          93% { transform: translate(2px, 1px); }
        }

        @keyframes glitchWhite {
          0%, 86%, 90%, 94%, 100% {
            opacity: 0;
            clip-path: inset(0 0 0 0);
            transform: translateX(0);
          }
          87% {
            opacity: 0.8;
            clip-path: inset(12% 0 75% 0);
            transform: translateX(-7px);
          }
          88% {
            opacity: 0.7;
            clip-path: inset(48% 0 35% 0);
            transform: translateX(6px);
          }
          89% {
            opacity: 0.8;
            clip-path: inset(78% 0 8% 0);
            transform: translateX(-5px);
          }
        }

        @keyframes glitchGrey {
          0%, 86%, 90%, 94%, 100% {
            opacity: 0;
            clip-path: inset(0 0 0 0);
            transform: translateX(0);
          }
          87% {
            opacity: 0.65;
            clip-path: inset(65% 0 15% 0);
            transform: translateX(7px);
          }
          88% {
            opacity: 0.7;
            clip-path: inset(20% 0 60% 0);
            transform: translateX(-6px);
          }
          89% {
            opacity: 0.65;
            clip-path: inset(42% 0 40% 0);
            transform: translateX(5px);
          }
        }

        @media (max-width: 640px) {
          .about-intro { min-height: 70vh; }

          .about-name {
            font-size: clamp(3rem, 12vw, 5rem);
          }

          .about-intro-info {
            grid-template-columns: 1fr;
            gap: 25px;
            margin-top: 40px;
          }

          .about-orbit { width: 120vw; }
          .about-orbit:nth-child(2) { width: 90vw; }
        }

        @media (prefers-reduced-motion: reduce) {
          .about-intro::before,
          .about-orbit,
          .about-name,
          .about-name::before,
          .about-name::after {
            animation: none !important;
          }
        }
      `}</style>

      <div className="about-orbits" aria-hidden="true">
        <div className="about-orbit" />
        <div className="about-orbit" />
        <div className="about-orbit" />
      </div>

      <div className="about-intro-content">
        <motion.p className="about-label" {...rise(on)}>
          ABOUT ME
        </motion.p>

        <motion.div
          className="about-name-wrap"
          {...rise(on, 0.15)}
        >
          <h1 className="about-name" data-text="NAREN GUPTA">
            NAREN GUPTA
          </h1>
        </motion.div>

        <motion.div
          className="about-intro-info"
          initial={false}
          animate={on
            ? { opacity: 1, y: 0 }
            : { opacity: 0, y: 25 }
          }
          transition={{
            duration: 0.9,
            ease: E,
            delay: on ? 0.35 : 0,
          }}
        >
          <div>
            <p className="about-info-label">What I do</p>
            <p className="about-description">
              {site.intro}
            </p>
          </div>
        </motion.div>

        <motion.div
          className="about-education"
          initial={false}
          animate={on
            ? { opacity: 1, scaleX: 1 }
            : { opacity: 0, scaleX: 0 }
          }
          transition={{
            duration: 0.9,
            delay: on ? 0.6 : 0,
          }}
        />
      </div>
    </div>
  )
}

// ROLES
function Roles({ on, role }) {
  return (
    <div className="scene-in">
      <motion.p className="cap" {...rise(on)}>
        Creative roles
      </motion.p>
      <ol>
        {about.roles.map((r, i) => (
          <motion.li
            key={r}
            className="d-m role"
            style={{
              color: i === role
                ? '#fff'
                : 'rgba(255,255,255,0.35)',
            }}
            {...rise(on, 0.1 + i * 0.08)}
          >
            <span className="cap">
              {String(i + 1).padStart(2, '0')}
            </span>
            {r}
          </motion.li>
        ))}
      </ol>
    </div>
  )
}

// EDUCATION
function Education({ on }) {
  return (
    <div className="scene-in edu">
      <style>{`
        .edu {
          display: grid !important;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) !important;
          align-items: start !important;
          gap: 35px;
        }

        .edu > div {
          min-width: 0;
          align-self: start !important;
        }

        .edu .cap {
          margin-top: 0;
        }

        .edu-logo-name {
          display: flex;
          align-items: center;
          gap: 22px;
        }

        .edu-logo {
          width: 76px;
          height: 76px;
          flex: 0 0 76px;
          object-fit: contain;
          display: block;
        }

        .edu-name-content {
          min-width: 0;
        }

        .edu-name-content .d-l,
        .edu-name-content .d-m {
          margin-top: 0;
          margin-bottom: 0;
        }

        .edu-name-content .title {
          margin-top: 8px;
        }

        @media (max-width: 640px) {
          .edu {
            grid-template-columns: 1fr !important;
            gap: 30px;
          }

          .edu-logo-name {
            gap: 12px;
          }

          .edu-logo {
            width: 54px;
            height: 54px;
            flex-basis: 54px;
          }
        }
      `}</style>

      <div>
        <motion.p className="cap" {...rise(on)}>
          Education
        </motion.p>

        <motion.div
          className="edu-logo-name"
          {...rise(on, 0.1)}
        >
          <img
            className="edu-logo"
            src="/logos/iare.jpg"
            alt="IARE logo"
          />

          <div className="edu-name-content">
            <h2 className="d-l">
              {about.education.school}
            </h2>
            <p className="title">
              {about.education.degree}
            </p>
          </div>
        </motion.div>
      </div>

      <div>
        <motion.p className="cap" {...rise(on, 0.15)}>
          FULL-STACK DEVELOPMENT
        </motion.p>

        {about.learning.map((l, i) => (
          <motion.div
            className="edu-logo-name"
            key={l}
            {...rise(on, 0.25 + i * 0.1)}
          >
            <img
              className="edu-logo"
              src="/logos/nxtwave.jpg"
              alt="NxtWave logo"
            />

            <div className="edu-name-content">
              <h3
                className="d-m nxtwave-name"
                style={{ fontSize: '5rem', lineHeight: 1.1 }}
              >
                {l}
              </h3>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

// TOOLS
function Tools({ scene, on }) {
  return (
    <div className="scene-in">
      <motion.p className="cap" {...rise(on)}>
        {scene.label}
      </motion.p>
      <div className="groups">
        {scene.groups.map((g, gi) => (
          <div key={g.title}>
            <motion.h3
              className="d-m"
              {...rise(on, 0.1 + gi * 0.1)}
            >
              {g.title}
            </motion.h3>
            <ul className="tiles">
              {g.tools.map((t, i) => (
                <LogoTile
                  key={t.name}
                  tool={t}
                  on={on}
                  i={i + gi * 3}
                />
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}

// SKILLS
function Skills({ on }) {
  return (
    <div className="scene-in">
      <motion.p className="cap" {...rise(on)}>
        Technical skills
      </motion.p>
      <ul className="tiles">
        {skills.map((t, i) => (
          <LogoTile
            key={t.name}
            tool={t}
            on={on}
            i={i}
          />
        ))}
      </ul>
    </div>
  )
}

// SCENE
function Scene({ i, p, active, children }) {
  const s = 1 / N
  const ov = s * 0.12
  const a = i * s - ov
  const b = i * s + ov
  const c = (i + 1) * s - ov
  const d = (i + 1) * s + ov
  const first = i === 0
  const last = i === N - 1
  const range = first
    ? [0, c, d]
    : last
      ? [a, b, 1]
      : [a, b, c, d]

  const opacity = useTransform(
    p,
    range,
    first
      ? [1, 1, 0]
      : last
        ? [0, 1, 1]
        : [0, 1, 1, 0]
  )

  const y = useTransform(
    p,
    range,
    first
      ? [0, 0, -40]
      : last
        ? [40, 0, 0]
        : [40, 0, 0, -40]
  )

  return (
    <motion.div
      className="scene"
      style={{
        opacity,
        y,
        pointerEvents: active ? 'auto' : 'none',
      }}
      aria-hidden={!active}
    >
      {children}
    </motion.div>
  )
}

// MAIN ABOUT
export default function About() {
  const { reduced } = useExperience()
  const ref = useRef(null)

  const { scrollYProgress: p } = useScroll({
    target: ref,
    offset: ['start start', 'end end'],
  })

  const [cur, setCur] = useState(0)
  const [role, setRole] = useState(0)

  useMotionValueEvent(p, 'change', v => {
    const x = v * N
    setCur(Math.min(N - 1, Math.max(0, Math.floor(x))))
    setRole(Math.min(4, Math.max(0, Math.floor((x - 1) * 5))))
  })

  const scenes = [
    on => <Intro on={on} />,
    on => <Roles on={on} role={role} />,
    on => <Education on={on} />,
    on => <Tools on={on} scene={toolScenes[0]} />,
    on => <Tools on={on} scene={toolScenes[1]} />,
    on => <Skills on={on} />,
  ]

  if (reduced) {
    return (
      <section
        id="about"
        className="about-static"
        aria-label="About"
      >
        {scenes.map((s, i) => (
          <div key={i} className="scene-static">
            {s(true)}
          </div>
        ))}
      </section>
    )
  }

  return (
    <section
      id="about"
      ref={ref}
      className="about"
      aria-label="About"
    >
      <div className="stage">
        <motion.i
          className="pline"
          style={{ scaleY: p }}
          aria-hidden="true"
        />

        {scenes.map((s, i) => (
          <Scene
            key={i}
            i={i}
            p={p}
            active={cur === i}
          >
            {s(cur === i)}
          </Scene>
        ))}
      </div>
    </section>
  )
}
