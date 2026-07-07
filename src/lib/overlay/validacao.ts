import { ErroValidacao } from '@/lib/api/erro-validacao';
import { comoEnum, comoNumero, comoNumeroOuNulo, comoObjeto, comoTexto } from '@/lib/api/validacao';
import type { BlocoCantico, LowerThirdSlot, TemplateConfig } from './types';

export const TIPOS_ITEM_TICKER = ['aviso', 'intencao', 'aniversariante'] as const;

export function validarBlocoCantico(valor: unknown, indice: number): BlocoCantico {
  const v = comoObjeto(valor, `blocos[${indice}]`);
  return {
    tipo: comoEnum(v.tipo, `blocos[${indice}].tipo`, ['estrofe', 'refrao'] as const),
    numero: comoNumeroOuNulo(v.numero, `blocos[${indice}].numero`),
    texto: comoTexto(v.texto, `blocos[${indice}].texto`),
  };
}

export function validarBlocosCantico(valor: unknown): BlocoCantico[] {
  if (!Array.isArray(valor)) throw new ErroValidacao('Campo "blocos" deve ser uma lista.');
  return valor.map(validarBlocoCantico);
}

export function validarSlotLowerThird(valor: unknown, indice: number): LowerThirdSlot {
  const v = comoObjeto(valor, `slots[${indice}]`);
  return {
    id: comoTexto(v.id, `slots[${indice}].id`),
    rotulo: comoTexto(v.rotulo, `slots[${indice}].rotulo`, { obrigatorio: false }),
    nome: comoTexto(v.nome, `slots[${indice}].nome`, { obrigatorio: false }),
    funcao: comoTexto(v.funcao, `slots[${indice}].funcao`, { obrigatorio: false }),
    leitura: comoTexto(v.leitura, `slots[${indice}].leitura`, { obrigatorio: false }),
    tempoLiturgico: comoTexto(v.tempoLiturgico, `slots[${indice}].tempoLiturgico`, { obrigatorio: false }),
  };
}

export function validarSlotsLowerThird(valor: unknown): LowerThirdSlot[] {
  if (!Array.isArray(valor)) throw new ErroValidacao('Campo "slots" deve ser uma lista.');
  return valor.map(validarSlotLowerThird);
}

export function validarTemplateConfig(valor: unknown): TemplateConfig {
  const v = comoObjeto(valor, 'config');
  const lowerThird = comoObjeto(v.lowerThird, 'config.lowerThird');
  const ticker = comoObjeto(v.ticker, 'config.ticker');
  const itensTickerPadrao = Array.isArray(v.itensTickerPadrao) ? v.itensTickerPadrao : [];

  return {
    lowerThird: {
      slots: validarSlotsLowerThird(lowerThird.slots ?? []),
      autoEsconderSegundos: comoNumero(lowerThird.autoEsconderSegundos, 'config.lowerThird.autoEsconderSegundos'),
    },
    ticker: {
      velocidade: comoNumero(ticker.velocidade, 'config.ticker.velocidade'),
    },
    itensTickerPadrao: itensTickerPadrao.map((item, indice) => {
      const vi = comoObjeto(item, `config.itensTickerPadrao[${indice}]`);
      return {
        tipo: comoEnum(vi.tipo, `config.itensTickerPadrao[${indice}].tipo`, TIPOS_ITEM_TICKER),
        texto: comoTexto(vi.texto, `config.itensTickerPadrao[${indice}].texto`),
        ordem: comoNumero(vi.ordem, `config.itensTickerPadrao[${indice}].ordem`),
      };
    }),
  };
}
