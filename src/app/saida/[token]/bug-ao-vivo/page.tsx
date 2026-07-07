'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useOverlaySaida } from '@/hooks/useOverlaySaida';
import { calcularTempoRestante, formatarTempoRestante } from '@/lib/overlay/contagem';

// Posição fixa no canto superior esquerdo. Para mudar de canto, ajuste as
// classes "left-6 top-6" abaixo (o resto do layout se adapta sozinho).
export default function SaidaBugAoVivoPage() {
  const { token } = useParams<{ token: string }>();
  const snapshot = useOverlaySaida(token);
  const [agora, setAgora] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!snapshot) return null;
  const { contagem, liveBug } = snapshot;

  const contagemAtiva = contagem.ativo && Boolean(contagem.alvoDatetime);
  const restante = contagemAtiva ? calcularTempoRestante(contagem.alvoDatetime as string, agora) : null;
  const contagemEmAndamento = Boolean(contagemAtiva && restante && restante.totalMs > 0);
  const contagemZerada = Boolean(contagemAtiva && restante && restante.totalMs <= 0);

  let conteudo = null;

  if (contagemEmAndamento && restante) {
    conteudo = (
      <div className="flex flex-col items-center gap-1 rounded-2xl bg-black/55 px-8 py-5 text-center">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">A missa começa em</span>
        <span className="font-mono text-4xl font-bold tabular-nums text-white">{formatarTempoRestante(restante)}</span>
      </div>
    );
  } else if (contagemZerada && contagem.aoChegarZero === 'mensagem') {
    conteudo = (
      <div className="rounded-2xl bg-black/55 px-8 py-5 text-center text-xl font-semibold text-white">
        {contagem.mensagemTransicao || 'Iniciando...'}
      </div>
    );
  } else if (liveBug.ativo || (contagemZerada && contagem.aoChegarZero === 'ao_vivo')) {
    conteudo = (
      <div className="flex items-center gap-2.5 rounded-full bg-black/55 px-5 py-2.5">
        <span className="bug-pulso h-3.5 w-3.5 shrink-0 rounded-full bg-red-600" />
        <span className="text-lg font-bold uppercase tracking-wide text-white">Ao vivo</span>
      </div>
    );
  }

  if (!conteudo) return null;

  return <div className="pointer-events-none fixed left-6 top-6">{conteudo}</div>;
}
