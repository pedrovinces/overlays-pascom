import { NextResponse } from 'next/server';
import { exigirSessaoApi } from '@/lib/auth/sessao';
import { ErroValidacao } from '@/lib/api/erro-validacao';
import { respostaErro } from '@/lib/api/respostas';
import { comoBooleano, comoEnum, comoNumero, comoTexto } from '@/lib/api/validacao';
import { atualizarItemTicker, excluirItemTicker } from '@/lib/overlay/repositorio';
import { listarTodosItensTicker, revalidarEPublicar } from '@/lib/overlay/snapshot';
import { TIPOS_ITEM_TICKER } from '@/lib/overlay/validacao';

type Contexto = { params: Promise<{ id: string; itemId: string }> };

export async function PATCH(req: Request, { params }: Contexto) {
  const negado = await exigirSessaoApi();
  if (negado) return negado;
  try {
    const { id, itemId } = await params;
    const corpo = await req.json().catch(() => {
      throw new ErroValidacao('Corpo da requisição inválido.');
    });

    const input: Partial<{ tipo: (typeof TIPOS_ITEM_TICKER)[number]; texto: string; ordem: number; ativo: boolean }> = {};
    if ('tipo' in corpo) input.tipo = comoEnum(corpo.tipo, 'tipo', TIPOS_ITEM_TICKER);
    if ('texto' in corpo) input.texto = comoTexto(corpo.texto, 'texto');
    if ('ordem' in corpo) input.ordem = comoNumero(corpo.ordem, 'ordem');
    if ('ativo' in corpo) input.ativo = comoBooleano(corpo.ativo, 'ativo');

    await atualizarItemTicker(itemId, input);
    const [itens, snapshot] = await Promise.all([listarTodosItensTicker(id), revalidarEPublicar(id)]);
    return NextResponse.json({ itens, snapshot });
  } catch (erro) {
    return respostaErro(erro);
  }
}

export async function DELETE(_req: Request, { params }: Contexto) {
  const negado = await exigirSessaoApi();
  if (negado) return negado;
  try {
    const { id, itemId } = await params;
    await excluirItemTicker(itemId);
    const [itens, snapshot] = await Promise.all([listarTodosItensTicker(id), revalidarEPublicar(id)]);
    return NextResponse.json({ itens, snapshot });
  } catch (erro) {
    return respostaErro(erro);
  }
}
