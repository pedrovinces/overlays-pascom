import type { ReactNode } from 'react';
import { BarraSuperior } from '@/components/painel/BarraSuperior';

export default function PainelLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <BarraSuperior />
      <main className="mx-auto max-w-3xl px-4 pb-24 pt-5 sm:px-6">{children}</main>
    </div>
  );
}
