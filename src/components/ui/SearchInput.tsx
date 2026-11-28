import { Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Input, type InputProps } from '@/components/ui/Input';
import { Kbd } from '@/components/ui/Kbd';
import { Spinner } from '@/components/ui/Spinner';
import { useDebouncedCallback } from '@/hooks/useDebouncedCallback';

export interface SearchInputProps extends Omit<InputProps, 'type' | 'onChange'> {
  value?: string;
  defaultValue?: string;
  onSearchChange?: (debouncedValue: string) => void;
  onImmediateChange?: (value: string) => void;
  debounceMs?: number;
  loading?: boolean;
  shortcutHint?: string | null;
  enableSlashShortcut?: boolean;
}

export function SearchInput({
  value,
  defaultValue = '',
  onSearchChange,
  onImmediateChange,
  debounceMs = 250,
  loading = false,
  shortcutHint = '/',
  enableSlashShortcut = false,
  placeholder = 'Search...',
  ...props
}: SearchInputProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [focused, setFocused] = useState(false);
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const current = value ?? uncontrolled;

  const { run: debouncedEmit } = useDebouncedCallback((next: string) => {
    onSearchChange?.(next);
  }, debounceMs);

  useEffect(() => {
    if (!enableSlashShortcut) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      const tag = typeof target?.tagName === 'string' ? target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }
      event.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [enableSlashShortcut]);

  const showHint = Boolean(shortcutHint) && !focused && current.length === 0 && !loading;

  return (
    <Input
      ref={inputRef}
      type="search"
      value={current}
      clearable
      placeholder={placeholder}
      prefix={<Search className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />}
      suffix={
        loading ? (
          <Spinner size="xs" label="Searching" />
        ) : showHint ? (
          <Kbd>{shortcutHint}</Kbd>
        ) : undefined
      }
      onFocus={(e) => {
        setFocused(true);
        props.onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        props.onBlur?.(e);
      }}
      onClear={() => {
        if (value === undefined) setUncontrolled('');
        onImmediateChange?.('');
        onSearchChange?.('');
      }}
      onChange={(event) => {
        const next = event.target.value;
        if (value === undefined) setUncontrolled(next);
        onImmediateChange?.(next);
        debouncedEmit(next);
      }}
      {...props}
    />
  );
}
