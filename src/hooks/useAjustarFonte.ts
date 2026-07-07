'use client';

import { useEffect, useRef, useState } from 'react';

interface OpcoesAjusteFonte {
  minimo: number;
  maximo: number;
  passo?: number;
}

/**
 * Reduz o tamanho da fonte de um elemento até caber dentro do container
 * pai (largura e altura), ou até atingir o tamanho mínimo. Reexecuta
 * quando o texto muda ou quando o container é redimensionado (ex.: a
 * equipe muda o tamanho da Fonte de Navegador no OBS).
 */
export function useAjustarFonte(texto: string, opcoes: OpcoesAjusteFonte) {
  const referencia = useRef<HTMLDivElement>(null);
  const [tamanho, setTamanho] = useState(opcoes.maximo);

  useEffect(() => {
    const elemento = referencia.current;
    const pai = elemento?.parentElement;
    if (!elemento || !pai) return;

    function ajustar() {
      if (!elemento || !pai) return;
      const passo = opcoes.passo ?? 4;
      let atual = opcoes.maximo;
      elemento.style.fontSize = `${atual}px`;
      while (
        atual > opcoes.minimo &&
        (elemento.scrollWidth > pai.clientWidth || elemento.scrollHeight > pai.clientHeight)
      ) {
        atual -= passo;
        elemento.style.fontSize = `${atual}px`;
      }
      setTamanho(atual);
    }

    ajustar();

    const observador = new ResizeObserver(() => ajustar());
    observador.observe(pai);
    return () => observador.disconnect();
  }, [texto, opcoes.minimo, opcoes.maximo, opcoes.passo]);

  return { referencia, tamanho };
}
