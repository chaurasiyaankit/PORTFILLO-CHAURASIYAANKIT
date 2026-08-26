import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// ── Portrait image paths ─────────────────────────────────────────────
const PORTRAITS = {
  default: '/frames-all/frame_001.webp',
  left: '/frames-all/frame_020.webp',
  center: '/frames-goggles/frame_002.webp',
  right: '/frames-all/frame_045.webp',
} as const;

type PortraitState = 'default' | 'left' | 'center' | 'right';

// ── Cinematic transition config ──────────────────────────────────────
const TRANSITION_DURATION = 3;
const CUBIC_EASE: [number, number, number, number] = [0.4, 0.0, 0.2, 1];

// Subtle horizontal shift per state (px)
const SHIFT_X: Record<PortraitState, number> = {
  default: 0,
  left: -8,
  center: 0,
  right: 8,
};

// Debounce delay to prevent rapid state switching from mouse jitter (ms)
const DEBOUNCE_MS = 180;

interface AnimatedPortraitProps {
  className?: string;
}

export function AnimatedPortrait({ className = '' }: AnimatedPortraitProps) {
  const [activeState, setActiveState] = useState<PortraitState>('default');
  const [imagesLoaded, setImagesLoaded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastZone = useRef<PortraitState>('default');

  // ── 1. Preload all images on mount ─────────────────────────────────
  useEffect(() => {
    let mounted = true;

    const preload = async () => {
      const promises = Object.values(PORTRAITS).map(
        (src) =>
          new Promise<void>((resolve) => {
            const img = new Image();
            img.src = src;
            img.onload = () => resolve();
            img.onerror = () => resolve();
          })
      );
      await Promise.all(promises);
      if (mounted) setImagesLoaded(true);
    };

    preload();
    return () => {
      mounted = false;
    };
  }, []);

  // ── 2. Helpers ─────────────────────────────────────────────────────
  const getHeroSection = useCallback((): HTMLElement | null => {
    return containerRef.current?.closest('section') ?? null;
  }, []);

  const getZone = useCallback(
    (clientX: number, sectionRect: DOMRect): PortraitState => {
      const relX = (clientX - sectionRect.left) / sectionRect.width;
      if (relX < 0.33) return 'left';
      if (relX > 0.66) return 'right';
      return 'center';
    },
    []
  );

  const changeState = useCallback((newState: PortraitState) => {
    if (newState === lastZone.current) return;
    lastZone.current = newState;

    if (debounceTimer.current) clearTimeout(debounceTimer.current);

    if (newState === 'default') {
      // Immediate return to default (no debounce needed)
      setActiveState('default');
    } else {
      debounceTimer.current = setTimeout(() => {
        setActiveState(newState);
      }, DEBOUNCE_MS);
    }
  }, []);

  // ── 3. Mouse interaction (desktop) ─────────────────────────────────
  //    Uses window-level mousemove so pointer-events layering can't
  //    block the event from reaching us.
  useEffect(() => {
    if (!imagesLoaded) return;

    const handleMouseMove = (e: MouseEvent) => {
      const section = getHeroSection();
      if (!section) return;

      const rect = section.getBoundingClientRect();
      const inSection =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;

      if (inSection) {
        changeState(getZone(e.clientX, rect));
      } else if (lastZone.current !== 'default') {
        // Mouse left the hero section
        lastZone.current = 'default';
        if (debounceTimer.current) clearTimeout(debounceTimer.current);
        setActiveState('default');
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [imagesLoaded, getHeroSection, getZone, changeState]);

  // ── 4. Touch interaction (mobile) ──────────────────────────────────
  //    Also window-level so taps anywhere in the hero section work,
  //    not just over the portrait container.
  useEffect(() => {
    if (!imagesLoaded) return;

    const handleTouchStart = (e: TouchEvent) => {
      const section = getHeroSection();
      if (!section) return;

      const touch = e.touches[0];
      const rect = section.getBoundingClientRect();
      const inSection =
        touch.clientX >= rect.left &&
        touch.clientX <= rect.right &&
        touch.clientY >= rect.top &&
        touch.clientY <= rect.bottom;

      if (!inSection) return;

      const zone = getZone(touch.clientX, rect);

      // Toggle: tap same zone → default
      if (zone === lastZone.current && zone !== 'default') {
        lastZone.current = 'default';
        setActiveState('default');
      } else {
        lastZone.current = zone;
        setActiveState(zone);
      }
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: true });

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
    };
  }, [imagesLoaded, getHeroSection, getZone]);

  // ── 5. Loading state ──────────────────────────────────────────────
  if (!imagesLoaded) {
    return (
      <div className={`relative ${className}`}>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-[#D7E2EA] border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  // ── 6. Render ─────────────────────────────────────────────────────
  const currentSrc = PORTRAITS[activeState];

  return (
    <div
      ref={containerRef}
      className={`relative ${className}`}
      style={{ cursor: 'default' }}
    >
      {/* Hidden base image for natural sizing */}
      <img
        src={PORTRAITS.default}
        alt=""
        className="w-full h-full object-contain select-none pointer-events-none"
        style={{ display: 'block', visibility: 'hidden' }}
        draggable={false}
      />

      {/* Active portrait layer with crossfade */}
      <AnimatePresence mode="sync">
        <motion.img
          key={activeState}
          src={currentSrc}
          alt="Ankit portrait"
          draggable={false}
          className="absolute inset-0 w-full h-full object-contain select-none pointer-events-none"
          style={{ display: 'block' }}
          initial={{
            opacity: 0,
            x: SHIFT_X[activeState] * 2,
          }}
          animate={{
            opacity: 1,
            x: SHIFT_X[activeState],
          }}
          exit={{
            opacity: 0,
            x: 0,
          }}
          transition={{
            opacity: {
              duration: TRANSITION_DURATION,
              ease: CUBIC_EASE,
            },
            x: {
              duration: TRANSITION_DURATION * 1.1,
              ease: CUBIC_EASE,
            },
          }}
        />
      </AnimatePresence>
    </div>
  );
}
