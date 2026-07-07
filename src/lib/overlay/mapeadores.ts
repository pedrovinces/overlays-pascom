import 'server-only';
import type {
  Cantico,
  ContagemState,
  ItemTicker,
  LegendaAtual,
  LiveBugState,
  LowerThirdState,
  ProjetoResumo,
  Template,
  TemplateConfig,
  TickerConfig,
} from './types';

// Este módulo só faz a tradução entre o formato das linhas do Postgres
// (snake_case) e os tipos usados no resto da aplicação (camelCase). Não
// faz nenhuma consulta ao banco — isso fica em repositorio.ts e snapshot.ts.

export interface ProjetoRow {
  id: string;
  nome: string;
  data_celebracao: string | null;
  token_saida: string;
  ativo: boolean;
  template_id: string | null;
  criado_em: string;
}

export function mapProjetoRow(row: ProjetoRow): ProjetoResumo {
  return {
    id: row.id,
    nome: row.nome,
    dataCelebracao: row.data_celebracao,
    tokenSaida: row.token_saida,
    ativo: row.ativo,
    templateId: row.template_id,
    criadoEm: row.criado_em,
  };
}

export interface EstadoOverlayRow {
  legenda_atual: LegendaAtual;
  lower_third: LowerThirdState;
  ticker: TickerConfig;
  live_bug: LiveBugState;
  contagem: ContagemState;
  atualizado_em: string;
}

export interface ItemTickerRow {
  id: string;
  projeto_id: string;
  tipo: ItemTicker['tipo'];
  texto: string;
  ordem: number;
  ativo: boolean;
}

export function mapItemTickerRow(row: ItemTickerRow): ItemTicker {
  return {
    id: row.id,
    projetoId: row.projeto_id,
    tipo: row.tipo,
    texto: row.texto,
    ordem: row.ordem,
    ativo: row.ativo,
  };
}

export interface CanticoRow {
  id: string;
  titulo: string;
  blocos: Cantico['blocos'];
  criado_em: string;
}

export function mapCanticoRow(row: CanticoRow): Cantico {
  return {
    id: row.id,
    titulo: row.titulo,
    blocos: row.blocos,
    criadoEm: row.criado_em,
  };
}

export interface TemplateRow {
  id: string;
  nome: string;
  descricao: string;
  config: TemplateConfig;
  criado_em: string;
}

export function mapTemplateRow(row: TemplateRow): Template {
  return {
    id: row.id,
    nome: row.nome,
    descricao: row.descricao,
    config: row.config,
    criadoEm: row.criado_em,
  };
}
