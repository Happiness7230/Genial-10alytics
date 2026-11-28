import { createContext, useContext } from 'react';

export interface ConfirmOptions {
  title: string;
  description: string;
  confirmLabel?: string | undefined;
  cancelLabel?: string | undefined;
  tone?: 'default' | 'danger' | undefined;
  /** When set, the user must type this exact phrase before confirming */
  confirmText?: string | undefined;
}

export type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>;

export const ConfirmContext = createContext<ConfirmFn | null>(null);

export function useConfirm(): ConfirmFn {
  const fn = useContext(ConfirmContext);
  if (!fn) {
    throw new Error('useConfirm must be used within a ConfirmProvider.');
  }
  return fn;
}
