export const clamp01 = x => Math.min(1, Math.max(0, x))
export const lerp = (a, b, t) => a + (b - a) * t
export const eo = t => 1 - Math.pow(1 - t, 3)
export const eio = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
export const cine = t => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2)
