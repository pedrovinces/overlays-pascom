'use client';

import { useEffect } from 'react';
import useSWR from 'swr';
import { useOverlayRealtime } from './useOverlayRealtime';
import { lerSnapshotLocal, salvarSnapshotLocal } from '@/lib/overlay/cache-local';
import type { EstadoOverlaySnapshot } from '@/lib/overlay/types';

async function buscarSnapshot(url: string): Promise<EstadoOverlaySnapshot> {
  const resposta = await fetch(url, { cache: 'no-store' });
  if (!resposta.ok) throw new Error(`Falha ao buscar estado (${resposta.status}).`);
  return resposta.json();
}

/**
 * Hook usado por todas as páginas de saída (legenda, lower third, ticker,
 * bug ao vivo): busca o estado inicial do servidor, assina o canal de
 * tempo real para atualizações ao vivo, e guarda uma cópia no
 * localStorage para uma queda breve de conexão não apagar o overlay.
 */
export function useOverlaySaida(token: string): EstadoOverlaySnapshot | null {
  const chave = `/api/saida/${token}/estado`;
  const { data, mutate } = useSWR<EstadoOverlaySnapshot>(chave, buscarSnapshot);

  // Semeia o SWR com o último snapshot salvo no navegador enquanto a
  // resposta do servidor não chega. Só pode rodar no cliente (localStorage
  // não existe no servidor), por isso é feito aqui e não em fallbackData.
  useEffect(() => {
    if (data !== undefined) return;
    const cache = lerSnapshotLocal(token);
    if (cache) void mutate(cache, { revalidate: false });
  }, [token, data, mutate]);

  useEffect(() => {
    if (data) salvarSnapshotLocal(token, data);
  }, [token, data]);

  useOverlayRealtime({
    token,
    onSnapshot: (snapshot) => {
      salvarSnapshotLocal(token, snapshot);
      void mutate(snapshot, { revalidate: false });
    },
    onReconectar: () => {
      void mutate();
    },
  });

  return data ?? null;
}
