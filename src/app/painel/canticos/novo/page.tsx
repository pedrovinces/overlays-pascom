'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { chamarApi } from '@/lib/api/cliente';
import { EditorBlocosCantico } from '@/components/painel/EditorBlocosCantico';
import { Botao } from '@/components/ui/Botao';
import { Campo } from '@/components/ui/Campo';
import { Cartao } from '@/components/ui/Cartao';
import type { BlocoCantico, Cantico } from '@/lib/overlay/types';

export default function NovoCanticoPage() {
  const router = useRouter();
  const [titulo, setTitulo] = useState('');
  const [blocos, setBlocos] = useState<BlocoCantico[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function salvar() {
    setEnviando(true);
    setErro(null);
    try {
      const { cantico } = await chamarApi<{ cantico: Cantico }>('/api/canticos', {
        method: 'POST',
        corpo: { titulo, blocos },
      });
      router.push(`/painel/canticos/${cantico.id}`);
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro inesperado.');
      setEnviando(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <Link
        href="/painel/canticos"
        className="text-xs font-medium uppercase tracking-wide text-slate-400 hover:text-slate-600"
      >
        &larr; Biblioteca de cânticos
      </Link>
      <h1 className="text-xl font-semibold text-slate-900">Novo cântico</h1>
      <Cartao className="flex flex-col gap-4">
        <Campo rotulo="Título" placeholder="Ex.: Ó Redentor" value={titulo} onChange={(e) => setTitulo(e.target.value)} />
        <EditorBlocosCantico blocos={blocos} onMudar={setBlocos} />
        {erro && <p className="text-sm text-red-600">{erro}</p>}
        <div className="flex justify-end">
          <Botao disabled={enviando || !titulo.trim() || blocos.length === 0} onClick={salvar}>
            {enviando ? 'Salvando...' : 'Salvar cântico'}
          </Botao>
        </div>
      </Cartao>
    </div>
  );
}
