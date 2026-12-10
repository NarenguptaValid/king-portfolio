// Hand-built music glyphs (SVG). The disc note has a small arrow in its upper-right stroke.
export function DiscNote() {
  return (
    <svg viewBox="0 0 100 100" className="disc-note" aria-hidden="true" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="36" cy="72" rx="14" ry="10" fill="#fff" stroke="none" transform="rotate(-22 36 72)" />
      <path d="M48.5 68V24" />
      <path d="M48.5 26c11 1 21-1 30-9" />
      <path d="M67 15.5h12v12" />
    </svg>
  )
}
export function Eighth({ size = 28 }) {
  return (
    <svg viewBox="0 0 24 28" width={size} height={(size * 28) / 24} fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <ellipse cx="7" cy="22" rx="5" ry="3.6" fill="#fff" stroke="none" transform="rotate(-20 7 22)" />
      <path d="M11.8 21V4" />
      <path d="M11.8 4c2.5 3 8 3.5 7.5 11" />
    </svg>
  )
}
export function Beamed({ size = 36 }) {
  return (
    <svg viewBox="0 0 32 28" width={size} height={(size * 28) / 32} fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <ellipse cx="7" cy="22" rx="5" ry="3.6" fill="#fff" stroke="none" transform="rotate(-20 7 22)" />
      <ellipse cx="25" cy="20" rx="5" ry="3.6" fill="#fff" stroke="none" transform="rotate(-20 25 20)" />
      <path d="M11.8 21V5M29.8 19V3" />
      <path d="M11.8 5 29.8 3" strokeWidth="3.2" />
    </svg>
  )
}
