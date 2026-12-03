import baldwinImg from '../assets/project/baldwin.png'
import embeddingLabImg from '../assets/project/embedding-lab.png'
import mandryImg from '../assets/project/mandry.png'
import pollImg from '../assets/project/pollwherever.png'
import wefitImg from '../assets/project/wefit.png'
import voxagaVideo from '../assets/project/voxaga-trailer.mp4'

/** Engraving styles the planet shader knows how to draw. */
export type EngravingPattern =
  | 'bands'
  | 'stipple'
  | 'contour'
  | 'meridians'
  | 'crosshatch'
  | 'hatch'

export type Planet = {
  pattern: EngravingPattern
  /** Muted pigment used for line tint and the plate number. */
  accent: string
  /** Radius in world units. */
  radius: number
  /** Line density. */
  frequency: number
  /** Atlas position on wide screens and on narrow screens. */
  position: { wide: [number, number, number]; narrow: [number, number, number] }
  /** Axial tilt in radians. */
  tilt: number
  rings?: boolean
  seed: number
}

export type Media =
  | { kind: 'image'; src: string; alt: string; caption?: string }
  | { kind: 'video'; src: string; poster?: string; alt: string; caption?: string }

export type ProjectLink = { label: string; href: string }

export type Project = {
  slug: string
  name: string
  /** One line for the atlas preview and the work index. */
  summary: string
  /** Paragraphs for the project page. */
  description: string[]
  tech: string[]
  links: ProjectLink[]
  media?: Media
  planet: Planet
  featured?: boolean
  /** Optional case-study detail, shown only when present. */
  role?: string
  decisions?: string[]
  outcomes?: string[]
}

export const projects: Project[] = [
  {
    slug: 'voxaga',
    name: 'Voxaga',
    featured: true,
    summary:
      'A duelling game where you write spells in plain English and the game turns them into mechanics.',
    description: [
      'In Voxaga you fight by describing spells in natural language. A model reads the intent behind each spell and translates it into game mechanics, which the engine then resolves against your opponent.',
      'Players draft and refine spells in the Spell Factory before a duel. The duels themselves take place in playable 3D dimensions, each with its own scene.',
    ],
    tech: ['React', 'Three.js', 'Django', 'Supabase', 'LangGraph'],
    links: [{ label: 'Play Voxaga', href: 'https://voxaga.onrender.com/' }],
    media: {
      kind: 'video',
      src: voxagaVideo,
      alt: 'Trailer showing Voxaga gameplay',
      caption: 'Draft trailer. To be replaced with footage from the current build.',
    },
    planet: {
      pattern: 'bands',
      accent: '#FB923C',
      radius: 1.55,
      frequency: 34,
      position: { wide: [0.9, 0.5, 0], narrow: [0.25, 1.21, 0.0] },
      tilt: 0.42,
      rings: true,
      seed: 3.1,
    },
  },
  {
    slug: 'embedding-lab',
    name: 'Embedding Lab',
    summary: 'A workbench for training, exploring and explaining word embeddings.',
    description: [
      'An experimental NLP workbench for training, exploring and explaining word embeddings, built on Word2Vec, PCA projection and nearest-neighbour search.',
    ],
    tech: ['Python', 'PyTorch', 'Word2Vec', 'NLTK', 'PCA'],
    links: [{ label: 'Source on GitHub', href: 'https://github.com/JPD18/Embedding_lab' }],
    media: {
      kind: 'image',
      src: embeddingLabImg,
      alt: 'Embedding Lab interface showing a projected word-embedding space',
    },
    planet: {
      pattern: 'stipple',
      accent: '#A78BFA',
      radius: 0.72,
      frequency: 26,
      position: { wide: [5.7, 2.75, -1.5], narrow: [1.7, 3.85, -1.0] },
      tilt: 0.2,
      seed: 7.7,
    },
  },
  {
    slug: 'baldwin',
    name: 'Baldwin',
    summary: 'A graph-backed assistant for navigating student-services knowledge.',
    description: [
      'A proof of concept for a graph-backed assistant that helps students navigate student-services knowledge, using a Neo4j knowledge graph and LangChain.',
    ],
    tech: ['Python', 'Neo4j', 'LangChain'],
    links: [],
    media: { kind: 'image', src: baldwinImg, alt: 'Baldwin assistant interface' },
    planet: {
      pattern: 'contour',
      accent: '#FB7185',
      radius: 0.92,
      frequency: 14,
      position: { wide: [5.3, -1.5, -0.5], narrow: [-0.9, -2.45, -0.5] },
      tilt: -0.3,
      seed: 12.4,
    },
  },
  {
    slug: 'mandry-ai',
    name: 'Mandry AI',
    summary: 'An assistant concept for clearer visa and immigration support.',
    description: [
      'An AI assistant concept for clearer visa and immigration support workflows, built with Next.js and LangGraph on Ollama and Anthropic models.',
    ],
    tech: ['Next.js', 'LangGraph', 'Ollama', 'Anthropic'],
    links: [{ label: 'Source on GitHub', href: 'https://github.com/JPD18/Mandry-ai' }],
    media: { kind: 'image', src: mandryImg, alt: 'Mandry AI interface' },
    planet: {
      pattern: 'meridians',
      accent: '#8B5CF6',
      radius: 0.66,
      frequency: 14,
      position: { wide: [-4.6, 2.6, -2], narrow: [-1.9, 4.45, -1.0] },
      tilt: 0.55,
      seed: 4.2,
    },
  },
  {
    slug: 'pollwherever',
    name: 'PollWherever',
    summary: 'A live quiz platform for computer science lectures.',
    description: [
      'A live quiz platform for computer science lectures with responsive classroom interactions, built on Django and WebSockets with a RoBERTa model.',
    ],
    tech: ['Django', 'WebSockets', 'RoBERTa'],
    links: [],
    media: { kind: 'image', src: pollImg, alt: 'PollWherever quiz interface' },
    planet: {
      pattern: 'crosshatch',
      accent: '#FDBA74',
      radius: 0.52,
      frequency: 18,
      position: { wide: [1.3, -2.8, 1], narrow: [2.2, -1.5, 0.5] },
      tilt: 0.1,
      seed: 9.9,
    },
  },
  {
    slug: 'wefit',
    name: 'WeFit',
    summary: 'A user-centred fitness prototype for planning and habit forming.',
    description: [
      'A user-centred fitness prototype focused on approachable planning and habit formation, mapped in Miro and prototyped in Figma.',
    ],
    tech: ['Figma', 'Miro'],
    links: [
      {
        label: 'Figma prototype',
        href: 'https://www.figma.com/proto/WDxNzFA2CKxsTeaPvT7vWg/WeFit-Prototyping-Board?node-id=225-24019&t=RYHn42xCICiFFNbk-1&starting-point-node-id=233%3A25007',
      },
    ],
    media: { kind: 'image', src: wefitImg, alt: 'WeFit prototyping board in Figma' },
    planet: {
      pattern: 'hatch',
      accent: '#C084FC',
      radius: 0.6,
      frequency: 20,
      position: { wide: [-2.35, 2.55, -1.2], narrow: [-2.2, -0.35, -0.5] },
      tilt: -0.25,
      seed: 5.5,
    },
  },
  {
    slug: 'dbhub',
    name: 'DBHub',
    summary: 'A LiveFlow integration that gives cloud agents auditable, read-only database access.',
    description: [
      'I designed and implemented the DBHub MCP integration at LiveFlow. It gives agents controlled access to production database readers from the cloud agent environment.',
      'The integration uses Tailscale and AWS EC2, with a Node.js audit proxy to track database access.',
    ],
    tech: ['MCP', 'Tailscale', 'AWS EC2', 'Node.js'],
    links: [],
    planet: {
      pattern: 'crosshatch',
      accent: '#67E8F9',
      radius: 0.75,
      frequency: 23,
      position: { wide: [-4.3, 0.1, -0.8], narrow: [0, 4.95, -0.8] },
      tilt: -0.35,
      seed: 8.6,
    },
  },
  {
    slug: 'flow-studio',
    name: 'Flow Studio',
    summary: 'A conversational app builder for financial data.',
    description: [
      'Users describe what they want to build in chat, and a coding agent creates a working React and TypeScript app in a sandboxed runtime.',
      'I helped build the platform around the agent, using Pi for app generation, a custom harness for the chat experience, and Langfuse to trace agent runs. A core engineering challenge was maintaining tenant isolation across app execution and financial data access.',
      'I also laid the groundwork for an automated incident response pipeline covering both agent failures and platform errors.',
    ],
    tech: ['TypeScript', 'React', 'Pi', 'Langfuse'],
    links: [],
    planet: {
      pattern: 'meridians',
      accent: '#86EFAC',
      radius: 0.69,
      frequency: 19,
      position: { wide: [3.15, 3.15, -1.5], narrow: [1.9, 0.15, -1.1] },
      tilt: 0.28,
      seed: 14.2,
    },
  },
  {
    slug: 'willai',
    name: 'willai',
    summary: 'An offline wilderness assistant with on-device vision and regional retrieval.',
    description: [
      'I built willai for the Cactus × DeepMind Hackathon. It uses on-device vision, FunctionGemma, and retrieval from regional sources to answer questions offline.',
      'When connectivity is available, it can escalate low-confidence or high-risk cases to Gemini.',
    ],
    tech: ['Cactus', 'FunctionGemma', 'Gemini', 'RAG'],
    links: [{ label: 'Source on GitHub (private)', href: 'https://github.com/JPD18/willai' }],
    planet: {
      pattern: 'contour',
      accent: '#A3E635',
      radius: 0.74,
      frequency: 17,
      position: { wide: [-0.35, 3.55, -0.6], narrow: [-1.65, 2.65, -0.7] },
      tilt: 0.38,
      seed: 16.4,
    },
  },
  {
    slug: 'dreampool',
    name: 'DreamPool',
    summary: 'A full-stack MVP for pooled asset ownership using Base smart contracts.',
    description: [
      'I built the MVP using FastAPI, React, TypeScript, and the OpenAI API, and integrated smart contracts on Base to support pooled asset ownership.',
      'The project won a $700 hackathon prize for smart contract development.',
    ],
    tech: ['FastAPI', 'React', 'TypeScript', 'Base', 'OpenAI API'],
    links: [{ label: 'Source on GitHub', href: 'https://github.com/JPD18/DreamPool' }],
    planet: {
      pattern: 'bands',
      accent: '#7DD3FC',
      radius: 0.78,
      frequency: 26,
      position: { wide: [6.45, 0.5, -1.2], narrow: [1.65, 2.5, -1.0] },
      tilt: -0.42,
      seed: 18.7,
    },
  },
]

const numerals = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']

/** Plate numeral for a project, from its order in the atlas. */
export function plate(project: Project): string {
  const i = projects.indexOf(project)
  return numerals[i] ?? String(i + 1)
}

export function findProject(slug: string | null | undefined): Project | undefined {
  return projects.find((p) => p.slug === slug)
}

export function neighbours(project: Project): { prev: Project; next: Project } {
  const i = projects.indexOf(project)
  const n = projects.length
  return { prev: projects[(i - 1 + n) % n], next: projects[(i + 1) % n] }
}

export const featured = projects.find((p) => p.featured) ?? projects[0]

/** Tech as the end of a sentence: "React, Three.js and Django." */
export function techLine(project: Project, max = 4): string {
  const t = project.tech.slice(0, max)
  return t.length > 1 ? `${t.slice(0, -1).join(', ')} and ${t[t.length - 1]}.` : `${t[0] ?? ''}.`
}
