'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useApi } from '@/hooks/useApi';
import { normalizarBusca } from '@/lib/util/texto';
import { Botao } from '@/components/ui/Botao';
import { Campo } from '@/components/ui/Campo';
import { Cartao } from '@/components/ui/Cartao';
import type { Cantico } from '@/lib/overlay/types';

export default function CanticosPage() {
  const { dados, carregando, erro } = useApi<{ canticos: Cantico[] }>('/api/canticos');
  const [busca, setBusca] = useState('');
  const canticos = useMemo(() => dados?.canticos ?? [], [dados]);

  const visiveis = useMemo(() => {
    const termo = normalizarBusca(busca);
    if (!termo) return canticos;
    return canticos.filter((c) => normalizarBusca(c.titulo).includes(termo));
  }, [busca, canticos]);

  return (
    <div className="flex flex-col gap-5">
      <Link href="/painel" className="text-xs font-medium uppercase tracking-wide text-slate-400 hover:text-slate-600">
        &larr; Celebrações
      </Link>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold text-slate-900">Biblioteca de cânticos</h1>
        <Link href="/painel/canticos/novo">
          <Botao>Novo cântico</Botao>
        </Link>
      </div>
      <Campo placeholder="Buscar por título..." value={busca} onChange={(e) => setBusca(e.target.value)} />

      {erro && <p className="text-sm text-red-600">{erro}</p>}
      {carregando && <p className="text-sm text-slate-500">Carregando...</p>}

      <div className="flex flex-col gap-2">
        {visiveis.map((cantico) => (
          <Link key={cantico.id} href={`/painel/canticos/${cantico.id}`}>
            <Cartao className="flex items-center justify-between transition-shadow hover:shadow-md">
              <span className="font-medium text-slate-800">{cantico.titulo}</span>
              <span className="text-xs text-slate-400">{cantico.blocos.length} blocos</span>
            </Cartao>
          </Link>
        ))}
        {!carregando && visiveis.length === 0 && (
          <p className="text-sm text-slate-500">Nenhum cântico cadastrado ainda.</p>
        )}
      </div>
    </div>
  );
}
