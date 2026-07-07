'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useApi } from '@/hooks/useApi';
import { useSincronizarUmaVez } from '@/hooks/useSincronizarUmaVez';
import { chamarApi } from '@/lib/api/cliente';
import { Botao } from '@/components/ui/Botao';
import { Campo } from '@/components/ui/Campo';
import { Cartao } from '@/components/ui/Cartao';
import { Interruptor } from '@/components/ui/Interruptor';
import type { ProjetoResumo } from '@/lib/overlay/types';

const WIDGETS = [
  { caminho: 'legenda', rotulo: 'Legenda do cântico', descricao: 'Texto grande com a estrofe/refrão atual.' },
  { caminho: 'lower-third', rotulo: 'Lower third', descricao: 'Nome, função e leitura do celebrante/leiturista.' },
  { caminho: 'ticker', rotulo: 'Ticker de avisos', descricao: 'Rolagem contínua de avisos no rodapé.' },
  { caminho: 'bug-ao-vivo', rotulo: 'Bug AO VIVO / contagem', descricao: 'Indicador de AO VIVO e contagem regressiva.' },
] as const;

export default function SaidaConfigPage() {
  const { projetoId } = useParams<{ projetoId: string }>();
  const router = useRouter();
  const { dados, recarregar } = useApi<{ projeto: ProjetoResumo }>(`/api/projetos/${projetoId}`);
  const projeto = dados?.projeto;

  const [origem, setOrigem] = useState('');
  useEffect(() => {
    // `window.location` só existe no navegador: não dá para ler durante a
    // renderização (quebraria no servidor) nem antecipar de outra forma,
    // então este é um dos casos em que um efeito com setState síncrono é
    // mesmo a única opção.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOrigem(window.location.origin);
  }, []);

  const [copiado, setCopiado] = useState<string | null>(null);
  function copiar(url: string) {
    navigator.clipboard.writeText(url).then(() => {
      setCopiado(url);
      setTimeout(() => setCopiado((atual) => (atual === url ? null : atual)), 1500);
    });
  }

  const [nome, setNome] = useState('');
  const [data, setData] = useState('');
  useSincronizarUmaVez(projeto, (p) => {
    setNome(p.nome);
    setData(p.dataCelebracao ?? '');
  });

  const [salvando, setSalvando] = useState(false);
  async function salvarDados() {
    setSalvando(true);
    try {
      await chamarApi(`/api/projetos/${projetoId}`, { method: 'PATCH', corpo: { nome, dataCelebracao: data || null } });
      recarregar();
    } finally {
      setSalvando(false);
    }
  }

  async function alternarAtivo() {
    if (!projeto) return;
    await chamarApi(`/api/projetos/${projetoId}`, { method: 'PATCH', corpo: { ativo: !projeto.ativo } });
    recarregar();
  }

  const [confirmacao, setConfirmacao] = useState('');
  const [excluindo, setExcluindo] = useState(false);
  async function excluir() {
    if (!projeto || confirmacao !== projeto.nome) return;
    setExcluindo(true);
    try {
      await chamarApi(`/api/projetos/${projetoId}`, { method: 'DELETE' });
      router.push('/painel');
    } catch {
      setExcluindo(false);
    }
  }

  if (!projeto) {
    return <p className="text-sm text-slate-500">Carregando...</p>;
  }

  return (
    <div className="flex flex-col gap-5">
      <Cartao className="flex flex-col gap-3">
        <p className="text-sm font-medium text-slate-700">URLs de saída (colar no OBS como Fonte de Navegador)</p>
        {WIDGETS.map((widget) => {
          const url = origem ? `${origem}/saida/${projeto.tokenSaida}/${widget.caminho}` : '';
          return (
            <div key={widget.caminho} className="flex flex-col gap-1 border-b border-slate-100 pb-3 last:border-0 last:pb-0">
              <p className="text-sm font-medium text-slate-800">{widget.rotulo}</p>
              <p className="text-xs text-slate-500">{widget.descricao}</p>
              <div className="flex items-center gap-2">
                <input
                  readOnly
                  value={url}
                  onFocus={(e) => e.currentTarget.select()}
                  className="min-w-0 flex-1 truncate rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-600"
                />
                <Botao type="button" tamanho="sm" variante="secundario" onClick={() => copiar(url)} disabled={!url}>
                  {copiado === url ? 'Copiado!' : 'Copiar'}
                </Botao>
                {url && (
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 text-xs font-medium text-indigo-600 hover:text-indigo-700"
                  >
                    Abrir
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </Cartao>

      <Cartao className="flex flex-col gap-3">
        <p className="text-sm font-medium text-slate-700">Dados da celebração</p>
        <Campo rotulo="Nome" value={nome} onChange={(e) => setNome(e.target.value)} />
        <Campo rotulo="Data" type="date" value={data} onChange={(e) => setData(e.target.value)} />
        <div className="flex justify-end">
          <Botao type="button" tamanho="sm" disabled={salvando} onClick={salvarDados}>
            Salvar
          </Botao>
        </div>
      </Cartao>

      <Cartao>
        <Interruptor
          rotulo="Celebração ativa"
          descricao="Arquive depois que a transmissão terminar, para tirar da lista principal do painel."
          ligado={projeto.ativo}
          onMudar={alternarAtivo}
        />
      </Cartao>

      <Cartao className="flex flex-col gap-3 border-red-200">
        <p className="text-sm font-medium text-red-700">Excluir celebração</p>
        <p className="text-xs text-slate-500">
          Isso apaga o projeto e o estado ao vivo dele (os cânticos e templates continuam existindo, são
          reaproveitáveis). Não pode ser desfeito. Para confirmar, digite o nome exato da celebração:{' '}
          <strong>{projeto.nome}</strong>
        </p>
        <input
          value={confirmacao}
          onChange={(e) => setConfirmacao(e.target.value)}
          placeholder="Digite o nome da celebração"
          className="rounded-xl border border-red-200 px-3.5 py-2.5 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
        />
        <Botao type="button" variante="perigo" disabled={confirmacao !== projeto.nome || excluindo} onClick={excluir}>
          Excluir definitivamente
        </Botao>
      </Cartao>
    </div>
  );
}
