import 'server-only';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { EVENTO_ESTADO, nomeCanalOverlay } from './canal';
import { type EstadoOverlayRow, mapItemTickerRow, mapProjetoRow } from './mapeadores';
import type { EstadoOverlayPatch, EstadoOverlaySnapshot, ItemTicker, ProjetoResumo } from './types';

// ---------------------------------------------------------------------
// Leitura
// ---------------------------------------------------------------------

export async function buscarProjetoPorId(projetoId: string): Promise<ProjetoResumo | null> {
  const { data, error } = await supabaseAdmin()
    .from('projetos')
    .select('id, nome, data_celebracao, token_saida, ativo, template_id, criado_em')
    .eq('id', projetoId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapProjetoRow(data) : null;
}

export async function buscarProjetoPorToken(token: string): Promise<ProjetoResumo | null> {
  const { data, error } = await supabaseAdmin()
    .from('projetos')
    .select('id, nome, data_celebracao, token_saida, ativo, template_id, criado_em')
    .eq('token_saida', token)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapProjetoRow(data) : null;
}

/** Itens do ticker ativos, em ordem — o que as páginas de saída mostram. */
export async function listarItensTickerAtivos(projetoId: string): Promise<ItemTicker[]> {
  const { data, error } = await supabaseAdmin()
    .from('itens_ticker')
    .select('id, projeto_id, tipo, texto, ordem, ativo')
    .eq('projeto_id', projetoId)
    .eq('ativo', true)
    .order('ordem', { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapItemTickerRow);
}

/** Todos os itens do ticker (ativos e inativos) — para a tela de gestão no painel. */
export async function listarTodosItensTicker(projetoId: string): Promise<ItemTicker[]> {
  const { data, error } = await supabaseAdmin()
    .from('itens_ticker')
    .select('id, projeto_id, tipo, texto, ordem, ativo')
    .eq('projeto_id', projetoId)
    .order('ordem', { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapItemTickerRow);
}

/** Monta o snapshot completo (estado + itens do ticker ativos) para um projeto já carregado. */
export async function montarSnapshot(projeto: ProjetoResumo): Promise<EstadoOverlaySnapshot> {
  const [estadoResultado, itensTicker] = await Promise.all([
    supabaseAdmin()
      .from('estados_overlay')
      .select('legenda_atual, lower_third, ticker, live_bug, contagem, atualizado_em')
      .eq('projeto_id', projeto.id)
      .single(),
    listarItensTickerAtivos(projeto.id),
  ]);

  if (estadoResultado.error) throw new Error(estadoResultado.error.message);
  const estado = estadoResultado.data as EstadoOverlayRow;

  return {
    projeto: { id: projeto.id, nome: projeto.nome, ativo: projeto.ativo },
    legenda: estado.legenda_atual,
    lowerThird: estado.lower_third,
    ticker: { ...estado.ticker, itens: itensTicker },
    liveBug: estado.live_bug,
    contagem: estado.contagem,
    atualizadoEm: estado.atualizado_em,
  };
}

// ---------------------------------------------------------------------
// Escrita + publicação em tempo real
// ---------------------------------------------------------------------

export async function atualizarEstadoOverlay(projetoId: string, patch: EstadoOverlayPatch): Promise<void> {
  const colunas: Record<string, unknown> = { atualizado_em: new Date().toISOString() };
  if (patch.legenda !== undefined) colunas.legenda_atual = patch.legenda;
  if (patch.lowerThird !== undefined) colunas.lower_third = patch.lowerThird;
  if (patch.ticker !== undefined) colunas.ticker = patch.ticker;
  if (patch.liveBug !== undefined) colunas.live_bug = patch.liveBug;
  if (patch.contagem !== undefined) colunas.contagem = patch.contagem;

  const { error } = await supabaseAdmin().from('estados_overlay').update(colunas).eq('projeto_id', projetoId);
  if (error) throw new Error(error.message);
}

/** Publica um snapshot no canal de broadcast do projeto via REST (sem precisar manter socket aberto). */
export async function publicarSnapshot(tokenSaida: string, snapshot: EstadoOverlaySnapshot): Promise<void> {
  const canal = supabaseAdmin().channel(nomeCanalOverlay(tokenSaida));
  try {
    await canal.httpSend(EVENTO_ESTADO, snapshot);
  } finally {
    await supabaseAdmin().removeChannel(canal);
  }
}

/**
 * Função de conveniência usada por toda rota de API que altera o estado de
 * um projeto (o estado em si ou os itens do ticker): recarrega o snapshot
 * completo do banco e publica para quem estiver conectado. Retorna o
 * snapshot para a própria resposta HTTP também poder usá-lo.
 */
export async function revalidarEPublicar(projetoId: string): Promise<EstadoOverlaySnapshot> {
  const projeto = await buscarProjetoPorId(projetoId);
  if (!projeto) throw new Error('Projeto não encontrado.');
  const snapshot = await montarSnapshot(projeto);
  await publicarSnapshot(projeto.tokenSaida, snapshot);
  return snapshot;
}
