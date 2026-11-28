import type { Transition, Variants } from 'motion/react';

/**
 * Motion duration tokens in seconds (for Motion/Framer) and milliseconds (for CSS/timers).
 */
export const DURATION_MS = {
  instant: 80,
  fast: 120,
  base: 180,
  slow: 280,
  page: 360,
} as const;

export const DURATION_S = {
  instant: DURATION_MS.instant / 1000,
  fast: DURATION_MS.fast / 1000,
  base: DURATION_MS.base / 1000,
  slow: DURATION_MS.slow / 1000,
  page: DURATION_MS.page / 1000,
} as const;

export const EXIT_DURATION_RATIO = 0.7;

export function exitDuration(enterSeconds: number): number {
  return Number((enterSeconds * EXIT_DURATION_RATIO).toFixed(3));
}

export const EASING = {
  out: [0.16, 1, 0.3, 1] as const,
  in: [0.7, 0, 0.84, 0] as const,
  inOut: [0.65, 0, 0.35, 1] as const,
};

export const SPRING = {
  layout: {
    type: 'spring' as const,
    stiffness: 400,
    damping: 30,
    mass: 1,
  },
  snappy: {
    type: 'spring' as const,
    stiffness: 500,
    damping: 34,
    mass: 0.8,
  },
} satisfies Record<string, Transition>;

export const STAGGER = {
  stepSeconds: 0.024,
  maxItems: 8,
} as const;

export function staggerDelay(index: number, reducedMotion = false): number {
  if (reducedMotion || index <= 0) return 0;
  return Math.min(index, STAGGER.maxItems) * STAGGER.stepSeconds;
}

export function createOverlayBackdropVariants(reducedMotion: boolean): Variants {
  return {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: reducedMotion ? DURATION_S.instant : DURATION_S.fast,
        ease: EASING.out,
      },
    },
    exit: {
      opacity: 0,
      transition: {
        duration: reducedMotion ? DURATION_S.instant : exitDuration(DURATION_S.fast),
        ease: EASING.in,
      },
    },
  };
}

export function createOverlayPanelVariants(reducedMotion: boolean): Variants {
  if (reducedMotion) {
    return {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: { duration: DURATION_S.instant },
      },
      exit: {
        opacity: 0,
        transition: { duration: DURATION_S.instant },
      },
    };
  }

  return {
    hidden: {
      opacity: 0,
      y: 8,
      scale: 0.98,
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: DURATION_S.base,
        ease: EASING.out,
        delay: 0.04, // Choreography: backdrop fades first, panel follows 40ms later
      },
    },
    exit: {
      opacity: 0,
      y: 4,
      scale: 0.98,
      transition: {
        duration: exitDuration(DURATION_S.base),
        ease: EASING.in,
      },
    },
  };
}

export function createListItemVariants(reducedMotion: boolean): Variants {
  return {
    hidden: reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 },
    visible: (index: unknown) => ({
      opacity: 1,
      y: 0,
      transition: {
        duration: reducedMotion ? DURATION_S.instant : DURATION_S.base,
        ease: EASING.out,
        delay: staggerDelay(typeof index === 'number' ? index : 0, reducedMotion),
      },
    }),
    exit: {
      opacity: 0,
      transition: {
        duration: reducedMotion ? DURATION_S.instant : exitDuration(DURATION_S.fast),
        ease: EASING.in,
      },
    },
  };
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }
  if (document.documentElement.dataset.reducedMotion === 'true') {
    return true;
  }
  if (typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * LazyMotion feature loader to keep initial JS bundle lean.
 */
export const loadMotionFeatures = () =>
  import('motion/react').then((mod) => mod.domMax);
