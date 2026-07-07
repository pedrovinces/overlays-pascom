'use client';

import { useState, type FormEvent } from 'react';
import { useParams } from 'next/navigation';
import { useEstadoOverlay } from '@/hooks/useEstadoOverlay';
import { useItensTicker } from '@/hooks/useItensTicker';
import { Botao } from '@/components/ui/Botao';
import { Campo, Selecao } from '@/components/ui/Campo';
import { Cartao } from '@/components/ui/Cartao';
import { Interruptor } from '@/components/ui/Interruptor';
import type { ItemTicker, TipoItemTicker } from '@/lib/overlay/types';

const RENDER_TIPO: Record<TipoItemTicker, string> = {
  aviso: 'Aviso',
  intencao: 'Intenção',
  aniversariante: 'Aniversariante',
};

function LinhaItem({
  item,
  onSalvarTexto,
  onToggleAtivo,
  onMover,
  onRemover,
}: {
  item: ItemTicker;
  onSalvarTexto: (texto: string) => void;
  onToggleAtivo: (ativo: boolean) => void;
  onMover: (direcao: -1 | 1) => void;
  onRemover: () => void;
}) {
  const [texto, setTexto] = useState(item.texto);
  // Se o texto vindo do servidor mudar por fora (ex.: outra aba salvou),
  // reflete aqui — ajuste de estado durante a renderização, não em efeito.
  const [textoServidorAnterior, setTextoServidorAnterior] = useState(item.texto);
  if (item.texto !== textoServidorAnterior) {
    setTextoServidorAnterior(item.texto);
    setTexto(item.texto);
  }

  return (
    <div className="flex items-center gap-2 rounded-xl border border-slate-200 p-2.5">
      <span className="shrink-0 rounded-full bg-slate-100 px-2 py-1 text-[10px] font-medium uppercase text-slate-500">
        {RENDER_TIPO[item.tipo]}
      </span>
      <input
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        onBlur={() => {
          if (texto !== item.texto) onSalvarTexto(texto);
        }}
        className="min-w-0 flex-1 border-none bg-transparent text-sm text-slate-800 outline-none"
      />
      <div className="flex shrink-0 items-center gap-1">
        <button type="button" onClick={() => onMover(-1)} aria-label="Mover para cima" className="px-1 text-slate-400 hover:text-slate-700">
          ↑
        </button>
        <button type="button" onClick={() => onMover(1)} aria-label="Mover para baixo" className="px-1 text-slate-400 hover:text-slate-700">
          ↓
        </button>
        <Interruptor ligado={item.ativo} onMudar={onToggleAtivo} />
        <button type="button" onClick={onRemover} aria-label="Remover item" className="px-1 text-red-400 hover:text-red-600">
          ✕
        </button>
      </div>
    </div>
  );
}

export default function TickerPage() {
  const { projetoId } = useParams<{ projetoId: string }>();
  const { estado, salvar } = useEstadoOverlay(projetoId);
  const { itens, criar, atualizar, remover, mover } = useItensTicker(projetoId);

  const [novoTipo, setNovoTipo] = useState<TipoItemTicker>('aviso');
  const [novoTexto, setNovoTexto] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function adicionarItem(evento: FormEvent) {
    evento.preventDefault();
    if (!novoTexto.trim()) return;
    setEnviando(true);
    try {
      await criar({ tipo: novoTipo, texto: novoTexto.trim() });
      setNovoTexto('');
    } finally {
      setEnviando(false);
    }
  }

  const itensOrdenados = [...itens].sort((a, b) => a.ordem - b.ordem);

  return (
    <div className="flex flex-col gap-5">
      <Cartao className="flex flex-col gap-4">
        <Interruptor
          rotulo="Ticker no ar"
          descricao="Liga ou desliga a rolagem inteira no rodapé da tela."
          ligado={estado?.ticker.ativo ?? false}
          onMudar={(ligado) => estado && salvar({ ticker: { ...estado.ticker, ativo: ligado } })}
        />
        <Campo
          rotulo="Velocidade (pixels por segundo)"
          type="number"
          min={10}
          max={300}
          value={estado?.ticker.velocidade ?? 60}
          onChange={(e) => estado && salvar({ ticker: { ...estado.ticker, velocidade: Number(e.target.value) } })}
        />
      </Cartao>

      <Cartao className="flex flex-col gap-3">
        <p className="text-sm font-medium text-slate-700">Itens do ticker</p>
        <div className="flex flex-col gap-2">
          {itensOrdenados.map((item) => (
            <LinhaItem
              key={item.id}
              item={item}
              onSalvarTexto={(texto) => atualizar(item.id, { texto })}
              onToggleAtivo={(ativo) => atualizar(item.id, { ativo })}
              onMover={(direcao) => mover(item.id, direcao)}
              onRemover={() => remover(item.id)}
            />
          ))}
          {itensOrdenados.length === 0 && <p className="text-sm text-slate-500">Nenhum item cadastrado ainda.</p>}
        </div>

        <form onSubmit={adicionarItem} className="flex flex-col gap-2 border-t border-slate-100 pt-3 sm:flex-row">
          <Selecao
            value={novoTipo}
            onChange={(e) => setNovoTipo(e.target.value as TipoItemTicker)}
            className="sm:w-44"
          >
            <option value="aviso">Aviso</option>
            <option value="intencao">Intenção de oração</option>
            <option value="aniversariante">Aniversariante</option>
          </Selecao>
          <input
            value={novoTexto}
            onChange={(e) => setNovoTexto(e.target.value)}
            placeholder="Texto do item..."
            className="min-w-0 flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-base text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
          <Botao type="submit" disabled={enviando || !novoTexto.trim()}>
            Adicionar
          </Botao>
        </form>
      </Cartao>
    </div>
  );
}
