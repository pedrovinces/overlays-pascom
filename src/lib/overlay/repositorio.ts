import 'server-only';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { gerarTokenSaida } from '@/lib/util/token';
import { contagemPadrao, legendaAtualPadrao, liveBugPadrao, lowerThirdPadrao, tickerConfigPadrao } from './defaults';
import { mapCanticoRow, mapItemTickerRow, mapProjetoRow, mapTemplateRow } from './mapeadores';
import type { BlocoCantico, Cantico, ItemTicker, ProjetoResumo, Template, TemplateConfig } from './types';

// ---------------------------------------------------------------------
// Templates
// ---------------------------------------------------------------------

export async function listarTemplates(): Promise<Template[]> {
  const { data, error } = await supabaseAdmin().from('templates').select('*').order('criado_em', { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapTemplateRow);
}

export async function buscarTemplatePorId(id: string): Promise<Template | null> {
  const { data, error } = await supabaseAdmin().from('templates').select('*').eq('id', id).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapTemplateRow(data) : null;
}

export async function criarTemplate(input: { nome: string; descricao: string; config: TemplateConfig }): Promise<Template> {
  const { data, error } = await supabaseAdmin()
    .from('templates')
    .insert({ nome: input.nome, descricao: input.descricao, config: input.config })
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return mapTemplateRow(data);
}

export async function atualizarTemplate(
  id: string,
  input: Partial<{ nome: string; descricao: string; config: TemplateConfig }>,
): Promise<Template> {
  const { data, error } = await supabaseAdmin().from('templates').update(input).eq('id', id).select('*').single();
  if (error) throw new Error(error.message);
  return mapTemplateRow(data);
}

export async function excluirTemplate(id: string): Promise<void> {
  const { error } = await supabaseAdmin().from('templates').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// ---------------------------------------------------------------------
// Projetos (celebrações)
// ---------------------------------------------------------------------

const COLUNAS_PROJETO = 'id, nome, data_celebracao, token_saida, ativo, template_id, criado_em';

export async function listarProjetos(): Promise<ProjetoResumo[]> {
  const { data, error } = await supabaseAdmin()
    .from('projetos')
    .select(COLUNAS_PROJETO)
    .order('criado_em', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapProjetoRow);
}

export async function criarProjeto(input: {
  nome: string;
  dataCelebracao: string | null;
  templateId: string | null;
}): Promise<ProjetoResumo> {
  let config: TemplateConfig | null = null;
  if (input.templateId) {
    const template = await buscarTemplatePorId(input.templateId);
    config = template?.config ?? null;
  }

  const { data, error } = await supabaseAdmin()
    .from('projetos')
    .insert({
      nome: input.nome,
      data_celebracao: input.dataCelebracao,
      token_saida: gerarTokenSaida(),
      template_id: input.templateId,
    })
    .select(COLUNAS_PROJETO)
    .single();
  if (error) throw new Error(error.message);
  const projeto = mapProjetoRow(data);

  const { error: erroEstado } = await supabaseAdmin()
    .from('estados_overlay')
    .insert({
      projeto_id: projeto.id,
      legenda_atual: legendaAtualPadrao(),
      lower_third: lowerThirdPadrao(config?.lowerThird),
      ticker: tickerConfigPadrao(config?.ticker),
      live_bug: liveBugPadrao(),
      contagem: contagemPadrao(),
    });
  if (erroEstado) throw new Error(erroEstado.message);

  if (config?.itensTickerPadrao?.length) {
    const { error: erroItens } = await supabaseAdmin()
      .from('itens_ticker')
      .insert(
        config.itensTickerPadrao.map((item) => ({
          projeto_id: projeto.id,
          tipo: item.tipo,
          texto: item.texto,
          ordem: item.ordem,
          ativo: true,
        })),
      );
    if (erroItens) throw new Error(erroItens.message);
  }

  return projeto;
}

export async function atualizarProjeto(
  id: string,
  input: Partial<{ nome: string; dataCelebracao: string | null; ativo: boolean }>,
): Promise<ProjetoResumo> {
  const colunas: Record<string, unknown> = {};
  if (input.nome !== undefined) colunas.nome = input.nome;
  if (input.dataCelebracao !== undefined) colunas.data_celebracao = input.dataCelebracao;
  if (input.ativo !== undefined) colunas.ativo = input.ativo;

  const { data, error } = await supabaseAdmin()
    .from('projetos')
    .update(colunas)
    .eq('id', id)
    .select(COLUNAS_PROJETO)
    .single();
  if (error) throw new Error(error.message);
  return mapProjetoRow(data);
}

export async function excluirProjeto(id: string): Promise<void> {
  const { error } = await supabaseAdmin().from('projetos').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// ---------------------------------------------------------------------
// Cânticos
// ---------------------------------------------------------------------

export async function listarCanticos(): Promise<Cantico[]> {
  const { data, error } = await supabaseAdmin().from('canticos').select('*').order('titulo', { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapCanticoRow);
}

export async function buscarCanticoPorId(id: string): Promise<Cantico | null> {
  const { data, error } = await supabaseAdmin().from('canticos').select('*').eq('id', id).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapCanticoRow(data) : null;
}

export async function criarCantico(input: { titulo: string; blocos: BlocoCantico[] }): Promise<Cantico> {
  const { data, error } = await supabaseAdmin()
    .from('canticos')
    .insert({ titulo: input.titulo, blocos: input.blocos })
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return mapCanticoRow(data);
}

export async function atualizarCantico(
  id: string,
  input: Partial<{ titulo: string; blocos: BlocoCantico[] }>,
): Promise<Cantico> {
  const colunas: Record<string, unknown> = {};
  if (input.titulo !== undefined) colunas.titulo = input.titulo;
  if (input.blocos !== undefined) colunas.blocos = input.blocos;

  const { data, error } = await supabaseAdmin().from('canticos').update(colunas).eq('id', id).select('*').single();
  if (error) throw new Error(error.message);
  return mapCanticoRow(data);
}

export async function excluirCantico(id: string): Promise<void> {
  const { error } = await supabaseAdmin().from('canticos').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// ---------------------------------------------------------------------
// Itens do ticker — CRUD de gestão (a leitura "ao vivo" fica em snapshot.ts)
// ---------------------------------------------------------------------

const COLUNAS_ITEM_TICKER = 'id, projeto_id, tipo, texto, ordem, ativo';

export async function criarItemTicker(input: {
  projetoId: string;
  tipo: ItemTicker['tipo'];
  texto: string;
  ordem: number;
}): Promise<ItemTicker> {
  const { data, error } = await supabaseAdmin()
    .from('itens_ticker')
    .insert({ projeto_id: input.projetoId, tipo: input.tipo, texto: input.texto, ordem: input.ordem, ativo: true })
    .select(COLUNAS_ITEM_TICKER)
    .single();
  if (error) throw new Error(error.message);
  return mapItemTickerRow(data);
}

export async function atualizarItemTicker(
  id: string,
  input: Partial<{ tipo: ItemTicker['tipo']; texto: string; ordem: number; ativo: boolean }>,
): Promise<ItemTicker> {
  const { data, error } = await supabaseAdmin()
    .from('itens_ticker')
    .update(input)
    .eq('id', id)
    .select(COLUNAS_ITEM_TICKER)
    .single();
  if (error) throw new Error(error.message);
  return mapItemTickerRow(data);
}

export async function excluirItemTicker(id: string): Promise<void> {
  const { error } = await supabaseAdmin().from('itens_ticker').delete().eq('id', id);
  if (error) throw new Error(error.message);
}
