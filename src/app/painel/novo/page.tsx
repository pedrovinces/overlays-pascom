'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { useApi } from '@/hooks/useApi';
import { chamarApi } from '@/lib/api/cliente';
import { Botao } from '@/components/ui/Botao';
import { Campo, Selecao } from '@/components/ui/Campo';
import { Cartao } from '@/components/ui/Cartao';
import type { ProjetoResumo, Template } from '@/lib/overlay/types';

export default function NovaCelebracaoPage() {
  const router = useRouter();
  const { dados } = useApi<{ templates: Template[] }>('/api/templates');
  const templates = dados?.templates ?? [];

  const [nome, setNome] = useState('');
  const [dataCelebracao, setDataCelebracao] = useState('');
  const [templateId, setTemplateId] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function handleSubmit(evento: FormEvent) {
    evento.preventDefault();
    setEnviando(true);
    setErro(null);
    try {
      const { projeto } = await chamarApi<{ projeto: ProjetoResumo }>('/api/projetos', {
        method: 'POST',
        corpo: { nome, dataCelebracao: dataCelebracao || null, templateId: templateId || null },
      });
      router.push(`/painel/${projeto.id}/legenda`);
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro inesperado.');
      setEnviando(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-xl font-semibold text-slate-900">Nova celebração</h1>
      <Cartao>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Campo
            rotulo="Nome da celebração"
            placeholder="Ex.: Missa Dominical 10h"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            required
          />
          <Campo
            rotulo="Data (opcional)"
            type="date"
            value={dataCelebracao}
            onChange={(e) => setDataCelebracao(e.target.value)}
          />
          <Selecao rotulo="Template" value={templateId} onChange={(e) => setTemplateId(e.target.value)}>
            <option value="">Nenhum (começar em branco)</option>
            {templates.map((template) => (
              <option key={template.id} value={template.id}>
                {template.nome}
              </option>
            ))}
          </Selecao>
          <p className="text-xs text-slate-500">
            O template preenche automaticamente os slots do lower third e a velocidade do ticker. Você pode mudar
            tudo depois, isso só poupa trabalho na hora de montar a celebração.
          </p>
          {erro && <p className="text-sm text-red-600">{erro}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <Botao type="submit" disabled={enviando || nome.trim().length === 0}>
              {enviando ? 'Criando...' : 'Criar celebração'}
            </Botao>
          </div>
        </form>
      </Cartao>
    </div>
  );
}
