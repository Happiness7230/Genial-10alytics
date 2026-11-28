import { Check, Copy } from 'lucide-react';
import { AnimatePresence, m } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Button, type ButtonSize, type ButtonVariant } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { DURATION_S } from '@/lib/motion';

export interface CopyButtonProps {
  value: string;
  label?: string;
  copiedLabel?: string;
  ariaLabel?: string;
  variant?: Exclude<ButtonVariant, 'link'>;
  size?: ButtonSize;
  className?: string;
  onCopy?: () => void;
}

export function CopyButton({
  value,
  label,
  copiedLabel = 'Copied',
  ariaLabel = 'Copy to clipboard',
  variant = 'outline',
  size = 'sm',
  className,
  onCopy,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      onCopy?.();
      if (timerRef.current !== null) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        setCopied(false);
      }, 1500);
    } catch {
      // Clipboard API unavailable (e.g. insecure context or denied permission)
    }
  }, [onCopy, value]);

  const icon = (
    <AnimatePresence mode="wait" initial={false}>
      {copied ? (
        <m.span
          key="check"
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.85 }}
          transition={{ duration: DURATION_S.fast }}
          className="inline-flex text-success-text"
        >
          <Check className="h-4 w-4" strokeWidth={1.75} />
        </m.span>
      ) : (
        <m.span
          key="copy"
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.85 }}
          transition={{ duration: DURATION_S.fast }}
          className="inline-flex"
        >
          <Copy className="h-4 w-4" strokeWidth={1.5} />
        </m.span>
      )}
    </AnimatePresence>
  );

  return (
    <>
      <span className="sr-only" aria-live="polite">
        {copied ? copiedLabel : ''}
      </span>
      {label ? (
        <Button
          variant={variant}
          size={size}
          leftIcon={icon}
          className={className}
          onClick={() => {
            void handleCopy();
          }}
        >
          {copied ? copiedLabel : label}
        </Button>
      ) : (
        <IconButton
          aria-label={copied ? copiedLabel : ariaLabel}
          variant={variant}
          size={size}
          className={className}
          onClick={() => {
            void handleCopy();
          }}
        >
          {icon}
        </IconButton>
      )}
    </>
  );
}
