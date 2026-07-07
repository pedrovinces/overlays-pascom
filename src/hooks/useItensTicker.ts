'use client';

import { useCallback, useMemo } from 'react';
import useSWR from 'swr';
import { chamarApi } from '@/lib/api/cliente';
import type { ItemTicker, TipoItemTicker } from '@/lib/overlay/types';

export function useItensTicker(projetoId: string) {
  const chave = `/api/projetos/${projetoId}/ticker-itens`;
  const {
    data,
    error,
    isLoading,
    mutate,
  } = useSWR<{ itens: ItemTicker[] }>(chave, (url: string) => chamarApi<{ itens: ItemTicker[] }>(url, { method: 'GET' }));
  const itens = useMemo(() => data?.itens ?? [], [data]);

  const criar = useCallback(
    async (input: { tipo: TipoItemTicker; texto: string }) => {
      const dados = await chamarApi<{ itens: ItemTicker[] }>(chave, { method: 'POST', corpo: input });
      await mutate(dados, { revalidate: false });
    },
    [chave, mutate],
  );

  const atualizar = useCallback(
    async (itemId: string, patch: Partial<Pick<ItemTicker, 'tipo' | 'texto' | 'ordem' | 'ativo'>>) => {
      const dados = await chamarApi<{ itens: ItemTicker[] }>(`/api/projetos/${projetoId}/ticker-itens/${itemId}`, {
        method: 'PATCH',
        corpo: patch,
      });
      await mutate(dados, { revalidate: false });
    },
    [projetoId, mutate],
  );

  const remover = useCallback(
    async (itemId: string) => {
      const dados = await chamarApi<{ itens: ItemTicker[] }>(`/api/projetos/${projetoId}/ticker-itens/${itemId}`, {
        method: 'DELETE',
      });
      await mutate(dados, { revalidate: false });
    },
    [projetoId, mutate],
  );

  const mover = useCallback(
    async (itemId: string, direcao: -1 | 1) => {
      const ordenados = [...itens].sort((a, b) => a.ordem - b.ordem);
      const indice = ordenados.findIndex((i) => i.id === itemId);
      const alvo = indice + direcao;
      if (indice === -1 || alvo < 0 || alvo >= ordenados.length) return;
      const atual = ordenados[indice];
      const vizinho = ordenados[alvo];
      // Sequencial de propósito: a segunda chamada busca a lista fresca já
      // com as duas trocas aplicadas, evitando um estado intermediário.
      await atualizar(atual.id, { ordem: vizinho.ordem });
      await atualizar(vizinho.id, { ordem: atual.ordem });
    },
    [itens, atualizar],
  );

  return {
    itens,
    carregando: isLoading,
    erro: error instanceof Error ? error.message : null,
    criar,
    atualizar,
    remover,
    mover,
    recarregar: () => {
      void mutate();
    },
  };
}
