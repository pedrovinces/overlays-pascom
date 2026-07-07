'use client';

import { useState } from 'react';

/**
 * Roda `aplicar(dados)` exatamente uma vez, assim que `dados` deixar de
 * ser null/undefined — para inicializar um formulário local a partir de
 * dados que acabaram de chegar da API. Ajusta o estado durante a
 * renderização (não em um efeito), seguindo o padrão "Adjusting state
 * when a prop changes" da documentação do React (evita o vai-e-volta de
 * uma renderização extra que um useEffect causaria):
 * https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes
 */
export function useSincronizarUmaVez<T>(dados: T | null | undefined, aplicar: (dados: T) => void): void {
  const [aplicado, setAplicado] = useState(false);
  if (dados && !aplicado) {
    setAplicado(true);
    aplicar(dados);
  }
}
