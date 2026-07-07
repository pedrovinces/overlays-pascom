// Tipos compartilhados entre o painel de controle, as rotas de API e as
// páginas de saída. Os campos aqui espelham exatamente o formato salvo
// dentro das colunas jsonb do Supabase (ver supabase/schema.sql), então
// nenhuma tradução extra é necessária ao ler/gravar no banco.

export type TipoBloco = 'estrofe' | 'refrao';

export interface BlocoCantico {
  tipo: TipoBloco;
  /** Número da estrofe (1, 2, 3...). Refrão normalmente não numera. */
  numero: number | null;
  texto: string;
}

export interface Cantico {
  id: string;
  titulo: string;
  blocos: BlocoCantico[];
  criadoEm: string;
}

export interface LegendaAtual {
  canticoId: string | null;
  canticoTitulo: string | null;
  blocoIndex: number | null;
  totalBlocos: number | null;
  tipoBloco: TipoBloco | null;
  numero: number | null;
  texto: string;
  visivel: boolean;
}

export interface LowerThirdSlot {
  id: string;
  rotulo: string;
  nome: string;
  funcao: string;
  leitura: string;
  tempoLiturgico: string;
}

export interface LowerThirdState {
  slots: LowerThirdSlot[];
  slotAtivoId: string | null;
  visivel: boolean;
  /** 0 (ou null) desativa o auto-esconder. */
  autoEsconderSegundos: number;
}

export interface TickerConfig {
  ativo: boolean;
  /** Velocidade da rolagem contínua, em pixels por segundo. */
  velocidade: number;
}

export type TipoItemTicker = 'aviso' | 'intencao' | 'aniversariante';

export interface ItemTicker {
  id: string;
  projetoId: string;
  tipo: TipoItemTicker;
  texto: string;
  ordem: number;
  ativo: boolean;
}

export interface LiveBugState {
  ativo: boolean;
}

export type ModoAoChegarZero = 'ao_vivo' | 'mensagem';

export interface ContagemState {
  ativo: boolean;
  /** Data/hora alvo em ISO 8601 (com timezone). */
  alvoDatetime: string | null;
  aoChegarZero: ModoAoChegarZero;
  mensagemTransicao: string;
}

export interface ProjetoResumo {
  id: string;
  nome: string;
  dataCelebracao: string | null;
  tokenSaida: string;
  ativo: boolean;
  templateId: string | null;
  criadoEm: string;
}

/** Estado completo publicado via broadcast e consumido pelas páginas de saída. */
export interface EstadoOverlaySnapshot {
  projeto: { id: string; nome: string; ativo: boolean };
  legenda: LegendaAtual;
  lowerThird: LowerThirdState;
  ticker: TickerConfig & { itens: ItemTicker[] };
  liveBug: LiveBugState;
  contagem: ContagemState;
  atualizadoEm: string;
}

/** Corpo aceito por PATCH /api/projetos/[id]/estado — cada chave substitui o valor inteiro daquele widget. */
export interface EstadoOverlayPatch {
  legenda?: LegendaAtual;
  lowerThird?: LowerThirdState;
  ticker?: TickerConfig;
  liveBug?: LiveBugState;
  contagem?: ContagemState;
}

export interface TemplateConfig {
  lowerThird: {
    slots: LowerThirdSlot[];
    autoEsconderSegundos: number;
  };
  ticker: {
    velocidade: number;
  };
  itensTickerPadrao: { tipo: TipoItemTicker; texto: string; ordem: number }[];
}

export interface Template {
  id: string;
  nome: string;
  descricao: string;
  config: TemplateConfig;
  criadoEm: string;
}
