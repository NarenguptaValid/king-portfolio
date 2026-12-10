
import { AnimatePresence, motion } from 'motion/react'
import { ExperienceProvider, useExperience } from './hooks/useExperience'
import Navigation from './components/Navigation/Navigation'
import Opening from './components/Opening/Opening'
import About from './components/About/About'
import Services from './components/Services/Services'
import Playground from './components/Playground/Playground'
import Galleries from './components/Galleries/Galleries'
import Certificates from './components/Certificates/Certificates'
import MusicFooter from './components/Footer/MusicFooter'

function Cover() {
  const { cover } = useExperience()

  return (
    <AnimatePresence>
      {cover && (
        <motion.div
          className="cover"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.75 }}
        />
      )}
    </AnimatePresence>
  )
}

function Shell() {
  const { gallery, loop } = useExperience()

  return (
    <>
      <a className="skip" href="#about">Skip to content</a>
      <Navigation />

      <main id="main" inert={!!gallery}>
        <Opening key={loop} />
        <About />
        <Services />
        <Playground />
        <Certificates />
        <MusicFooter />
      </main>

      <Galleries />
      <Cover />
    </>
  )
}

export default function App() {
  return (
    <ExperienceProvider>
      <Shell />
    </ExperienceProvider>
  )
}
