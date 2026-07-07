'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useApi } from '@/hooks/useApi';
import { Botao } from '@/components/ui/Botao';
import { Cartao } from '@/components/ui/Cartao';
import type { ProjetoResumo } from '@/lib/overlay/types';

function formatarData(data: string | null): string {
  if (!data) return 'Sem data definida';
  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano}`;
}

export default function PainelDashboard() {
  const { dados, carregando, erro, recarregar } = useApi<{ projetos: ProjetoResumo[] }>('/api/projetos');
  const [mostrarArquivadas, setMostrarArquivadas] = useState(false);

  const projetos = useMemo(() => dados?.projetos ?? [], [dados]);
  const visiveis = useMemo(
    () => projetos.filter((p) => (mostrarArquivadas ? true : p.ativo)),
    [projetos, mostrarArquivadas],
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold text-slate-900">Celebrações</h1>
        <Link href="/painel/novo">
          <Botao>Nova celebração</Botao>
        </Link>
      </div>

      <div className="flex gap-3 text-sm">
        <Link href="/painel/canticos" className="font-medium text-indigo-600 hover:text-indigo-700">
          Biblioteca de cânticos
        </Link>
        <span className="text-slate-300">|</span>
        <Link href="/painel/templates" className="font-medium text-indigo-600 hover:text-indigo-700">
          Templates
        </Link>
      </div>

      {erro && (
        <Cartao className="border-red-200 bg-red-50 text-sm text-red-700">
          Não foi possível carregar as celebrações: {erro}.{' '}
          <button type="button" onClick={recarregar} className="underline">
            Tentar de novo
          </button>
        </Cartao>
      )}

      {carregando && !dados && <p className="text-sm text-slate-500">Carregando...</p>}

      <div className="flex flex-col gap-3">
        {visiveis.map((projeto) => (
          <Link key={projeto.id} href={`/painel/${projeto.id}/legenda`}>
            <Cartao className="flex items-center justify-between transition-shadow hover:shadow-md">
              <div>
                <p className="font-medium text-slate-900">{projeto.nome}</p>
                <p className="text-sm text-slate-500">{formatarData(projeto.dataCelebracao)}</p>
              </div>
              {!projeto.ativo && (
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
                  Arquivada
                </span>
              )}
            </Cartao>
          </Link>
        ))}
        {!carregando && visiveis.length === 0 && (
          <p className="text-sm text-slate-500">Nenhuma celebração ainda. Crie a primeira acima.</p>
        )}
      </div>

      {projetos.some((p) => !p.ativo) && (
        <button
          type="button"
          onClick={() => setMostrarArquivadas((v) => !v)}
          className="self-start text-xs font-medium text-slate-400 hover:text-slate-600"
        >
          {mostrarArquivadas ? 'Esconder arquivadas' : 'Mostrar arquivadas'}
        </button>
      )}
    </div>
  );
}
