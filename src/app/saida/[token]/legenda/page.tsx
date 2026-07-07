'use client';

import { useParams } from 'next/navigation';
import { useOverlaySaida } from '@/hooks/useOverlaySaida';
import { useAjustarFonte } from '@/hooks/useAjustarFonte';

export default function SaidaLegendaPage() {
  const { token } = useParams<{ token: string }>();
  const snapshot = useOverlaySaida(token);
  const legenda = snapshot?.legenda;
  const texto = legenda?.texto ?? '';
  const { referencia, tamanho } = useAjustarFonte(texto, { minimo: 22, maximo: 56 });

  const mostrar = Boolean(legenda?.visivel && texto);

  return (
    <div className="pointer-events-none fixed inset-0 flex items-end justify-center overflow-hidden p-[4vw] pb-[6vh]">
      <div
        className="max-w-[88vw] rounded-2xl px-8 py-5 text-center transition-opacity duration-300"
        style={{ opacity: mostrar ? 1 : 0, backgroundColor: 'rgba(0, 0, 0, 0.45)' }}
      >
        <div
          key={`${legenda?.canticoId ?? ''}-${legenda?.blocoIndex ?? 0}`}
          ref={referencia}
          className="legenda-entrar whitespace-pre-line font-semibold text-white"
          style={{ fontSize: `${tamanho}px`, lineHeight: 1.35, textShadow: '0 2px 10px rgba(0,0,0,0.7), 0 0 2px rgba(0,0,0,0.9)' }}
        >
          {texto}
        </div>
      </div>
    </div>
  );
}
