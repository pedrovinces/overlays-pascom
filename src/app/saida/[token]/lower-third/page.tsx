'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useOverlaySaida } from '@/hooks/useOverlaySaida';

export default function SaidaLowerThirdPage() {
  const { token } = useParams<{ token: string }>();
  const snapshot = useOverlaySaida(token);
  const lowerThird = snapshot?.lowerThird;

  // Decisão só de apresentação aqui na página de saída — nunca escrita de
  // volta no banco. `chaveExibicao` identifica "um novo comando para
  // mostrar"; sempre que ela mudar, o cronômetro de auto-esconder reinicia.
  const chaveExibicao = `${lowerThird?.visivel}-${lowerThird?.autoEsconderSegundos}-${lowerThird?.slotAtivoId}`;
  const [chaveAnterior, setChaveAnterior] = useState(chaveExibicao);
  const [escondidoAuto, setEscondidoAuto] = useState(false);
  if (chaveExibicao !== chaveAnterior) {
    setChaveAnterior(chaveExibicao);
    setEscondidoAuto(false);
  }

  useEffect(() => {
    if (!lowerThird?.visivel || !lowerThird.autoEsconderSegundos) return;
    const id = setTimeout(() => setEscondidoAuto(true), lowerThird.autoEsconderSegundos * 1000);
    return () => clearTimeout(id);
  }, [lowerThird?.visivel, lowerThird?.autoEsconderSegundos, lowerThird?.slotAtivoId]);

  const slotAtivo = lowerThird?.slots.find((slot) => slot.id === lowerThird.slotAtivoId) ?? null;
  const mostrar = Boolean(lowerThird?.visivel && slotAtivo && !escondidoAuto);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[8vh] flex justify-start px-[5vw]">
      <div
        className="flex max-w-[70vw] items-stretch overflow-hidden rounded-lg shadow-lg transition-all duration-300"
        style={{ opacity: mostrar ? 1 : 0, transform: mostrar ? 'translateY(0)' : 'translateY(16px)' }}
      >
        <div className="w-1.5 shrink-0 bg-indigo-500" />
        <div className="flex flex-col gap-0.5 bg-slate-900/80 px-5 py-3">
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold text-white">{slotAtivo?.nome}</span>
            {slotAtivo?.funcao && <span className="text-base text-white/70">{slotAtivo.funcao}</span>}
          </div>
          {(slotAtivo?.leitura || slotAtivo?.tempoLiturgico) && (
            <div className="flex gap-3 text-sm text-white/60">
              {slotAtivo?.tempoLiturgico && <span>{slotAtivo.tempoLiturgico}</span>}
              {slotAtivo?.leitura && <span>{slotAtivo.leitura}</span>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
