
const ph = (cat, n, type, aspect) => {
  const id = `${cat}-${String(n).padStart(2, '0')}`

  return {
    id,
    title: `Untitled project ${String(n).padStart(2, '0')}`,
    description: 'Bold edits, vibrant energy, and unexpected visual twists.',
    type,
    src: type === 'image' ? `/images/${id}.jpg` : null,
    poster: null,
    aspect,
    year: '',
    tags: [''],
    placeholder: true,
  }
}

const vimeo = (id, n, aspect, title) => ({
  ...ph('funky-videos', n, 'video', aspect),
  title: title || `Funky Video ${String(n).padStart(2, '0')}`,
  embedUrl: `https://player.vimeo.com/video/${id}`,
  tags: [''],
  placeholder: false,
})

const informativeVimeo = (id, n, aspect, title) => ({
  ...ph('informative-videos', n, 'video', aspect),
  title,
  description: 'Clean, engaging edits with dynamic text, smooth transitions, visual highlights, and clear storytelling.',
  embedUrl: `https://player.vimeo.com/video/${id}`,
  tags: [''],
  placeholder: false,
})

const marketingVimeo = (id, n, aspect, title) => ({
  ...ph('marketing-reels', n, 'video', aspect),
  title,
  description: 'Engaging promotional edits with dynamic cuts, smooth transitions, bold text, and catchy visuals.',
  embedUrl: `https://player.vimeo.com/video/${id}`,
  tags: [''],
  placeholder: false,
})

const aiVideoVimeo = (id, n, aspect, title) => ({
  ...ph('ai-videos', n, 'video', aspect),
  title,
  description: 'AI-generated visuals shaped through cinematic editing, smooth transitions, and dynamic motion. Each video blends creative AI scenes with sound, effects, and storytelling.',
  embedUrl: `https://player.vimeo.com/video/${id}`
})

const aiImage = (url, n, title) => ({
  ...ph('ai-images', n, 'image', '1/1'),
  title,
  description: '',
  src: url,
  tags: [''],
  placeholder: false,
})

export const categories = [
  {
    id: 'ai-videos',
    index: '01',
    title: 'AI VIDEOS',
    layout: { x: '26%', y: '42%', k: 36, km: 70 },
  },
  {
    id: 'ai-images',
    index: '02',
    title: 'AI IMAGES',
    layout: { x: '56%', y: '24%', k: 30, km: 62 },
  },
  {
    id: 'marketing-reels',
    index: '03',
    title: 'MARKETING REELS',
    layout: { x: '76%', y: '56%', k: 32, km: 68 },
  },
  {
    id: 'informative-videos',
    index: '04',
    title: 'INFORMATIVE VIDEOS',
    layout: { x: '46%', y: '74%', k: 28, km: 64 },
  },
  {
    id: 'funky-videos',
    index: '05',
    title: 'FUNKY VIDEOS',
    layout: { x: '14%', y: '80%', k: 26, km: 60 },
  },
]

export const projects = {
  'ai-videos': [
    aiVideoVimeo('1254200433', 1, '9/16', 'RESTRICT POLLUTION'),
    aiVideoVimeo('1254200434', 2, '4/3', 'NATIONAL BIRDS DAY'),
  ],

  'ai-images': [
    aiImage(
      'https://res.cloudinary.com/dovuudxo2/image/upload/v1785594495/A17_qnyfg4.jpg',
      1,
      'Cinematic Multi-Scene'
    ),
    aiImage(
      'https://res.cloudinary.com/dovuudxo2/image/upload/v1785594427/A16_ctryji.jpg',
      2,
      'Torn Memories'
    ),
    aiImage(
      'https://res.cloudinary.com/dovuudxo2/image/upload/v1785594243/A14_j28qyx.jpg',
      3,
      '	Noir Portrait'
    ),
    aiImage(
      'https://res.cloudinary.com/dovuudxo2/image/upload/v1785594170/A13_wnchly.jpg',
      4,
      '	Motion Focus'
    ),
    aiImage(
      'https://res.cloudinary.com/dovuudxo2/image/upload/v1785594084/A12_fgwmey.jpg',
      5,
      'Scrapbook Stories'
    ),
    aiImage(
      'https://res.cloudinary.com/dovuudxo2/image/upload/v1785594010/A11_mzitpr.jpg',
      6,
      'DayLight Portrait'
    ),
    aiImage(
      'https://res.cloudinary.com/dovuudxo2/image/upload/v1785593949/A10_ieov1a.jpg',
      7,
      'Monochrome Edge'
    ),
    aiImage(
      'https://res.cloudinary.com/dovuudxo2/image/upload/v1785593704/A6_zi7xmr.jpg',
      8,
      '	Golden Hour'
    ),
    aiImage(
      'https://res.cloudinary.com/dovuudxo2/image/upload/v1785593633/A5_pzho2e.jpg',
      9,
      '	Future Editorial'
    ),
    aiImage(
      'https://res.cloudinary.com/dovuudxo2/image/upload/v1785593550/A4_u9zuqe.jpg',
      10,
      'Lifestyle Editorial'
    ),
    aiImage(
      'https://res.cloudinary.com/dovuudxo2/image/upload/v1785593485/A3_mnkf7b.jpg',
      11,
      'The Noise Within'
    ),
    aiImage(
      'https://res.cloudinary.com/dovuudxo2/image/upload/v1785593309/A1_fwgg9p.jpg',
      12,
      'Shadow Play'
    ),
  ],

  'marketing-reels': [
    marketingVimeo('1254197656', 1, '4/3', 'SIH'),
    marketingVimeo('1254197667', 2, '4/3', 'SIH PROMOTION'),
    marketingVimeo('1254197626', 3, '4/3', 'ILLUMINATE'),
    marketingVimeo('1254197627', 4, '4/3', 'IDEA COHORT PROMOTION'),
    marketingVimeo('1254197625', 5, '16/9', 'ILLUMINATE PROMOTION'),
    marketingVimeo('1254197628', 6, '4/3', 'TIMELINE'),
  ],

  'informative-videos': [
    informativeVimeo('1254191486', 1, '4/3', 'DIWALI'),
    informativeVimeo('1254191421', 2, '4/3', 'RE-THINK'),
    informativeVimeo('1254191325', 3, '9/16', 'ANIMAL SHELTER-1'),
    informativeVimeo('1254191468', 4, '4/3', 'EL-NINO?'),
    informativeVimeo('1254191324', 5, '9/16', 'ART OF RECYCLING'),
    informativeVimeo('1254191327', 6, '4/3', 'ANIMAL SHELTER-2'),
    informativeVimeo('1254191326', 7, '4/3', 'ANIMAL SHELTER-3'),
  ],

  'funky-videos': [
    vimeo('1254179592', 1, '9/16', 'VIOLENTO'),
    vimeo('1254179603', 2, '9/16', 'MONTAGEM UNKNOWN'),
    vimeo('1254179535', 3, '9/16', 'FRAGMENT'),
    vimeo('1254179352', 4, '3/4', 'LUZ ROZA'),
    vimeo('1254179547', 5, '9/16', 'FUNK SERENO'),
    vimeo('1254179372', 6, '3/4', 'BETHEMOTH'),
  ],
}
