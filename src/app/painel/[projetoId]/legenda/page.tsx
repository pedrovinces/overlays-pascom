'use client';

import { useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { useApi } from '@/hooks/useApi';
import { useEstadoOverlay } from '@/hooks/useEstadoOverlay';
import { useSincronizarUmaVez } from '@/hooks/useSincronizarUmaVez';
import { normalizarBusca } from '@/lib/util/texto';
import { Botao } from '@/components/ui/Botao';
import { Campo } from '@/components/ui/Campo';
import { Cartao } from '@/components/ui/Cartao';
import type { Cantico } from '@/lib/overlay/types';

const RENDER_BLOCO: Record<string, string> = { estrofe: 'Estrofe', refrao: 'Refrão' };

export default function LegendaPage() {
  const { projetoId } = useParams<{ projetoId: string }>();
  const { estado, erro, salvando, salvar } = useEstadoOverlay(projetoId);
  const { dados: dadosCanticos } = useApi<{ canticos: Cantico[] }>('/api/canticos');
  const canticos = useMemo(() => dadosCanticos?.canticos ?? [], [dadosCanticos]);

  const [busca, setBusca] = useState('');
  const [canticoId, setCanticoId] = useState<string | null>(null);

  // Assume a música que já estiver ao vivo assim que o estado carregar (uma vez só).
  useSincronizarUmaVez(estado?.legenda.canticoId, setCanticoId);

  const resultadosBusca = useMemo(() => {
    const termo = normalizarBusca(busca);
    if (!termo) return [];
    return canticos.filter((c) => normalizarBusca(c.titulo).includes(termo)).slice(0, 20);
  }, [busca, canticos]);

  const canticoAtual = canticos.find((c) => c.id === canticoId) ?? null;
  const blocoIndexAtual = estado?.legenda.canticoId === canticoId ? (estado?.legenda.blocoIndex ?? 0) : 0;

  function selecionarCantico(cantico: Cantico) {
    setCanticoId(cantico.id);
    setBusca('');
    irParaBloco(cantico, 0);
  }

  function irParaBloco(cantico: Cantico, indice: number) {
    const bloco = cantico.blocos[indice];
    if (!bloco) return;
    salvar({
      legenda: {
        canticoId: cantico.id,
        canticoTitulo: cantico.titulo,
        blocoIndex: indice,
        totalBlocos: cantico.blocos.length,
        tipoBloco: bloco.tipo,
        numero: bloco.numero,
        texto: bloco.texto,
        visivel: estado?.legenda.visivel ?? false,
      },
    });
  }

  function alternarVisivel() {
    if (!estado) return;
    salvar({ legenda: { ...estado.legenda, visivel: !estado.legenda.visivel } });
  }

  const podeAnterior = canticoAtual && blocoIndexAtual > 0;
  const podeProximo = canticoAtual && blocoIndexAtual < canticoAtual.blocos.length - 1;

  return (
    <div className="flex flex-col gap-5">
      <Cartao className="flex flex-col gap-3">
        <Campo
          rotulo="Buscar cântico"
          placeholder="Digite o título da música..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
        {resultadosBusca.length > 0 && (
          <ul className="flex flex-col divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200">
            {resultadosBusca.map((cantico) => (
              <li key={cantico.id}>
                <button
                  type="button"
                  onClick={() => selecionarCantico(cantico)}
                  className="w-full px-3.5 py-2.5 text-left text-sm text-slate-700 hover:bg-slate-50"
                >
                  {cantico.titulo}
                </button>
              </li>
            ))}
          </ul>
        )}
        {busca && resultadosBusca.length === 0 && (
          <p className="text-sm text-slate-500">Nenhum cântico encontrado com esse nome.</p>
        )}
      </Cartao>

      {canticoAtual ? (
        <Cartao className="flex flex-col gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Cântico atual</p>
            <p className="text-base font-semibold text-slate-900">{canticoAtual.titulo}</p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <p className="mb-2 text-xs font-medium text-slate-500">
              {RENDER_BLOCO[canticoAtual.blocos[blocoIndexAtual]?.tipo ?? 'estrofe']}
              {canticoAtual.blocos[blocoIndexAtual]?.numero ? ` ${canticoAtual.blocos[blocoIndexAtual].numero}` : ''}
              {' · '}
              {blocoIndexAtual + 1} de {canticoAtual.blocos.length}
            </p>
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-800">
              {canticoAtual.blocos[blocoIndexAtual]?.texto}
            </p>
          </div>

          <div className="flex gap-2">
            <Botao
              variante="secundario"
              className="flex-1"
              disabled={!podeAnterior || salvando}
              onClick={() => irParaBloco(canticoAtual, blocoIndexAtual - 1)}
            >
              Estrofe anterior
            </Botao>
            <Botao
              variante="secundario"
              className="flex-1"
              disabled={!podeProximo || salvando}
              onClick={() => irParaBloco(canticoAtual, blocoIndexAtual + 1)}
            >
              Próxima estrofe
            </Botao>
          </div>

          <Botao
            variante={estado?.legenda.visivel ? 'perigo' : 'primario'}
            tamanho="lg"
            disabled={salvando}
            onClick={alternarVisivel}
          >
            {estado?.legenda.visivel ? 'Esconder legenda' : 'Mostrar legenda'}
          </Botao>
        </Cartao>
      ) : (
        <p className="text-center text-sm text-slate-500">Busque e escolha um cântico acima para começar.</p>
      )}

      {erro && <p className="text-sm text-red-600">{erro}</p>}
    </div>
  );
}
