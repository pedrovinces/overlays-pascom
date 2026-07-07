'use client';

import Link from 'next/link';

export function BarraSuperior() {
  async function sair() {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/login';
  }

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/painel" className="font-semibold text-slate-900">
          Overlays Pascom
        </Link>
        <button type="button" onClick={sair} className="text-sm text-slate-500 hover:text-slate-800">
          Sair
        </button>
      </div>
    </header>
  );
}
