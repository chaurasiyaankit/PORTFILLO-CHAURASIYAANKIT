import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, useInView } from 'framer-motion';

/* ────────────────────────────────────────────
   Skill definitions with CDN SVG icons
   ──────────────────────────────────────────── */
interface Skill {
  name: string;
  icon: string;
  color: string;
  /** Spherical coordinates (theta, phi) in radians */
  theta: number;
  phi: number;
}

const SKILLS: Skill[] = [
  { name: 'Java', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-original.svg', color: '#007396', theta: 0.3, phi: 0.5 },
  { name: 'Python', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg', color: '#3776AB', theta: 1.1, phi: 1.0 },
  { name: 'SQL', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mysql/mysql-original.svg', color: '#4479A1', theta: 1.9, phi: 1.5 },
  { name: 'React', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg', color: '#61DAFB', theta: 2.7, phi: 2.0 },
  { name: 'HTML5', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg', color: '#E34F26', theta: 3.5, phi: 2.5 },
  { name: 'CSS3', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg', color: '#1572B6', theta: 4.3, phi: 0.6 },
  { name: 'JavaScript', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg', color: '#F7DF1E', theta: 5.1, phi: 1.1 },
  { name: 'FastAPI', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/fastapi/fastapi-original.svg', color: '#009688', theta: 5.9, phi: 1.6 },
  { name: 'OpenCV', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/opencv/opencv-original.svg', color: '#5C3EE8', theta: 2.1, phi: 0.7 },
  { name: 'OpenAI', icon: 'https://cdn.simpleicons.org/openai', color: '#000000', theta: 3.7, phi: 1.7 },
  { name: 'Google', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/google/google-original.svg', color: '#4285F4', theta: 4.5, phi: 2.2 },
  { name: 'PostgreSQL', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg', color: '#4169E1', theta: 5.3, phi: 2.7 },
  { name: 'Supabase', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/supabase/supabase-original.svg', color: '#3ECF8E', theta: 6.1, phi: 0.8 },
  { name: 'Git', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg', color: '#F05032', theta: 0.8, phi: 1.3 },
  { name: 'GitHub', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg', color: '#181717', theta: 1.6, phi: 1.8 },
  { name: 'C++', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/cplusplus/cplusplus-original.svg', color: '#00599C', theta: 3.2, phi: 0.9 },
  { name: 'DBMS', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg', color: '#47A248', theta: 4.0, phi: 1.4 },
];

/* ────────────────────────────────────────────
   Domain data with skill associations
   ──────────────────────────────────────────── */
const DOMAINS = [
  {
    title: 'Core Languages',
    description: 'Comfortable across backend logic, DSA problem-solving, and database querying.',
    skills: ['Java', 'Python', 'SQL'],
  },
  {
    title: 'Frontend',
    description: 'Builds responsive, component-based user interfaces with clean state management and interactive data-driven views.',
    skills: ['React', 'HTML5', 'CSS3', 'JavaScript'],
  },
  {
    title: 'Backend & AI',
    description: 'Develops asynchronous, low-latency backend services and AI-driven systems — from LLM-based tool execution to computer-vision and browser automation pipelines.',
    skills: ['OpenCV', 'FastAPI', 'Scikit-Learn', 'Google Gemini/OpenAI APIs'],
  },
  {
    title: 'Database & Cloud',
    description: 'Designs relational data models with secure, production-grade authentication and access control.',
    skills: ['PostgreSQL', 'Supabase (Auth, Row-Level Security)'],
  },
  {
    title: 'Tools & Platforms',
    description: 'Works comfortably in version-controlled development environments, with mapping and routing tools for location-based apps.',
    skills: ['Git', 'GitHub', 'Leaflet', 'OSRM'],
  },
  {
    title: 'CS Fundamentals',
    description: 'Strong foundation in core computer science concepts that underpin efficient, well-structured software design.',
    skills: ['Data Structures & Algorithms', 'OOP', 'DBMS', 'Operating Systems'],
  },
];

/* ────────────────────────────────────────────
   Wireframe Globe (SVG)
   ──────────────────────────────────────────── */
function WireframeGlobe({ size }: { size: number }) {
  const r = size / 2;
  const cx = r;
  const cy = r;

  const longitudes: React.ReactNode[] = [];
  const latitudes: React.ReactNode[] = [];

  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 8;
    const rx = r * Math.cos(angle);
    longitudes.push(
      <ellipse
        key={`lon-${i}`}
        cx={cx}
        cy={cy}
        rx={Math.abs(rx)}
        ry={r}
        fill="none"
        stroke="#000000"
        strokeWidth={1.5}
      />
    );
  }

  for (let i = 1; i < 6; i++) {
    const yOffset = (r / 6) * i;
    const latR = Math.sqrt(r * r - yOffset * yOffset);
    latitudes.push(
      <ellipse key={`lat-top-${i}`} cx={cx} cy={cy - yOffset} rx={latR} ry={latR * 0.3} fill="none" stroke="#000000" strokeWidth={1} />
    );
    latitudes.push(
      <ellipse key={`lat-bot-${i}`} cx={cx} cy={cy + yOffset} rx={latR} ry={latR * 0.3} fill="none" stroke="#000000" strokeWidth={0.5} />
    );
  }

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
      <circle cx={cx} cy={cy} r={r} fill="white" />
      {longitudes}
      {latitudes}
      <ellipse cx={cx} cy={cy} rx={r} ry={r * 0.3} fill="none" stroke="#000000" strokeWidth={2} />
      <circle cx={cx} cy={cy} r={r - 1} fill="none" stroke="#000000" strokeWidth={2} />
    </svg>
  );
}

/* ────────────────────────────────────────────
   Dot Grid Background
   ──────────────────────────────────────────── */
function DotGrid() {
  return (
    <div
      className="absolute inset-0 pointer-events-none"
      style={{
        backgroundImage: `radial-gradient(circle, rgba(139,92,246,0.15) 1px, transparent 1px)`,
        backgroundSize: '32px 32px',
      }}
    />
  );
}

/* ────────────────────────────────────────────
   Orbiting Skill Icon — now reacts to active domain
   ──────────────────────────────────────────── */
interface OrbitingIconProps {
  skill: Skill;
  x: number;
  y: number;
  z: number;
  globeRadius: number;
  isHighlighted: boolean;
}

function OrbitingIcon({ skill, x, y, z, globeRadius, isHighlighted }: OrbitingIconProps) {
  const [hovered, setHovered] = useState(false);

  const depthNorm = (z + globeRadius) / (2 * globeRadius);
  const baseOpacity = 0.15 + depthNorm * 0.85;
  const baseScale = 0.5 + depthNorm * 0.6;
  const zIndex = Math.round(depthNorm * 100);
  const iconSize = 40 * baseScale;

  // Highlighted state overrides
  const opacity = isHighlighted ? 1 : (hovered ? 1 : baseOpacity * 0.6);
  const scale = isHighlighted ? baseScale * 1.25 : (hovered ? baseScale * 1.3 : baseScale);

  return (
    <div
      className="absolute flex flex-col items-center"
      style={{
        left: `calc(50% + ${x}px)`,
        top: `calc(50% + ${y}px)`,
        transform: `translate(-50%, -50%) scale(${scale})`,
        opacity,
        zIndex: hovered ? 200 : (isHighlighted ? 150 : zIndex),
        transition: 'transform 0.4s ease, opacity 0.4s ease',
        filter: (hovered || isHighlighted) ? `drop-shadow(0 0 12px ${skill.color})` : 'none',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <img
        src={skill.icon}
        alt={skill.name}
        className="pointer-events-auto cursor-pointer"
        style={{ width: `${iconSize}px`, height: `${iconSize}px` }}
        draggable={false}
      />
      <div
        className="mt-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-all duration-200"
        style={{
          backgroundColor: (hovered || isHighlighted) ? `${skill.color}20` : 'transparent',
          color: (hovered || isHighlighted) ? skill.color : 'transparent',
          border: (hovered || isHighlighted) ? `1px solid ${skill.color}40` : '1px solid transparent',
          transform: (hovered || isHighlighted) ? 'translateY(0) scale(1)' : 'translateY(-4px) scale(0.8)',
          opacity: (hovered || isHighlighted) ? 1 : 0,
        }}
      >
        {skill.name}
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────
   Main Skills Section
   ──────────────────────────────────────────── */
export function SkillsSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: false, margin: '-100px' });
  const [rotation, setRotation] = useState(0);
  const animFrameRef = useRef<number>(0);
  const [globeSize, setGlobeSize] = useState(380);
  const [hoveredDomainIndex, setHoveredDomainIndex] = useState<number | null>(0);
  const [isGlobePaused, setIsGlobePaused] = useState(false);
  const isGlobePausedRef = useRef(false);

  // Get highlighted skill names based on active domain
  const highlightedSkills = hoveredDomainIndex !== null
    ? DOMAINS[hoveredDomainIndex].skills
    : [];

  // Check if a globe skill matches any highlighted skill
  const isSkillHighlighted = useCallback((skillName: string) => {
    return highlightedSkills.some(s => 
      s.toLowerCase().includes(skillName.toLowerCase()) ||
      skillName.toLowerCase().includes(s.toLowerCase())
    );
  }, [highlightedSkills]);

  // Responsive globe sizing
  useEffect(() => {
    const updateSize = () => {
      const w = window.innerWidth;
      if (w < 480) setGlobeSize(300);
      else if (w < 768) setGlobeSize(400);
      else if (w < 1024) setGlobeSize(480);
      else setGlobeSize(580);
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Continuous rotation animation
  const animate = useCallback(() => {
    if (!isGlobePausedRef.current) {
      setRotation((prev) => prev + 0.003);
    }
    animFrameRef.current = requestAnimationFrame(animate);
  }, []);

  useEffect(() => {
    animFrameRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [animate]);

  const globeRadius = globeSize / 2;

  const projectedSkills = SKILLS.map((skill) => {
    const theta = skill.theta + rotation;
    const phi = skill.phi;
    const x = globeRadius * Math.sin(phi) * Math.cos(theta);
    const y = globeRadius * Math.cos(phi);
    const z = globeRadius * Math.sin(phi) * Math.sin(theta);
    return { skill, x, y, z };
  });

  const sorted = [...projectedSkills].sort((a, b) => a.z - b.z);

  useEffect(() => {
    isGlobePausedRef.current = isGlobePaused;
  }, [isGlobePaused]);

  return (
    <section
      id="skills"
      ref={sectionRef}
      role="region"
      aria-label="Technical skills"
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-white py-20 px-4 md:px-8 lg:px-12 w-full rounded-t-[3rem] rounded-b-[3rem] z-20"
    >
      <DotGrid />

      {/* Neon border glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          boxShadow: 'inset 0 0 80px rgba(99,102,241,0.08), inset 0 0 200px rgba(139,92,246,0.04)',
        }}
      />

      <div className="w-full flex flex-col items-center z-10">
        
        {/* Centered Title with number */}
        <motion.div
          className="mb-12 sm:mb-16 flex flex-col items-center text-center w-full"
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: [0.25, 0.1, 0.25, 1] }}
        >
          <span className="text-gray-400 font-mono text-sm tracking-[0.3em] block mb-2">02</span>
          <span className="text-sm sm:text-lg uppercase tracking-[0.3em] text-purple-600 font-bold mb-3 block">
            Tech Stack
          </span>
          <h2 className="font-black uppercase leading-none text-[clamp(3.5rem,10vw,8rem)] text-black">
            My Skills
          </h2>
        </motion.div>

        <div className="w-full flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-4">
          
          {/* LEFT SIDE: Domains */}
          <div className="w-full lg:w-[60%] flex flex-col items-start text-left">
            <div className="w-full flex flex-col mt-6" onMouseLeave={() => setHoveredDomainIndex(0)}>
              {DOMAINS.map((domain, i) => {
                const isHovered = hoveredDomainIndex === i;
                return (
                  <motion.div
                    key={domain.title}
                    initial={{ opacity: 0, x: -30 }}
                    animate={isInView ? { opacity: 1, x: 0 } : {}}
                    transition={{ duration: 0.5, delay: 0.2 + i * 0.1 }}
                    className="flex flex-col w-full border-b border-gray-200"
                    onMouseEnter={() => setHoveredDomainIndex(i)}
                    data-cursor="nav"
                  >
                    <h3
                      className={`text-3xl sm:text-4xl lg:text-[2.5rem] font-normal py-6 transition-colors duration-300 cursor-default ${
                        isHovered ? 'text-[#9333ea]' : 'text-black hover:text-gray-600'
                      }`}
                    >
                      {domain.title}
                      {/* Active indicator line */}
                      <motion.div
                        className="h-[2px] bg-[#9333ea] mt-1"
                        animate={{ width: isHovered ? '40px' : '0px' }}
                        transition={{ duration: 0.3, ease: 'easeOut' }}
                      />
                    </h3>
                    <motion.div
                      initial={false}
                      animate={{ height: isHovered ? 'auto' : 0, opacity: isHovered ? 1 : 0 }}
                      className="overflow-hidden"
                      transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
                    >
                      <div className="pb-6">
                        <p className="text-gray-500 text-base sm:text-lg lg:text-xl leading-relaxed mb-6 max-w-[95%]">
                          {domain.description}
                        </p>
                        <div className="flex flex-col w-full border-t border-gray-200">
                          {domain.skills.map((skillName, index) => (
                            <motion.div
                              key={skillName}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ duration: 0.3, delay: index * 0.05 }}
                              className="flex items-center gap-6 py-5 border-b border-gray-200 transition-colors hover:bg-gray-50 last:border-b-0"
                            >
                              <span className="text-gray-400 text-sm lg:text-base font-mono font-medium tracking-widest w-6">
                                {String(index + 1).padStart(2, '0')}
                              </span>
                              <span className="text-black text-xl sm:text-2xl lg:text-3xl font-normal">
                                {skillName}
                              </span>
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* RIGHT SIDE: Globe */}
          <div className="w-full lg:w-[40%] flex justify-center lg:justify-end">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={isInView ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 1, delay: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
            >
              <div
                ref={containerRef}
                className="relative"
                style={{ width: globeSize * 1.4, height: globeSize * 1.4 }}
                onMouseEnter={() => setIsGlobePaused(true)}
                onMouseLeave={() => setIsGlobePaused(false)}
                aria-hidden="true"
              >
                {/* Radial glow */}
                <div
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none rounded-full"
                  style={{
                    width: globeSize * 1.8,
                    height: globeSize * 1.8,
                    background: 'radial-gradient(circle, rgba(139,92,246,0.1) 0%, transparent 70%)',
                  }}
                />
                {/* Wireframe globe */}
                <motion.div
                  className="absolute inset-0"
                  animate={{ rotateY: 360 }}
                  transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
                  style={{ transformStyle: 'preserve-3d', perspective: 1000 }}
                >
                  <WireframeGlobe size={globeSize} />
                </motion.div>

                {/* Center React logo */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[150] flex flex-col items-center">
                  <motion.img
                    src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg"
                    alt="React"
                    className="drop-shadow-[0_0_20px_rgba(97,218,251,0.5)]"
                    style={{ width: globeSize * 0.16, height: globeSize * 0.16 }}
                    animate={{ rotate: 360 }}
                    transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                  />
                  <span className="text-[#61DAFB] font-bold uppercase tracking-widest text-xs mt-2 drop-shadow-[0_0_8px_rgba(97,218,251,0.4)]">
                    React
                  </span>
                </div>

                {/* Orbiting skill icons — now with highlight state */}
                {sorted.map(({ skill, x, y, z }) => (
                  <OrbitingIcon
                    key={skill.name}
                    skill={skill}
                    x={x}
                    y={y}
                    z={z}
                    globeRadius={globeRadius}
                    isHighlighted={isSkillHighlighted(skill.name)}
                  />
                ))}
              </div>
            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
}
