import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, useSpring, useMotionValue } from 'framer-motion';

type CursorVariant = 'default' | 'nav' | 'project' | 'button' | 'image' | 'text';

interface CursorState {
  variant: CursorVariant;
  label?: string;
}

const SPRING = { stiffness: 500, damping: 35, mass: 0.3 };

export function CustomCursor() {
  const [state, setState] = useState<CursorState>({ variant: 'default' });
  const [visible, setVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const cursorX = useMotionValue(0);
  const cursorY = useMotionValue(0);
  const springX = useSpring(cursorX, SPRING);
  const springY = useSpring(cursorY, SPRING);
  const rafRef = useRef<number>(0);

  // Detect mobile / touch
  useEffect(() => {
    const mql = window.matchMedia('(pointer: fine)');
    setIsMobile(!mql.matches);
    const handler = (e: MediaQueryListEvent) => setIsMobile(!e.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, []);

  // Track mouse position
  useEffect(() => {
    if (isMobile) return;

    const onMove = (e: MouseEvent) => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        cursorX.set(e.clientX);
        cursorY.set(e.clientY);
      });
    };

    const onEnter = () => setVisible(true);
    const onLeave = () => setVisible(false);

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseenter', onEnter);
    document.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseenter', onEnter);
      document.removeEventListener('mouseleave', onLeave);
      cancelAnimationFrame(rafRef.current);
    };
  }, [isMobile, cursorX, cursorY]);

  // Watch for data-cursor attributes on hovered elements
  const findCursorData = useCallback((target: HTMLElement): CursorState => {
    const el = target.closest<HTMLElement>('[data-cursor]');
    if (!el) return { variant: 'default' };
    const variant = (el.dataset.cursor || 'default') as CursorVariant;
    const label = el.dataset.cursorLabel;
    return { variant, label };
  }, []);

  useEffect(() => {
    if (isMobile) return;

    const onOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      setState(findCursorData(target));
    };

    document.addEventListener('mouseover', onOver, { passive: true });
    return () => document.removeEventListener('mouseover', onOver);
  }, [isMobile, findCursorData]);

  // Reduced motion
  const [prefersReduced, setPrefersReduced] = useState(false);
  useEffect(() => {
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReduced(mql.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReduced(e.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, []);

  if (isMobile || prefersReduced) return null;

  const { variant, label } = state;

  // Size + content per variant
  const getSize = () => {
    switch (variant) {
      case 'nav': return 48;
      case 'project': return 80;
      case 'button': return 56;
      case 'image': return 80;
      case 'text': return 6;
      default: return 10;
    }
  };

  const getLabel = () => {
    if (label) return label;
    switch (variant) {
      case 'project': return 'VIEW';
      case 'button': return '→';
      case 'image': return 'EXPLORE';
      default: return null;
    }
  };

  const size = getSize();
  const cursorLabel = getLabel();
  const hasLabel = !!cursorLabel;

  return (
    <>
      {/* Hide default cursor globally */}
      <style>{`
        * { cursor: none !important; }
      `}</style>

      {/* Small trailing dot */}
      <motion.div
        className="fixed top-0 left-0 pointer-events-none z-[9999]"
        style={{
          x: springX,
          y: springY,
          translateX: '-50%',
          translateY: '-50%',
        }}
      >
        <motion.div
          animate={{
            width: size,
            height: size,
            opacity: visible ? 1 : 0,
          }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="rounded-full flex items-center justify-center"
          style={{
            background: hasLabel ? 'rgba(215, 226, 234, 0.12)' : '#D7E2EA',
            border: hasLabel ? '1px solid rgba(215, 226, 234, 0.3)' : 'none',
            backdropFilter: hasLabel ? 'blur(8px)' : 'none',
            mixBlendMode: hasLabel ? 'normal' : 'difference',
          }}
        >
          {hasLabel && (
            <motion.span
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="text-[#D7E2EA] font-bold uppercase tracking-[0.15em] select-none"
              style={{ fontSize: variant === 'button' ? 18 : 10 }}
            >
              {cursorLabel}
            </motion.span>
          )}
        </motion.div>
      </motion.div>
    </>
  );
}
