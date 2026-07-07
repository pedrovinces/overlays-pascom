'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { useApi } from '@/hooks/useApi';
import { useSincronizarUmaVez } from '@/hooks/useSincronizarUmaVez';
import { chamarApi } from '@/lib/api/cliente';
import { EditorSlotsTemplate } from '@/components/painel/EditorSlotsTemplate';
import { Botao } from '@/components/ui/Botao';
import { Campo } from '@/components/ui/Campo';
import { Cartao } from '@/components/ui/Cartao';
import type { LowerThirdSlot, Template } from '@/lib/overlay/types';

export default function EditarTemplatePage() {
  const { templateId } = useParams<{ templateId: string }>();
  const router = useRouter();
  const { dados } = useApi<{ template: Template }>(`/api/templates/${templateId}`);

  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [slots, setSlots] = useState<LowerThirdSlot[]>([]);
  const [autoEsconderSegundos, setAutoEsconderSegundos] = useState(8);
  const [velocidade, setVelocidade] = useState(60);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useSincronizarUmaVez(dados, ({ template }) => {
    setNome(template.nome);
    setDescricao(template.descricao);
    setSlots(template.config.lowerThird.slots);
    setAutoEsconderSegundos(template.config.lowerThird.autoEsconderSegundos);
    setVelocidade(template.config.ticker.velocidade);
  });

  async function salvar() {
    setSalvando(true);
    setErro(null);
    try {
      await chamarApi(`/api/templates/${templateId}`, {
        method: 'PATCH',
        corpo: {
          nome,
          descricao,
          config: {
            lowerThird: { slots, autoEsconderSegundos },
            ticker: { velocidade },
            itensTickerPadrao: dados?.template.config.itensTickerPadrao ?? [],
          },
        },
      });
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro inesperado.');
    } finally {
      setSalvando(false);
    }
  }

  async function excluir() {
    if (!window.confirm(`Excluir o template "${nome}"? Celebrações já criadas com ele não são afetadas.`)) return;
    await chamarApi(`/api/templates/${templateId}`, { method: 'DELETE' });
    router.push('/painel/templates');
  }

  if (!dados) {
    return <p className="text-sm text-slate-500">Carregando...</p>;
  }

  return (
    <div className="flex flex-col gap-5">
      <Link
        href="/painel/templates"
        className="text-xs font-medium uppercase tracking-wide text-slate-400 hover:text-slate-600"
      >
        &larr; Templates
      </Link>
      <h1 className="text-xl font-semibold text-slate-900">Editar template</h1>
      <Cartao className="flex flex-col gap-4">
        <Campo rotulo="Nome" value={nome} onChange={(e) => setNome(e.target.value)} />
        <Campo rotulo="Descrição (opcional)" value={descricao} onChange={(e) => setDescricao(e.target.value)} />
        <EditorSlotsTemplate slots={slots} onMudar={setSlots} />
        <Campo
          rotulo="Esconder lower third automaticamente depois de (segundos)"
          type="number"
          min={0}
          value={autoEsconderSegundos}
          onChange={(e) => setAutoEsconderSegundos(Number(e.target.value))}
        />
        <Campo
          rotulo="Velocidade padrão do ticker (px/s)"
          type="number"
          min={10}
          max={300}
          value={velocidade}
          onChange={(e) => setVelocidade(Number(e.target.value))}
        />
        {erro && <p className="text-sm text-red-600">{erro}</p>}
        <div className="flex items-center justify-between">
          <button type="button" onClick={excluir} className="text-sm font-medium text-red-500 hover:text-red-700">
            Excluir template
          </button>
          <Botao disabled={salvando || !nome.trim()} onClick={salvar}>
            {salvando ? 'Salvando...' : 'Salvar alterações'}
          </Botao>
        </div>
      </Cartao>
    </div>
  );
}
