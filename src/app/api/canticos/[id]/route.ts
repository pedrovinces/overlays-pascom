import { NextResponse } from 'next/server';
import { exigirSessaoApi } from '@/lib/auth/sessao';
import { ErroValidacao } from '@/lib/api/erro-validacao';
import { respostaErro, respostaNaoEncontrado } from '@/lib/api/respostas';
import { comoTexto } from '@/lib/api/validacao';
import { atualizarCantico, buscarCanticoPorId, excluirCantico } from '@/lib/overlay/repositorio';
import { validarBlocosCantico } from '@/lib/overlay/validacao';
import type { BlocoCantico } from '@/lib/overlay/types';

type Contexto = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Contexto) {
  const negado = await exigirSessaoApi();
  if (negado) return negado;
  try {
    const { id } = await params;
    const cantico = await buscarCanticoPorId(id);
    if (!cantico) return respostaNaoEncontrado('Cântico não encontrado.');
    return NextResponse.json({ cantico });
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

    const input: Partial<{ titulo: string; blocos: BlocoCantico[] }> = {};
    if ('titulo' in corpo) input.titulo = comoTexto(corpo.titulo, 'titulo');
    if ('blocos' in corpo) input.blocos = validarBlocosCantico(corpo.blocos);

    const cantico = await atualizarCantico(id, input);
    return NextResponse.json({ cantico });
  } catch (erro) {
    return respostaErro(erro);
  }
}

export async function DELETE(_req: Request, { params }: Contexto) {
  const negado = await exigirSessaoApi();
  if (negado) return negado;
  try {
    const { id } = await params;
    await excluirCantico(id);
    return NextResponse.json({ ok: true });
  } catch (erro) {
    return respostaErro(erro);
  }
}
