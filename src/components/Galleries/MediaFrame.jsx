
import { mediaSources, imageSrcSet } from '../../utils/cloudinary'

function Placeholder({ item }) {
  return (
    <div className="ph" role="img" aria-label={`Placeholder for ${item.title}`}>
      <span className="cap">Vimeo video not added</span>
      <span className="cap">Add embedUrl in src/data/projects.js</span>
    </div>
  )
}

function VimeoPlayer({ item, active }) {
  return (
    <div
      className="vid"
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <iframe
        src={item.embedUrl}
        title={item.title}
        width="100%"
        height="100%"
        frameBorder="0"
        allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
        loading={active ? 'eager' : 'lazy'}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          border: 0,
        }}
      />
    </div>
  )
}

export default function MediaFrame({ item, active }) {
  const [a, b] = item.aspect.split('/').map(Number)
  const style = { '--ar': (a / b).toFixed(4) }

  let body

  if (item.type === 'video') {
    body = item.embedUrl
      ? <VimeoPlayer item={item} active={active} />
      : <Placeholder item={item} />
  } else {
    const sources = mediaSources(item)

    body = sources.length ? (
      <img
        src={sources[0]}
        srcSet={imageSrcSet(item)}
        sizes="(max-width: 900px) 90vw, 60vw"
        alt={item.title}
        loading="lazy"
        decoding="async"
      />
    ) : (
      <Placeholder item={item} />
    )
  }

  return (
    <div className="mf" style={style}>
      {body}
    </div>
  )
}
