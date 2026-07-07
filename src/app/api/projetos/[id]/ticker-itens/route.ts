import { NextResponse } from 'next/server';
import { exigirSessaoApi } from '@/lib/auth/sessao';
import { ErroValidacao } from '@/lib/api/erro-validacao';
import { respostaErro } from '@/lib/api/respostas';
import { comoEnum, comoNumero, comoTexto } from '@/lib/api/validacao';
import { criarItemTicker } from '@/lib/overlay/repositorio';
import { listarTodosItensTicker, revalidarEPublicar } from '@/lib/overlay/snapshot';
import { TIPOS_ITEM_TICKER } from '@/lib/overlay/validacao';

type Contexto = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Contexto) {
  const negado = await exigirSessaoApi();
  if (negado) return negado;
  try {
    const { id } = await params;
    const itens = await listarTodosItensTicker(id);
    return NextResponse.json({ itens });
  } catch (erro) {
    return respostaErro(erro);
  }
}

export async function POST(req: Request, { params }: Contexto) {
  const negado = await exigirSessaoApi();
  if (negado) return negado;
  try {
    const { id } = await params;
    const corpo = await req.json().catch(() => {
      throw new ErroValidacao('Corpo da requisição inválido.');
    });

    const tipo = comoEnum(corpo.tipo, 'tipo', TIPOS_ITEM_TICKER);
    const texto = comoTexto(corpo.texto, 'texto');

    let ordem: number;
    if (corpo.ordem === undefined || corpo.ordem === null) {
      const existentes = await listarTodosItensTicker(id);
      ordem = existentes.reduce((maior, item) => Math.max(maior, item.ordem), -1) + 1;
    } else {
      ordem = comoNumero(corpo.ordem, 'ordem');
    }

    await criarItemTicker({ projetoId: id, tipo, texto, ordem });
    const [itens, snapshot] = await Promise.all([listarTodosItensTicker(id), revalidarEPublicar(id)]);
    return NextResponse.json({ itens, snapshot }, { status: 201 });
  } catch (erro) {
    return respostaErro(erro);
  }
}
