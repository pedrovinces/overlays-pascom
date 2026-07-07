import type {
  ContagemState,
  LegendaAtual,
  LiveBugState,
  LowerThirdState,
  TemplateConfig,
  TickerConfig,
} from './types';

export function legendaAtualPadrao(): LegendaAtual {
  return {
    canticoId: null,
    canticoTitulo: null,
    blocoIndex: null,
    totalBlocos: null,
    tipoBloco: null,
    numero: null,
    texto: '',
    visivel: false,
  };
}

export function lowerThirdPadrao(config?: TemplateConfig['lowerThird']): LowerThirdState {
  return {
    slots: config?.slots ?? [],
    slotAtivoId: null,
    visivel: false,
    autoEsconderSegundos: config?.autoEsconderSegundos ?? 8,
  };
}

export function tickerConfigPadrao(config?: TemplateConfig['ticker']): TickerConfig {
  return {
    ativo: false,
    velocidade: config?.velocidade ?? 60,
  };
}

export function liveBugPadrao(): LiveBugState {
  return { ativo: false };
}

export function contagemPadrao(): ContagemState {
  return {
    ativo: false,
    alvoDatetime: null,
    aoChegarZero: 'mensagem',
    mensagemTransicao: 'Iniciando...',
  };
}

export function templateConfigVazio(): TemplateConfig {
  return {
    lowerThird: { slots: [], autoEsconderSegundos: 8 },
    ticker: { velocidade: 60 },
    itensTickerPadrao: [],
  };
}

let contadorId = 0;

/** Gera um id curto e legível para um novo slot de lower third (não precisa ser um uuid). */
export function gerarIdSlot(): string {
  contadorId += 1;
  return `slot-${Date.now().toString(36)}-${contadorId}`;
}
