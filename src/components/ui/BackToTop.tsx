import { ArrowUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import { IconButton } from '@/components/ui/IconButton';
import { cn } from '@/lib/cn';
import { prefersReducedMotion } from '@/lib/motion';

export interface BackToTopProps {
  thresholdPx?: number | undefined;
  className?: string | undefined;
}

export function BackToTop({ thresholdPx = 360, className }: BackToTopProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > thresholdPx);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, [thresholdPx]);

  if (!visible) return null;

  return (
    <IconButton
      aria-label="Back to top"
      variant="secondary"
      size="md"
      onClick={() => {
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        });
      }}
      className={cn('fixed bottom-6 end-6 z-40 rounded-full shadow-e3', className)}
    >
      <ArrowUp className="h-4 w-4" />
    </IconButton>
  );
}
