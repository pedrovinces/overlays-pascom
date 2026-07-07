// Convenção de nome de canal do Supabase Realtime, compartilhada entre o
// servidor (que publica) e o navegador (que assina). Não importa nada de
// servidor nem de navegador — pode ser usado dos dois lados.

/** Nome do canal de broadcast usado por um projeto, a partir do seu token de saída. */
export function nomeCanalOverlay(tokenSaida: string): string {
  return `overlay:${tokenSaida}`;
}

/** Nome do evento de broadcast que carrega o snapshot completo do estado. */
export const EVENTO_ESTADO = 'estado';
