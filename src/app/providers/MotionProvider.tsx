import { domMax, LazyMotion, MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';
import { useTheme } from '@/hooks/useTheme';

export function MotionProvider({ children }: { children: ReactNode }) {
  const { preferences } = useTheme();

  const reducedMotionSetting =
    preferences.reducedMotion === 'reduce'
      ? 'always'
      : preferences.reducedMotion === 'no-preference'
        ? 'never'
        : 'user';

  return (
    <MotionConfig reducedMotion={reducedMotionSetting}>
      <LazyMotion features={domMax} strict>
        {children}
      </LazyMotion>
    </MotionConfig>
  );
}
