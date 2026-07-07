export interface TempoRestante {
  totalMs: number;
  dias: number;
  horas: number;
  minutos: number;
  segundos: number;
}

/** Tempo restante até `alvoIso`, calculado a partir de `agora` (ms epoch) — passe Date.now() do chamador. */
export function calcularTempoRestante(alvoIso: string, agora: number): TempoRestante {
  const totalMs = Math.max(0, new Date(alvoIso).getTime() - agora);
  const totalSegundos = Math.floor(totalMs / 1000);
  return {
    totalMs,
    dias: Math.floor(totalSegundos / 86400),
    horas: Math.floor((totalSegundos % 86400) / 3600),
    minutos: Math.floor((totalSegundos % 3600) / 60),
    segundos: totalSegundos % 60,
  };
}

export function formatarTempoRestante(tempo: TempoRestante): string {
  const dois = (n: number) => String(n).padStart(2, '0');
  const relogio = `${dois(tempo.horas)}:${dois(tempo.minutos)}:${dois(tempo.segundos)}`;
  return tempo.dias > 0 ? `${tempo.dias}d ${relogio}` : relogio;
}
