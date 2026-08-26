import { useState, useRef, useEffect } from 'react';
import { motion, useScroll, useTransform, useSpring, useMotionValue } from 'framer-motion';
import { AnimatedPortrait } from '../ui/AnimatedPortrait';

// ── Reduced-motion hook ─────────────────────────────────────────────
function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mql.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, []);
  return reduced;
}

// ── Per-character directional hover scaling ────────────────────────
function HeroChar({ char, charIndex }: { char: string; charIndex: number }) {
  const reduced = usePrefersReducedMotion();
  const [hoverState, setHoverState] = useState<'none' | 'left' | 'right'>('none');
  const ref = useRef<HTMLSpanElement>(null);
  const hasInteracted = useRef(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLSpanElement>) => {
    if (reduced || !ref.current) return;
    hasInteracted.current = true;
    const rect = ref.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const center = rect.width / 2;

    if (clickX < center) {
      setHoverState('left');
    } else {
      setHoverState('right');
    }
  };

  const handleMouseLeave = () => {
    setHoverState('none');
  };

  const isHovered = hoverState !== 'none';
  const targetScaleY = isHovered ? 3 : 1;
  
  // To stretch exclusively UP (bottom anchors), we translate Y by -100% with scaleY: 3
  // To stretch exclusively DOWN (top anchors), we translate Y by 100% with scaleY: 3
  const targetY = hoverState === 'left' ? '-100%' : hoverState === 'right' ? '100%' : 0;

  return (
    <motion.span
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="inline-block cursor-pointer hero-heading relative"
      initial={{ opacity: 0, y: 60, scaleY: 1 }}
      animate={{ opacity: 1, y: targetY, scaleY: targetScaleY }}
      transition={{
        scaleY: { type: 'spring', stiffness: 500, damping: 15, mass: 0.5 },
        y: { 
          type: hasInteracted.current ? 'spring' : 'tween',
          stiffness: 500, damping: 15, mass: 0.5,
          duration: 1, 
          ease: [0.22, 1, 0.36, 1],
          delay: hasInteracted.current ? 0 : 0.3 + charIndex * 0.04
        },
        opacity: { duration: 0.8, delay: 0.3 + charIndex * 0.04, ease: [0.22, 1, 0.36, 1] }
      }}
      style={{ originX: 0.5, originY: 0.5, zIndex: isHovered ? 10 : 0 }}
    >
      {char}
    </motion.span>
  );
}

// ── Mobile Hamburger Menu ───────────────────────────────────────────
function MobileMenu() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="md:hidden flex flex-col justify-center items-center gap-1.5 w-10 h-10 z-50 focus-visible:ring-2 focus-visible:ring-[#D7E2EA] outline-none rounded"
        aria-label={isOpen ? 'Close menu' : 'Open menu'}
        data-cursor="button"
      >
        <span className={`block w-6 h-0.5 bg-[#D7E2EA] transition-all duration-300 ${isOpen ? 'rotate-45 translate-y-2' : ''}`} />
        <span className={`block w-6 h-0.5 bg-[#D7E2EA] transition-all duration-300 ${isOpen ? 'opacity-0' : ''}`} />
        <span className={`block w-6 h-0.5 bg-[#D7E2EA] transition-all duration-300 ${isOpen ? '-rotate-45 -translate-y-2' : ''}`} />
      </button>

      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-[#0C0C0C]/95 backdrop-blur-sm z-40 flex flex-col items-center justify-center gap-10 md:hidden"
        >
          {['About', 'Skills', 'Projects', 'Contact'].map((item, i) => (
            <motion.a
              key={item}
              href={`#${item.toLowerCase()}`}
              onClick={() => setIsOpen(false)}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="text-[#D7E2EA] font-black uppercase tracking-widest text-3xl hover:text-white focus-visible:ring-2 focus-visible:ring-[#D7E2EA] outline-none transition-colors"
              data-cursor="nav"
            >
              {item}
            </motion.a>
          ))}
        </motion.div>
      )}
    </>
  );
}

// ── Nav Link with underline animation ───────────────────────────────
function NavLink({ item }: { item: string }) {
  return (
    <a
      href={`#${item.toLowerCase()}`}
      className="group relative text-[#D7E2EA] font-medium uppercase tracking-wider text-sm md:text-lg lg:text-[1.4rem] transition-opacity duration-200 focus-visible:ring-2 focus-visible:ring-[#D7E2EA] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C0C0C] outline-none rounded-sm"
      data-cursor="nav"
      onClick={(e) => {
        e.preventDefault();
        document.getElementById(item.toLowerCase())?.scrollIntoView({ behavior: 'smooth' });
      }}
    >
      <span className="relative">
        {item}
        <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-[#D7E2EA] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:w-full" />
      </span>
    </a>
  );
}

// ── Hero Section ────────────────────────────────────────────────────
export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const mouseX = useRef(0);
  const mouseY = useRef(0);
  const reduced = usePrefersReducedMotion();

  // Track mouse for character interaction
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      mouseX.current = e.clientX;
      mouseY.current = e.clientY;
    };
    window.addEventListener('mousemove', handler, { passive: true });
    return () => window.removeEventListener('mousemove', handler);
  }, []);

  // Scroll-based parallax
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const textY = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : 120]);
  const textScale = useTransform(scrollYProgress, [0, 1], [1, reduced ? 1 : 0.92]);
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : 60]);
  const overlayOpacity = useTransform(scrollYProgress, [0, 0.6], [0, 0.4]);

  const smoothTextY = useSpring(textY, { stiffness: 80, damping: 20 });
  const smoothTextScale = useSpring(textScale, { stiffness: 80, damping: 20 });
  const smoothPortraitY = useSpring(portraitY, { stiffness: 60, damping: 20 });

  // Subtle cursor-follow glow
  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);

  useEffect(() => {
    if (reduced) return;
    const handler = (e: MouseEvent) => {
      glowX.set((e.clientX / window.innerWidth) * 100);
      glowY.set((e.clientY / window.innerHeight) * 100);
    };
    window.addEventListener('mousemove', handler, { passive: true });
    return () => window.removeEventListener('mousemove', handler);
  }, [reduced, glowX, glowY]);

  return (
    <section
      ref={sectionRef}
      className="h-screen flex flex-col overflow-x-clip overflow-y-clip relative w-full"
      aria-label="Hero introduction"
    >
      {/* Subtle cursor-following ambient light */}
      <motion.div
        className="absolute inset-0 pointer-events-none z-0 opacity-30"
        style={{
          background: `radial-gradient(circle at ${glowX.get()}% ${glowY.get()}%, rgba(215,226,234,0.04) 0%, transparent 60%)`,
        }}
      />

      {/* Scroll-fade overlay */}
      <motion.div
        className="absolute inset-0 bg-[#0C0C0C] pointer-events-none z-20"
        style={{ opacity: overlayOpacity }}
      />

      {/* Navbar */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        className="w-full relative z-30"
      >
        <nav className="flex justify-between items-center px-6 md:px-12 lg:px-16 pt-6 md:pt-8 w-full" aria-label="Main navigation">
          <div className="hidden md:flex justify-between items-center w-full" data-cursor="nav">
            {['About', 'Skills', 'Projects', 'Contact'].map((item) => (
              <NavLink key={item} item={item} />
            ))}
          </div>
          <MobileMenu />
        </nav>
      </motion.div>

      {/* Heading — BEHIND portrait (z-0) with scroll parallax */}
      <div className="flex-1 flex flex-col justify-center w-full px-6 md:px-12 lg:px-16 relative z-0 pointer-events-none">
        <motion.div
          style={{ y: smoothTextY, scale: smoothTextScale }}
          className="w-full"
        >
          <h1
            aria-label="Hi, I'm Ankit"
            className="font-black uppercase tracking-tight leading-none text-[5.5vw] sm:text-[7.5vw] md:text-[9.8vw] lg:text-[11.8vw] text-left mt-6 sm:mt-4 md:-mt-10 whitespace-nowrap pointer-events-auto"
          >
            {Array.from("HI, I'M ANKIT").map((char, i) =>
              char === ' ' ? (
                <span key={i} className="inline-block" style={{ width: '0.25em' }} aria-hidden="true" />
              ) : (
                <HeroChar key={i} char={char} charIndex={i} />
              )
            )}
          </h1>
        </motion.div>
      </div>

      {/* Animated Portrait — IN FRONT of text (z-10) with scroll parallax */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 z-10 overflow-hidden pointer-events-none"
      >
        <motion.div
          style={{ y: smoothPortraitY }}
          className="absolute bottom-0 right-0 flex items-end justify-end pointer-events-none h-full w-full"
        >
          <div
            className="absolute bottom-0 right-0 lg:right-4 flex items-end justify-end"
            style={{ height: '92%', width: '38%' }}
            role="img"
            aria-label="Interactive portrait of Ankit"
          >
            <AnimatedPortrait className="h-full w-auto max-w-full overflow-hidden" />
          </div>
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 1.2, ease: [0.22, 1, 0.36, 1] }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30"
      >
        <a
          href="#about"
          className="flex flex-col items-center gap-3 text-[#D7E2EA]/50 hover:text-[#D7E2EA] transition-colors focus-visible:ring-2 focus-visible:ring-[#D7E2EA] outline-none rounded-full p-2"
          aria-label="Scroll down to About section"
          data-cursor="button"
          onClick={(e) => {
            e.preventDefault();
            document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
          }}
        >
          <span className="text-[10px] font-bold uppercase tracking-[0.25em]">Scroll</span>
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            className="w-5 h-8 border border-current rounded-full flex justify-center pt-1.5 opacity-60"
          >
            <div className="w-0.5 h-1.5 bg-current rounded-full" />
          </motion.div>
        </a>
      </motion.div>
    </section>
  );
}
