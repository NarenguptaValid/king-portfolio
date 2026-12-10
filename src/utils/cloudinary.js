// Builds optimised Cloudinary URLs from a public id. Full URLs and /public paths need no helper.
const cloud = import.meta.env.VITE_CLOUDINARY_CLOUD
const base = type => `https://res.cloudinary.com/${cloud}/${type}/upload`
export const cldImage = (id, w = 1280) => `${base('image')}/f_auto,q_auto,w_${w}/${id}`
export const cldVideo = id => `${base('video')}/f_auto,q_auto/${id}`

export function mediaSources(item) {
  if (item.cld && cloud) return item.type === 'video' ? [cldVideo(item.cld)] : [cldImage(item.cld, 1280)]
  return [].concat(item.src ?? [])
}
export function imageSrcSet(item) {
  if (!(item.cld && cloud)) return undefined
  return [800, 1280, 1920].map(w => `${cldImage(item.cld, w)} ${w}w`).join(', ')
}
