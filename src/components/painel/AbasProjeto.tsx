'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function AbasProjeto({ projetoId }: { projetoId: string }) {
  const pathname = usePathname();
  const abas = [
    { href: `/painel/${projetoId}/legenda`, rotulo: 'Legenda' },
    { href: `/painel/${projetoId}/lower-third`, rotulo: 'Lower Third' },
    { href: `/painel/${projetoId}/ticker`, rotulo: 'Ticker' },
    { href: `/painel/${projetoId}/bug-ao-vivo`, rotulo: 'Ao Vivo' },
    { href: `/painel/${projetoId}/saida`, rotulo: 'Saída' },
  ];

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="mx-auto flex max-w-3xl">
        {abas.map((aba) => {
          const ativa = pathname === aba.href;
          return (
            <Link
              key={aba.href}
              href={aba.href}
              className={`flex-1 py-3 text-center text-xs font-medium transition-colors ${
                ativa ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {aba.rotulo}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
