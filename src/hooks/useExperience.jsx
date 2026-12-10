
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import Lenis from 'lenis'
import { useReducedMotion } from 'motion/react'
import { site } from '../data/site'
import { cine } from '../utils/math'

const Ctx = createContext(null)
export const useExperience = () => useContext(Ctx)

export function ExperienceProvider({ children }) {
  const reduced = !!useReducedMotion()
  const lenis = useRef(null)
  const locks = useRef(0)
  const touchY = useRef(0)

  const [active, setActive] = useState('opening')
  const [gallery, setGallery] = useState(null)
  const [last, setLast] = useState('ai-videos')
  const [loop, setLoop] = useState(0)
  const [cover, setCover] = useState(false)
  const [navHidden, setNavHidden] = useState(false)
  const [footerUnlocked, setFooterUnlocked] = useState(false)

  useEffect(() => {
    if (reduced) return

    const l = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
      autoRaf: true,
    })

    lenis.current = l

    if (locks.current > 0) l.stop()

    return () => {
      l.destroy()
      lenis.current = null
    }
  }, [reduced])

  const lock = useCallback(on => {
    locks.current = Math.max(0, locks.current + (on ? 1 : -1))

    const l = lenis.current
    if (l) (locks.current > 0 ? l.stop() : l.start())

    document.documentElement.style.overflow =
      locks.current > 0 ? 'hidden' : ''
  }, [])

  const scrollTo = useCallback((target, o = {}) => {
    const el = typeof target === 'string'
      ? document.getElementById(target)
      : target

    if (el == null) return

    const l = lenis.current

    if (l) {
      l.scrollTo(el, {
        duration: 1.4,
        easing: cine,
        ...o,
      })
    } else if (el === 0) {
      window.scrollTo(0, 0)
    } else {
      el.scrollIntoView({
        behavior: o.immediate ? 'auto' : 'smooth',
      })
    }
  }, [])

  const unlockFooter = useCallback(() => {
    setFooterUnlocked(true)
  }, [])

  useEffect(() => {
    if (footerUnlocked) return

    const getLimit = () => {
      const footer = document.getElementById('contact')
      if (!footer) return Infinity

      return Math.max(
        0,
        footer.getBoundingClientRect().top + window.scrollY - window.innerHeight
      )
    }

    const blockDownwardScroll = event => {
      if (event.deltaY <= 0) return

      const limit = getLimit()

      if (window.scrollY >= limit - 2) {
        event.preventDefault()
        event.stopPropagation()
      }
    }

    const rememberTouch = event => {
      touchY.current = event.touches[0]?.clientY ?? 0
    }

    const blockTouchScroll = event => {
      const currentY = event.touches[0]?.clientY ?? touchY.current
      const movingDownPage = currentY < touchY.current
      touchY.current = currentY

      if (movingDownPage && window.scrollY >= getLimit() - 2) {
        event.preventDefault()
      }
    }

    const blockKeyboardScroll = event => {
      const scrollingKeys = [
        'ArrowDown',
        'PageDown',
        ' ',
        'End',
      ]

      if (
        scrollingKeys.includes(event.key) &&
        window.scrollY >= getLimit() - 2
      ) {
        event.preventDefault()
      }
    }

    window.addEventListener('wheel', blockDownwardScroll, {
      passive: false,
      capture: true,
    })

    window.addEventListener('touchstart', rememberTouch, {
      passive: true,
    })

    window.addEventListener('touchmove', blockTouchScroll, {
      passive: false,
    })

    window.addEventListener('keydown', blockKeyboardScroll, true)

    return () => {
      window.removeEventListener('wheel', blockDownwardScroll, true)
      window.removeEventListener('touchstart', rememberTouch)
      window.removeEventListener('touchmove', blockTouchScroll)
      window.removeEventListener('keydown', blockKeyboardScroll, true)
    }
  }, [footerUnlocked])

  const galleryOpen = !!gallery

  useEffect(() => {
    if (!galleryOpen) return
    lock(true)
    return () => lock(false)
  }, [galleryOpen, lock])

  const openGallery = useCallback((id, origin) => {
    const o = origin || {
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
    }

    history.pushState({ gallery: id }, '')
    setLast(id)
    setGallery({ id, x: o.x, y: o.y })
  }, [])

  const closeGallery = useCallback(() => {
    if (history.state && history.state.gallery) history.back()
    else setGallery(null)
  }, [])

  useEffect(() => {
    const pop = () => setGallery(null)
    window.addEventListener('popstate', pop)
    return () => window.removeEventListener('popstate', pop)
  }, [])

  const loopBack = useCallback(() => {
    const jump = () => {
      scrollTo(0, { immediate: true })
      window.scrollTo(0, 0)
      setLoop(n => n + 1)
    }

    if (reduced) return jump()

    setCover(true)

    setTimeout(() => {
      jump()
      setTimeout(() => setCover(false), 250)
    }, 520)
  }, [reduced, scrollTo])

  useEffect(() => {
    const ids = site.nav
      .map(n => n.id)
      .filter(id => id !== 'galleries')

    const io = new IntersectionObserver(
      entries => entries.forEach(e => {
        if (e.isIntersecting) setActive(e.target.id)
      }),
      { rootMargin: '-45% 0px -45% 0px' },
    )

    ids.forEach(id => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })

    return () => io.disconnect()
  }, [loop])

  const value = useMemo(
    () => ({
      reduced,
      active,
      gallery,
      last,
      loop,
      cover,
      navHidden,
      setNavHidden,
      lock,
      scrollTo,
      openGallery,
      closeGallery,
      loopBack,
      footerUnlocked,
      unlockFooter,
    }),
    [
      reduced,
      active,
      gallery,
      last,
      loop,
      cover,
      navHidden,
      lock,
      scrollTo,
      openGallery,
      closeGallery,
      loopBack,
      footerUnlocked,
      unlockFooter,
    ],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
