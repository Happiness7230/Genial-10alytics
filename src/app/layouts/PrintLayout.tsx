import type { ReactNode } from 'react';
import { Outlet } from 'react-router-dom';

export function PrintLayout({ children }: { children?: ReactNode | undefined }) {
  return (
    <div className="min-h-dvh bg-white p-6 text-[#0E0E11] print:p-0">
      <div className="mx-auto max-w-4xl">{children ?? <Outlet />}</div>
    </div>
  );
}
