import { NextResponse } from 'next/server';
import { exigirSessaoApi } from '@/lib/auth/sessao';
import { ErroValidacao } from '@/lib/api/erro-validacao';
import { respostaErro, respostaNaoEncontrado } from '@/lib/api/respostas';
import {
  comoBooleano,
  comoEnum,
  comoNumero,
  comoNumeroOuNulo,
  comoObjeto,
  comoTexto,
  comoTextoOuNulo,
} from '@/lib/api/validacao';
import { atualizarEstadoOverlay, buscarProjetoPorId, montarSnapshot, revalidarEPublicar } from '@/lib/overlay/snapshot';
import type { ContagemState, EstadoOverlayPatch, LegendaAtual, LiveBugState, LowerThirdState, TickerConfig } from '@/lib/overlay/types';
import { validarSlotLowerThird } from '@/lib/overlay/validacao';

type Contexto = { params: Promise<{ id: string }> };

function validarLegenda(valor: unknown): LegendaAtual {
  const v = comoObjeto(valor, 'legenda');
  return {
    canticoId: comoTextoOuNulo(v.canticoId, 'legenda.canticoId'),
    canticoTitulo: comoTextoOuNulo(v.canticoTitulo, 'legenda.canticoTitulo'),
    blocoIndex: comoNumeroOuNulo(v.blocoIndex, 'legenda.blocoIndex'),
    totalBlocos: comoNumeroOuNulo(v.totalBlocos, 'legenda.totalBlocos'),
    tipoBloco: v.tipoBloco == null ? null : comoEnum(v.tipoBloco, 'legenda.tipoBloco', ['estrofe', 'refrao'] as const),
    numero: comoNumeroOuNulo(v.numero, 'legenda.numero'),
    texto: comoTexto(v.texto, 'legenda.texto', { obrigatorio: false }),
    visivel: comoBooleano(v.visivel, 'legenda.visivel'),
  };
}

function validarLowerThird(valor: unknown): LowerThirdState {
  const v = comoObjeto(valor, 'lowerThird');
  if (!Array.isArray(v.slots)) throw new ErroValidacao('Campo "lowerThird.slots" deve ser uma lista.');
  return {
    slots: v.slots.map(validarSlotLowerThird),
    slotAtivoId: comoTextoOuNulo(v.slotAtivoId, 'lowerThird.slotAtivoId'),
    visivel: comoBooleano(v.visivel, 'lowerThird.visivel'),
    autoEsconderSegundos: comoNumero(v.autoEsconderSegundos, 'lowerThird.autoEsconderSegundos'),
  };
}

function validarTicker(valor: unknown): TickerConfig {
  const v = comoObjeto(valor, 'ticker');
  return {
    ativo: comoBooleano(v.ativo, 'ticker.ativo'),
    velocidade: comoNumero(v.velocidade, 'ticker.velocidade'),
  };
}

function validarLiveBug(valor: unknown): LiveBugState {
  const v = comoObjeto(valor, 'liveBug');
  return { ativo: comoBooleano(v.ativo, 'liveBug.ativo') };
}

function validarContagem(valor: unknown): ContagemState {
  const v = comoObjeto(valor, 'contagem');
  return {
    ativo: comoBooleano(v.ativo, 'contagem.ativo'),
    alvoDatetime: comoTextoOuNulo(v.alvoDatetime, 'contagem.alvoDatetime'),
    aoChegarZero: comoEnum(v.aoChegarZero, 'contagem.aoChegarZero', ['ao_vivo', 'mensagem'] as const),
    mensagemTransicao: comoTexto(v.mensagemTransicao, 'contagem.mensagemTransicao', { obrigatorio: false }),
  };
}

function validarPatch(corpo: unknown): EstadoOverlayPatch {
  const v = comoObjeto(corpo, 'corpo');
  const patch: EstadoOverlayPatch = {};
  if ('legenda' in v) patch.legenda = validarLegenda(v.legenda);
  if ('lowerThird' in v) patch.lowerThird = validarLowerThird(v.lowerThird);
  if ('ticker' in v) patch.ticker = validarTicker(v.ticker);
  if ('liveBug' in v) patch.liveBug = validarLiveBug(v.liveBug);
  if ('contagem' in v) patch.contagem = validarContagem(v.contagem);
  if (Object.keys(patch).length === 0) {
    throw new ErroValidacao('Informe ao menos um widget para atualizar (legenda, lowerThird, ticker, liveBug ou contagem).');
  }
  return patch;
}

export async function GET(_req: Request, { params }: Contexto) {
  const negado = await exigirSessaoApi();
  if (negado) return negado;
  try {
    const { id } = await params;
    const projeto = await buscarProjetoPorId(id);
    if (!projeto) return respostaNaoEncontrado('Projeto não encontrado.');
    const snapshot = await montarSnapshot(projeto);
    return NextResponse.json(snapshot);
  } catch (erro) {
    return respostaErro(erro);
  }
}

export async function PATCH(req: Request, { params }: Contexto) {
  const negado = await exigirSessaoApi();
  if (negado) return negado;
  try {
    const { id } = await params;
    const corpo = await req.json().catch(() => {
      throw new ErroValidacao('Corpo da requisição inválido.');
    });
    const patch = validarPatch(corpo);
    const projeto = await buscarProjetoPorId(id);
    if (!projeto) return respostaNaoEncontrado('Projeto não encontrado.');
    await atualizarEstadoOverlay(id, patch);
    const snapshot = await revalidarEPublicar(id);
    return NextResponse.json(snapshot);
  } catch (erro) {
    return respostaErro(erro);
  }
}
