'use client';

import { useCallback, useState } from 'react';
import useSWR from 'swr';
import { chamarApi } from '@/lib/api/cliente';
import type { EstadoOverlayPatch, EstadoOverlaySnapshot } from '@/lib/overlay/types';

/**
 * Estado ao vivo de um projeto (todos os widgets) + função para salvar.
 * Cada `salvar()` já faz o PATCH e atualiza a tela com a resposta do
 * servidor — não existe um "rascunho" local separado do que está no ar,
 * de propósito: o que a equipe vê no painel é sempre o mesmo valor que
 * acabou de ir para a saída.
 */
export function useEstadoOverlay(projetoId: string) {
  const chave = `/api/projetos/${projetoId}/estado`;
  const {
    data: estado,
    error,
    isLoading,
    mutate,
  } = useSWR<EstadoOverlaySnapshot>(chave, (url: string) => chamarApi<EstadoOverlaySnapshot>(url, { method: 'GET' }));
  const [salvando, setSalvando] = useState(false);
  const [erroSalvar, setErroSalvar] = useState<string | null>(null);

  const salvar = useCallback(
    async (patch: EstadoOverlayPatch) => {
      setSalvando(true);
      setErroSalvar(null);
      try {
        const dados = await chamarApi<EstadoOverlaySnapshot>(chave, { method: 'PATCH', corpo: patch });
        await mutate(dados, { revalidate: false });
        return dados;
      } catch (e) {
        setErroSalvar(e instanceof Error ? e.message : 'Erro inesperado.');
        throw e;
      } finally {
        setSalvando(false);
      }
    },
    [chave, mutate],
  );

  return {
    estado: estado ?? null,
    carregando: isLoading,
    erro: erroSalvar ?? (error instanceof Error ? error.message : null),
    salvando,
    salvar,
    recarregar: () => {
      void mutate();
    },
  };
}
