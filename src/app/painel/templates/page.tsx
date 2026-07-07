'use client';

import Link from 'next/link';
import { useApi } from '@/hooks/useApi';
import { Botao } from '@/components/ui/Botao';
import { Cartao } from '@/components/ui/Cartao';
import type { Template } from '@/lib/overlay/types';

export default function TemplatesPage() {
  const { dados, carregando, erro } = useApi<{ templates: Template[] }>('/api/templates');
  const templates = dados?.templates ?? [];

  return (
    <div className="flex flex-col gap-5">
      <Link href="/painel" className="text-xs font-medium uppercase tracking-wide text-slate-400 hover:text-slate-600">
        &larr; Celebrações
      </Link>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold text-slate-900">Templates</h1>
        <Link href="/painel/templates/novo">
          <Botao>Novo template</Botao>
        </Link>
      </div>
      <p className="text-sm text-slate-500">
        Um template preenche automaticamente os slots do lower third e a velocidade do ticker de uma celebração nova.
      </p>

      {erro && <p className="text-sm text-red-600">{erro}</p>}
      {carregando && <p className="text-sm text-slate-500">Carregando...</p>}

      <div className="flex flex-col gap-2">
        {templates.map((template) => (
          <Link key={template.id} href={`/painel/templates/${template.id}`}>
            <Cartao className="flex flex-col gap-0.5 transition-shadow hover:shadow-md">
              <span className="font-medium text-slate-800">{template.nome}</span>
              {template.descricao && <span className="text-xs text-slate-500">{template.descricao}</span>}
            </Cartao>
          </Link>
        ))}
        {!carregando && templates.length === 0 && (
          <p className="text-sm text-slate-500">Nenhum template cadastrado ainda.</p>
        )}
      </div>
    </div>
  );
}
