'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import { useOverlaySaida } from '@/hooks/useOverlaySaida';
import type { TipoItemTicker } from '@/lib/overlay/types';

const RENDER_TIPO: Record<TipoItemTicker, string> = {
  aviso: 'Aviso',
  intencao: 'Intenção',
  aniversariante: 'Aniversário',
};

export default function SaidaTickerPage() {
  const { token } = useParams<{ token: string }>();
  const snapshot = useOverlaySaida(token);
  const ticker = snapshot?.ticker;

  const conteudoRef = useRef<HTMLDivElement>(null);
  const [duracao, setDuracao] = useState(20);

  const itensAtivos = useMemo(() => ticker?.itens.filter((item) => item.ativo) ?? [], [ticker?.itens]);
  const mostrar = Boolean(ticker?.ativo) && itensAtivos.length > 0;

  useEffect(() => {
    if (!mostrar || !conteudoRef.current || !ticker) return;
    // O conteúdo está duplicado (ver render abaixo) para a rolagem ser
    // contínua, então metade da largura medida é uma volta completa.
    const largura = conteudoRef.current.scrollWidth / 2;
    const velocidade = Math.max(10, ticker.velocidade);
    setDuracao(largura > 0 ? largura / velocidade : 20);
  }, [mostrar, ticker, itensAtivos]);

  if (!mostrar) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 overflow-hidden bg-slate-900/80 py-3">
      <div ref={conteudoRef} className="ticker-rolagem flex w-max whitespace-nowrap" style={{ animationDuration: `${duracao}s` }}>
        {[0, 1].map((copia) => (
          <span key={copia} className="flex shrink-0 items-center">
            {itensAtivos.map((item) => (
              <span key={`${copia}-${item.id}`} className="mx-6 flex items-center gap-2 text-xl font-medium text-white">
                <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide">
                  {RENDER_TIPO[item.tipo]}
                </span>
                {item.texto}
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}
