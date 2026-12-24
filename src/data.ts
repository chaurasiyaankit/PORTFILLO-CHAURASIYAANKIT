import ngoImg from './assets/images/ngo.webp'
import nuraImg from './assets/images/nura.webp'
import evSmartNavImg from './assets/images/ev_smart_nav.webp'

export const projects = [
  {
    id: '01',
    name: 'Maharshi Sanstha NGO',
    category: 'FullStack / Social',
    description:
      'A mobile-first website where visitors can explore the NGO’s education and water conservation projects, volunteer or donate.',
    image: ngoImg,
    liveUrl: 'https://www.maharshisanstha.in/',
    githubUrl: 'https://github.com/chaurasiyaankit/ngo_org',
    techStack: ['React', 'Node.js', 'PostgreSQL', 'TailwindCSS'],
  },
  {
    id: '02',
    name: 'EV SMART NAV',
    category: 'Software / Navigation',
    description:
      'A route planner that helps electric vehicle drivers find charging stations and estimate travel time, distance and energy costs.',
    image: evSmartNavImg,
    liveUrl: null,
    githubUrl: 'https://github.com/chaurasiyaankit/EV_Smart_Nav',
    techStack: ['React', 'Leaflet', 'OSRM', 'Python', 'FastAPI'],
  },
  {
    id: '03',
    name: 'NURA Assistant',
    category: 'AI / Assistant',
    description:
      'A desktop assistant that responds to voice commands and hand gestures. Its browser agent can navigate websites and fill out forms.',
    image: nuraImg,
    liveUrl: null,
    githubUrl: null,
    techStack: ['Python', 'OpenAI APIs', 'FastAPI', 'OpenCV', 'WebSockets'],
  },
]
export const DOMAINS = [
  {
    title: 'Core Languages',
    description: 'Comfortable across backend logic, DSA problem-solving, and database querying.',
    skills: ['Java', 'Python', 'SQL', 'TypeScript'],
  },
  {
    title: 'Frontend',
    description:
      'Builds responsive, component-based user interfaces with clean state management and interactive data-driven views.',
    skills: ['React', 'HTML5', 'CSS3', 'JavaScript'],
  },
  {
    title: 'Backend & AI',
    description:
      'Develops asynchronous, low-latency backend services and AI-driven systems — from LLM-based tool execution to computer-vision and browser automation pipelines.',
    skills: [
      'OpenCV',
      'FastAPI',
      'WebSockets',
      'AsyncIO',
      'SQLAlchemy',
      'DeepFace',
      'Playwright',
      'Google Gemini/OpenAI APIs',
    ],
  },
  {
    title: 'Database & Cloud',
    description:
      'Designs relational data models with secure, production-grade authentication and access control.',
    skills: ['PostgreSQL', 'PostGIS', 'Supabase (Auth, Row-Level Security)'],
  },
  {
    title: 'Tools & Platforms',
    description:
      'Works comfortably in version-controlled development environments, with mapping and routing tools for location-based apps.',
    skills: ['Git', 'GitHub', 'Linux', 'Leaflet', 'OSRM'],
  },
  {
    title: 'CS Fundamentals',
    description:
      'Strong foundation in core computer science concepts that underpin efficient, well-structured software design.',
    skills: ['Data Structures & Algorithms', 'OOP', 'DBMS', 'Operating Systems'],
  },
]
