import { useRef, useState, useCallback } from 'react';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';

import ngoImg from '../../assets/images/ngo.webp';
import nuraImg from '../../assets/images/nura.webp';
import evSmartNavImg from '../../assets/images/ev_smart_nav.webp';

const projects = [
  {
    id: "01",
    name: "Maharshi Sanstha NGO",
    category: "FullStack / Social",
    description: "A complete digital platform for an NGO, featuring donation systems, event management, and volunteer coordination.",
    image: ngoImg,
    liveUrl: "https://www.maharshisanstha.in/",
    githubUrl: "https://github.com/chaurasiyaankit/ngo_org",
    techStack: ["React", "Node.js", "PostgreSQL", "TailwindCSS"]
  },
  {
    id: "02",
    name: "EV SMART NAV",
    category: "Software / Navigation",
    description: "AI-powered navigation system for EV vehicles with real-time route optimization and charging station integration.",
    image: evSmartNavImg,
    liveUrl: null,
    githubUrl: "https://github.com/chaurasiyaankit/EV_Smart_Nav",
    techStack: ["React", "Leaflet", "OSRM", "Python", "FastAPI"]
  },
  {
    id: "03",
    name: "NURA Assistant",
    category: "AI / Assistant",
    description: "A personal AI assistant with voice control, computer vision, browser automation, and semantic memory.",
    image: nuraImg,
    liveUrl: null,
    githubUrl: null,
    techStack: ["Python", "OpenAI APIs", "FastAPI", "OpenCV", "WebSockets"]
  }
];

// ── 3D Tilt Card ────────────────────────────────────────────────────
function ProjectCard({ project, index, totalCards }: {
  project: typeof projects[0];
  index: number;
  totalCards: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  // Scroll-based stacking
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start']
  });

  const targetScale = 1 - (totalCards - 1 - index) * 0.03;
  const scale = useTransform(scrollYProgress, [0, 1], [1, targetScale]);
  const opacity = useTransform(scrollYProgress, [0, 1], [1, 0.5]);

  // 3D tilt on mouse move
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setTilt({ x: y * -3, y: x * 4 }); // subtle: 3–4 degrees max
  }, []);

  const handleMouseLeave = useCallback(() => {
    setTilt({ x: 0, y: 0 });
    setIsHovered(false);
  }, []);

  return (
    <div ref={containerRef} className="h-[85vh] w-full flex justify-center items-start sticky top-24 md:top-32">
      <motion.div
        ref={cardRef}
        style={{ 
          scale, 
          opacity,
          top: `calc(${index * 28}px)`,
          transform: `perspective(1200px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          transition: 'transform 0.4s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleMouseLeave}
        className="w-full max-w-6xl rounded-[40px] sm:rounded-[50px] md:rounded-[60px] border-2 border-[#D7E2EA]/20 bg-[#0C0C0C] p-4 sm:p-6 md:p-8 flex flex-col gap-6 sm:gap-8 md:gap-10 shadow-2xl relative origin-center"
        data-cursor="project"
        data-cursor-label="VIEW"
      >
        {/* Hover glow */}
        <div
          className="absolute inset-0 rounded-[inherit] pointer-events-none transition-opacity duration-500"
          style={{
            opacity: isHovered ? 1 : 0,
            boxShadow: 'inset 0 0 60px rgba(215, 226, 234, 0.03)',
          }}
        />

        {/* Top Row */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
          <div className="flex items-center gap-6 sm:gap-8">
            <motion.span
              className="font-black text-[#D7E2EA]/10 text-[clamp(3rem,8vw,100px)] leading-none block"
              animate={{ color: isHovered ? 'rgba(215,226,234,0.25)' : 'rgba(215,226,234,0.1)' }}
              transition={{ duration: 0.3 }}
            >
              {project.id}
            </motion.span>
            <div className="flex flex-col">
              <span className="text-[#D7E2EA]/60 uppercase tracking-widest text-xs sm:text-sm mb-1">
                {project.category}
              </span>
              <h3 className="font-medium text-[#D7E2EA] text-[clamp(1.5rem,3vw,3rem)] uppercase leading-tight mb-2">
                {project.name}
              </h3>
              <p className="text-[#D7E2EA]/50 text-sm md:text-base max-w-md leading-relaxed mb-3">
                {project.description}
              </p>
              <div className="flex flex-wrap gap-2">
                {project.techStack.map(tech => (
                  <span key={tech} className="px-3 py-1 text-xs font-mono border border-[#D7E2EA]/20 rounded-full text-[#D7E2EA]/60 transition-colors hover:border-[#D7E2EA]/40 hover:text-[#D7E2EA]/80">
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="md:ml-auto flex items-center gap-4">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center gap-2 text-[#D7E2EA]/70 hover:text-white transition-colors focus-visible:ring-2 focus-visible:ring-[#D7E2EA] outline-none rounded-sm"
                data-cursor="button"
                onClick={(e) => e.stopPropagation()}
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                  <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.161 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
                </svg>
                <span className="font-medium uppercase tracking-widest text-sm group-hover:translate-x-0.5 transition-transform">GitHub</span>
              </a>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center gap-2 rounded-full border border-[#D7E2EA]/30 px-6 py-2.5 text-[#D7E2EA] hover:bg-[#D7E2EA]/10 hover:border-[#D7E2EA]/50 transition-all focus-visible:ring-2 focus-visible:ring-[#D7E2EA] outline-none"
                data-cursor="button"
                onClick={(e) => e.stopPropagation()}
              >
                <span className="font-medium uppercase tracking-widest text-sm">Live Project</span>
                <span className="transition-transform group-hover:translate-x-1">↗</span>
              </a>
            )}
          </div>
        </div>

        {/* Image with hover zoom */}
        <div
          className="relative w-full flex-1 min-h-[300px] sm:min-h-[400px] bg-[#111] rounded-[24px] sm:rounded-[32px] md:rounded-[40px] overflow-hidden"
          data-cursor="image"
        >
          <motion.img
            src={project.image}
            alt={`${project.name} preview`}
            className="w-full h-full object-cover object-top"
            loading="lazy"
            animate={{ scale: isHovered ? 1.05 : 1 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          />

          {/* Hover overlay */}
          <motion.div
            className="absolute inset-0 bg-[#0C0C0C]/60 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: isHovered ? 1 : 0 }}
            transition={{ duration: 0.3 }}
          >
            <span className="text-[#D7E2EA] font-bold uppercase tracking-[0.2em] text-sm flex items-center gap-2">
              View Project <span className="text-lg">→</span>
            </span>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}

// ── Section Title Reveal ────────────────────────────────────────────
function TitleReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: false, margin: '-60px' });

  return (
    <div ref={ref} className="w-full mb-16 sm:mb-20 md:mb-28">
      <motion.div
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: 1 } : {}}
        transition={{ duration: 0.5 }}
      >
        <span className="text-[#D7E2EA]/30 font-mono text-sm tracking-[0.3em] block mb-2">03</span>
      </motion.div>
      <div className="overflow-hidden">
        <motion.h2
          className="hero-heading font-black uppercase text-center text-[clamp(3rem,12vw,160px)] leading-none"
          initial={{ y: '100%' }}
          animate={inView ? { y: '0%' } : {}}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
        >
          Projects
        </motion.h2>
      </div>
    </div>
  );
}

export function ProjectsSection() {
  return (
    <section
      id="projects"
      role="region"
      aria-label="Projects"
      className="bg-[#0C0C0C] rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] -mt-10 sm:-mt-12 md:-mt-14 relative z-20 px-5 sm:px-8 md:px-10 py-20 sm:py-24 md:py-32"
    >
      <div className="max-w-7xl mx-auto w-full">
        <TitleReveal />

        <div className="w-full relative mt-10">
          {projects.map((project, i) => (
            <ProjectCard 
              key={project.id} 
              project={project} 
              index={i} 
              totalCards={projects.length} 
            />
          ))}
        </div>
      </div>
    </section>
  );
}
