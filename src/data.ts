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
    height: 704,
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
    height: 669,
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
    height: 634,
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

// The original pen strokes, traced in scan coordinates so the underline and loops meet.
export const strokes = [
  'M681 676 C691 641 828 482 821 437 C815 367 638 392 547 452 C451 513 398 573 457 623 C542 709 891 690 1015 622 C1130 562 1258 443 1137 389 C1020 335 735 355 522 397 C410 422 344 495 372 543 C398 586 546 584 723 602 C933 615 1137 654 1300 671',
  'M809 552 C787 534 822 509 834 533 Q844 552 811 597 C846 555 883 511 902 538 C914 552 888 577 870 609',
  'M1014 488 C992 533 952 589 934 630 M1054 530 L1071 522 Q1054 552 990 565 Q974 623 997 630',
  'M1126 576 L1078 648 M1184 528 L1177 554',
  'M1281 493 C1250 556 1203 610 1198 648 M1217 590 C1243 584 1279 603 1300 605',
]
