import { useEffect, useState } from 'react'

export function useWindowSize() {
  const get = () => ({ vw: window.innerWidth, vh: window.innerHeight })
  const [s, set] = useState(get)
  useEffect(() => {
    const f = () => set(get())
    window.addEventListener('resize', f)
    return () => window.removeEventListener('resize', f)
  }, [])
  return s
}
