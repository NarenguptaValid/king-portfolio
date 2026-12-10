
import { logoSources } from './logoSources.js'

// Logo files are stored in public/logos/
const t = (name, key, o = {}) => ({
  name,
  file: `${key}.svg`,
  source: logoSources[key] ?? `Add logo at public/logos/${key}.svg`,
  ...o,
})

export const about = {
  roles: [
    'Video Editor',
    'Photo Editor',
    'AI Video Creator',
    'AI Image Creator',
    'Creative Content Designer',
  ],
  education: {
    school: 'IARE',
    degree: 'B.Tech, CSE (AI & ML)',
  },
  learning: ['NxtWave'],
}

export const toolScenes = [
  {
    id: 'editing',
    label: 'EDITING TOOLS',
    groups: [
      {
        title: 'Video editing',
        tools: [
          t('CapCut', 'capcut'),
          t('DaVinci Resolve', 'davinci-resolve'),
          t('KineMaster', 'kinemaster'),
        ],
      },
      {
        title: 'Photo editing',
        tools: [
          t('Photopea', 'photopea'),
          t('Canva', 'canva'),
          t('Adobe Express', 'adobe'),
        ],
      },
    ],
  },
  {
    id: 'ai',
    label: 'AI TOOLS',
    groups: [
      {
        title: 'AI video',
        tools: [
          t('Google Flow', 'flow'),
          t('Kling AI', 'kling'),
          t('Seedance', 'seedance'),
        ],
      },
      {
        title: 'AI image',
        tools: [
          t('Leonardo AI', 'leonardo-ai'),
          t('ChatGPT', 'chatgpt'),
          t('NanoBanana', 'nano'),
        ],
      },
    ],
  },
]

export const skills = [
  t('Python Fundamentals', 'python'),
  t('HTML', 'html5'),
  t('CSS', 'css3'),
  t('Bootstrap', 'bootstrap'),
  t('SQLite', 'sqlite'),
  t('Operating Systems', 'linux'),
]
