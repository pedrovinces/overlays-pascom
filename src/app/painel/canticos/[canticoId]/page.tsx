'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { useApi } from '@/hooks/useApi';
import { useSincronizarUmaVez } from '@/hooks/useSincronizarUmaVez';
import { chamarApi } from '@/lib/api/cliente';
import { EditorBlocosCantico } from '@/components/painel/EditorBlocosCantico';
import { Botao } from '@/components/ui/Botao';
import { Campo } from '@/components/ui/Campo';
import { Cartao } from '@/components/ui/Cartao';
import type { BlocoCantico, Cantico } from '@/lib/overlay/types';

export default function EditarCanticoPage() {
  const { canticoId } = useParams<{ canticoId: string }>();
  const router = useRouter();
  const { dados } = useApi<{ cantico: Cantico }>(`/api/canticos/${canticoId}`);

  const [titulo, setTitulo] = useState('');
  const [blocos, setBlocos] = useState<BlocoCantico[]>([]);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useSincronizarUmaVez(dados, ({ cantico }) => {
    setTitulo(cantico.titulo);
    setBlocos(cantico.blocos);
  });

  async function salvar() {
    setSalvando(true);
    setErro(null);
    try {
      await chamarApi(`/api/canticos/${canticoId}`, { method: 'PATCH', corpo: { titulo, blocos } });
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro inesperado.');
    } finally {
      setSalvando(false);
    }
  }

  async function excluir() {
    if (!window.confirm(`Excluir o cântico "${titulo}"? Isso não pode ser desfeito.`)) return;
    await chamarApi(`/api/canticos/${canticoId}`, { method: 'DELETE' });
    router.push('/painel/canticos');
  }

  if (!dados) {
    return <p className="text-sm text-slate-500">Carregando...</p>;
  }

  return (
    <div className="flex flex-col gap-5">
      <Link
        href="/painel/canticos"
        className="text-xs font-medium uppercase tracking-wide text-slate-400 hover:text-slate-600"
      >
        &larr; Biblioteca de cânticos
      </Link>
      <h1 className="text-xl font-semibold text-slate-900">Editar cântico</h1>
      <Cartao className="flex flex-col gap-4">
        <Campo rotulo="Título" value={titulo} onChange={(e) => setTitulo(e.target.value)} />
        <EditorBlocosCantico blocos={blocos} onMudar={setBlocos} />
        {erro && <p className="text-sm text-red-600">{erro}</p>}
        <div className="flex items-center justify-between">
          <button type="button" onClick={excluir} className="text-sm font-medium text-red-500 hover:text-red-700">
            Excluir cântico
          </button>
          <Botao disabled={salvando || !titulo.trim()} onClick={salvar}>
            {salvando ? 'Salvando...' : 'Salvar alterações'}
          </Botao>
        </div>
      </Cartao>
    </div>
  );
}
