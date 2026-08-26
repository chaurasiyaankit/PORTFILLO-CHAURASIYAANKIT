import { useRef } from 'react';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import { AbstractVisual } from '../ui/AbstractVisual';

// ── Line Reveal — each line animates in on scroll ───────────────────
function RevealLine({ children, delay = 0, className = '' }: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: false, margin: '-60px' });

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.div
        initial={{ y: '110%', opacity: 0 }}
        animate={inView ? { y: '0%', opacity: 1 } : {}}
        transition={{
          duration: 0.8,
          delay,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}

// ── Paragraph Fade — subtle fade + slide ────────────────────────────
function FadeParagraph({ children, delay = 0, className = '' }: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: false, margin: '-40px' });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay, ease: [0.25, 0.1, 0.25, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ── Stat Counter ────────────────────────────────────────────────────
function StatItem({ value, label, delay }: { value: string; label: string; delay: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: false, margin: '-40px' });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col items-start"
    >
      <span className="text-[#D7E2EA] font-black text-3xl md:text-4xl lg:text-5xl">{value}</span>
      <span className="text-[#D7E2EA]/40 text-xs font-bold tracking-[0.15em] uppercase mt-1">{label}</span>
    </motion.div>
  );
}

// ── About Section ───────────────────────────────────────────────────
export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);

  // Parallax for visual elements
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const visualY = useTransform(scrollYProgress, [0, 1], [60, -60]);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative min-h-screen flex flex-col px-6 md:px-12 lg:px-16 pt-24 pb-12 overflow-hidden bg-[#0C0C0C]"
    >
      {/* Animated Border Line from the Bottom */}
      <motion.div 
        initial={{ clipPath: 'inset(100% 0 0 0)' }}
        whileInView={{ clipPath: 'inset(0% 0 0 0)' }}
        viewport={{ once: false, margin: "100px" }}
        transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 border-t-[4px] border-l-[4px] border-r-[4px] border-[#D7E2EA] rounded-t-[3rem] md:rounded-t-[4rem] pointer-events-none z-0"
      />

      {/* Subtle glowing separator */}
      <motion.div 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: false, margin: "100px" }}
        transition={{ duration: 1, delay: 0.8 }}
        className="absolute top-0 left-0 w-full h-[30px] bg-gradient-to-b from-[#D7E2EA]/10 to-transparent pointer-events-none z-0" 
      />

      {/* Section Number + Title */}
      <div className="mb-6 sm:mb-10 relative z-20">
        <RevealLine delay={0}>
          <span className="text-[#D7E2EA]/30 font-mono text-sm tracking-[0.3em] block mb-2">01</span>
        </RevealLine>
        <RevealLine delay={0.05}>
          <h2 className="text-[#D7E2EA] font-black uppercase text-center text-[clamp(3rem,12vw,160px)] leading-none">
            ABOUT ME
          </h2>
        </RevealLine>
      </div>

      <div className="w-full mx-auto flex flex-col lg:flex-row gap-10 lg:gap-8 items-start relative z-10 pt-4">
        
        {/* Left Column: Typography (65%) */}
        <div className="flex flex-col justify-start order-2 lg:order-1 pb-10 lg:w-[65%]">
          
          {/* Main Headline — progressive line reveal */}
          <div className="mb-8">
            <RevealLine delay={0.1}>
              <h3 className="font-black uppercase tracking-tight leading-[0.9] text-[clamp(3rem,6vw,5.5rem)] text-[#D7E2EA]">
                I BUILD FAST,
              </h3>
            </RevealLine>
            <RevealLine delay={0.18}>
              <h3 className="font-black uppercase tracking-tight leading-[0.9] text-[clamp(3rem,6vw,5.5rem)] text-transparent bg-clip-text bg-gradient-to-b from-[#D7E2EA] to-[#646973]">
                SCALABLE
              </h3>
            </RevealLine>
            <RevealLine delay={0.26}>
              <h3 className="font-black uppercase tracking-tight leading-[0.9] text-[clamp(3rem,6vw,5.5rem)] text-[#D7E2EA]">
                DIGITAL
              </h3>
            </RevealLine>
            <RevealLine delay={0.34}>
              <h3 className="font-black uppercase tracking-tight leading-[0.9] text-[clamp(3rem,6vw,5.5rem)] text-[#D7E2EA]">
                EXPERIENCES.
              </h3>
            </RevealLine>
          </div>

          {/* Intro paragraphs */}
          <FadeParagraph delay={0.4}>
            <p className="text-[#D7E2EA]/80 font-medium leading-relaxed text-base md:text-lg lg:text-xl mb-4 max-w-3xl">
              I'm an engineering student and developer who enjoys turning ideas into real, working products. I like building things from the ground up, experimenting with new technologies, and finding practical solutions to real-world problems.
            </p>
          </FadeParagraph>
          <FadeParagraph delay={0.5}>
            <p className="text-[#D7E2EA]/80 font-medium leading-relaxed text-base md:text-lg lg:text-xl mb-10 max-w-3xl">
              My interests span <strong className="text-[#D7E2EA]">software development, web technologies, AI/ML, automation, and intelligent applications</strong>. I enjoy learning how things work, breaking complex problems into smaller pieces, and continuously improving what I build.
            </p>
          </FadeParagraph>

          {/* Stats Row */}
          <div className="flex gap-10 md:gap-16 mb-12">
            <StatItem value="3+" label="Years Learning" delay={0.5} />
            <StatItem value="15+" label="Projects" delay={0.6} />
            <StatItem value="5+" label="Technologies" delay={0.7} />
          </div>

          {/* Lower Content Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-10 xl:gap-6 w-full mt-2">
            
            {/* WHAT I DO */}
            <div>
              <FadeParagraph delay={0.3}>
                <h4 className="text-[#D7E2EA]/50 font-bold tracking-[0.2em] uppercase text-sm md:text-base mb-6 border-l-2 border-[#D7E2EA]/20 pl-4">
                  WHAT I DO
                </h4>
                
                <div className="flex flex-col gap-6 mb-6 pl-4">
                  {[
                    { title: 'BUILD', desc: 'Web applications, software products, and practical digital solutions.' },
                    { title: 'EXPLORE', desc: 'AI/ML, RAG systems, automation, APIs, cloud technologies, and emerging tools.' },
                    { title: 'SOLVE', desc: 'Real-world problems by combining engineering, creativity, and technology.' },
                  ].map((item, i) => (
                    <FadeParagraph key={item.title} delay={0.35 + i * 0.08}>
                      <div>
                        <strong className="text-[#D7E2EA] text-lg md:text-xl block mb-1">{item.title}</strong>
                        <span className="text-[#D7E2EA]/70 text-base md:text-lg">{item.desc}</span>
                      </div>
                    </FadeParagraph>
                  ))}
                </div>
              </FadeParagraph>
            </div>

            {/* MY APPROACH + CURRENTLY */}
            <div className="flex flex-col gap-8">
              <FadeParagraph delay={0.4}>
                <h4 className="text-[#D7E2EA]/50 font-bold tracking-[0.2em] uppercase text-sm md:text-base mb-6 border-l-2 border-[#D7E2EA]/20 pl-4">
                  MY APPROACH
                </h4>
                <div className="pl-4">
                  <p className="text-[#D7E2EA]/80 font-medium leading-relaxed text-base md:text-lg lg:text-xl mb-4 max-w-3xl">
                    I don't want to build technology just for the sake of building it.
                  </p>
                  <p className="text-[#D7E2EA] font-bold text-lg md:text-xl lg:text-2xl mb-4 max-w-3xl">
                    I want to build things that are useful, scalable, and meaningful.
                  </p>
                  <p className="text-[#D7E2EA]/80 font-medium leading-relaxed text-base md:text-lg lg:text-xl max-w-3xl">
                    Every project is an opportunity to learn something new, experiment with an idea, and turn it into something people can actually use.
                  </p>
                </div>
              </FadeParagraph>
              
              <FadeParagraph delay={0.5}>
                <h4 className="text-[#D7E2EA]/50 font-bold tracking-[0.2em] uppercase text-sm md:text-base mb-6 border-l-2 border-[#D7E2EA]/20 pl-4">
                  CURRENTLY
                </h4>
                <div className="pl-4">
                  <p className="text-[#D7E2EA]/90 font-bold text-base md:text-lg lg:text-xl mb-3">
                    Learning <span className="text-[#D7E2EA]/30 mx-2">→</span> Building <span className="text-[#D7E2EA]/30 mx-2">→</span> Experimenting <span className="text-[#D7E2EA]/30 mx-2">→</span> Improving
                  </p>
                  <p className="text-[#D7E2EA]/70 font-medium italic text-base md:text-lg">
                    Always curious. Always building.
                  </p>
                </div>
              </FadeParagraph>
            </div>
          </div>
        </div>

        {/* Right Column: Abstract Visual (35%) with parallax */}
        <div className="w-full h-[50vh] min-h-[400px] lg:h-full lg:min-h-[600px] order-1 lg:order-2 relative mt-10 lg:mt-0 lg:w-[35%]">
          <motion.div style={{ y: visualY }} className="w-full h-full">
            <AbstractVisual />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
