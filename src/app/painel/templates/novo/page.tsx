'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { chamarApi } from '@/lib/api/cliente';
import { gerarIdSlot } from '@/lib/overlay/defaults';
import { EditorSlotsTemplate } from '@/components/painel/EditorSlotsTemplate';
import { Botao } from '@/components/ui/Botao';
import { Campo } from '@/components/ui/Campo';
import { Cartao } from '@/components/ui/Cartao';
import type { LowerThirdSlot, Template } from '@/lib/overlay/types';

export default function NovoTemplatePage() {
  const router = useRouter();
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [slots, setSlots] = useState<LowerThirdSlot[]>([
    { id: gerarIdSlot(), rotulo: 'Celebrante', nome: '', funcao: 'Pároco', leitura: '', tempoLiturgico: '' },
  ]);
  const [autoEsconderSegundos, setAutoEsconderSegundos] = useState(8);
  const [velocidade, setVelocidade] = useState(60);
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function salvar() {
    setEnviando(true);
    setErro(null);
    try {
      const { template } = await chamarApi<{ template: Template }>('/api/templates', {
        method: 'POST',
        corpo: {
          nome,
          descricao,
          config: {
            lowerThird: { slots, autoEsconderSegundos },
            ticker: { velocidade },
            itensTickerPadrao: [],
          },
        },
      });
      router.push(`/painel/templates/${template.id}`);
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro inesperado.');
      setEnviando(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <Link
        href="/painel/templates"
        className="text-xs font-medium uppercase tracking-wide text-slate-400 hover:text-slate-600"
      >
        &larr; Templates
      </Link>
      <h1 className="text-xl font-semibold text-slate-900">Novo template</h1>
      <Cartao className="flex flex-col gap-4">
        <Campo rotulo="Nome" placeholder="Ex.: Missa Dominical" value={nome} onChange={(e) => setNome(e.target.value)} />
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
        <div className="flex justify-end">
          <Botao disabled={enviando || !nome.trim()} onClick={salvar}>
            {enviando ? 'Salvando...' : 'Salvar template'}
          </Botao>
        </div>
      </Cartao>
    </div>
  );
}
