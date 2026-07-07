import type { EstadoOverlaySnapshot } from './types';

// Módulo utilitário simples (sem "use client"): só é seguro chamar estas
// funções a partir de componentes de cliente, já que dependem de
// `window.localStorage`. Usado pelas páginas de saída (todas client-side).

const PREFIXO = 'overlays-pascom:estado:';

/**
 * Guarda o último estado recebido no navegador da página de saída. Se a
 * conexão cair por um instante, a Fonte de Navegador do OBS continua
 * mostrando o último conteúdo válido em vez de ficar em branco.
 */
export function salvarSnapshotLocal(token: string, snapshot: EstadoOverlaySnapshot): void {
  try {
    window.localStorage.setItem(PREFIXO + token, JSON.stringify(snapshot));
  } catch {
    // localStorage indisponível (ex.: navegação privada) — segue sem cache.
  }
}

export function lerSnapshotLocal(token: string): EstadoOverlaySnapshot | null {
  try {
    const bruto = window.localStorage.getItem(PREFIXO + token);
    return bruto ? (JSON.parse(bruto) as EstadoOverlaySnapshot) : null;
  } catch {
    return null;
  }
}
