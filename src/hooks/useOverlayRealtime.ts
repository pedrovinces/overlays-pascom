'use client';

import { useEffect, useRef } from 'react';
import { supabaseRealtime } from '@/lib/supabase/realtime-client';
import { EVENTO_ESTADO, nomeCanalOverlay } from '@/lib/overlay/canal';
import type { EstadoOverlaySnapshot } from '@/lib/overlay/types';

interface OpcoesOverlayRealtime {
  /** Token de saída do projeto. Passe `null` para não assinar nenhum canal ainda. */
  token: string | null;
  onSnapshot: (snapshot: EstadoOverlaySnapshot) => void;
  /** Chamado quando a conexão volta depois de cair (não na primeira conexão). */
  onReconectar?: () => void;
}

/**
 * Assina o canal de broadcast do Realtime para um projeto e chama
 * `onSnapshot` sempre que o painel publicar uma atualização. Não faz a
 * busca inicial do estado — isso fica por conta de quem chama (ver
 * useOverlaySaida, que combina busca inicial + este hook).
 */
export function useOverlayRealtime({ token, onSnapshot, onReconectar }: OpcoesOverlayRealtime): void {
  const onSnapshotRef = useRef(onSnapshot);
  const onReconectarRef = useRef(onReconectar);

  // Mantém as refs atualizadas depois de cada render (não durante), para
  // o efeito abaixo poder chamar sempre a versão mais recente dos
  // callbacks sem precisar reassinar o canal a cada mudança deles.
  useEffect(() => {
    onSnapshotRef.current = onSnapshot;
    onReconectarRef.current = onReconectar;
  });

  useEffect(() => {
    if (!token) return;

    const supabase = supabaseRealtime();
    const canal = supabase.channel(nomeCanalOverlay(token));
    let conectouAntes = false;

    canal
      .on('broadcast', { event: EVENTO_ESTADO }, ({ payload }) => {
        onSnapshotRef.current(payload as EstadoOverlaySnapshot);
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          if (conectouAntes) {
            onReconectarRef.current?.();
          }
          conectouAntes = true;
        }
      });

    return () => {
      supabase.removeChannel(canal);
    };
  }, [token]);
}
