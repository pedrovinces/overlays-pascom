'use client';

import Link from 'next/link';
import { useApi } from '@/hooks/useApi';
import type { ProjetoResumo } from '@/lib/overlay/types';

export function CabecalhoProjeto({ projetoId }: { projetoId: string }) {
  const { dados } = useApi<{ projeto: ProjetoResumo }>(`/api/projetos/${projetoId}`);

  return (
    <div className="flex items-center justify-between gap-3">
      <div>
        <Link href="/painel" className="text-xs font-medium uppercase tracking-wide text-slate-400 hover:text-slate-600">
          &larr; Celebrações
        </Link>
        <h1 className="text-lg font-semibold text-slate-900">{dados?.projeto.nome ?? ' '}</h1>
      </div>
      {dados && !dados.projeto.ativo && (
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">Arquivada</span>
      )}
    </div>
  );
}
