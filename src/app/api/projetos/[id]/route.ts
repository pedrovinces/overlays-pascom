import { NextResponse } from 'next/server';
import { exigirSessaoApi } from '@/lib/auth/sessao';
import { ErroValidacao } from '@/lib/api/erro-validacao';
import { respostaErro, respostaNaoEncontrado } from '@/lib/api/respostas';
import { comoBooleano, comoDataOuNulo, comoTexto } from '@/lib/api/validacao';
import { atualizarProjeto, excluirProjeto, listarProjetos } from '@/lib/overlay/repositorio';
import { buscarProjetoPorId } from '@/lib/overlay/snapshot';

type Contexto = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Contexto) {
  const negado = await exigirSessaoApi();
  if (negado) return negado;
  try {
    const { id } = await params;
    const projeto = await buscarProjetoPorId(id);
    if (!projeto) return respostaNaoEncontrado('Projeto não encontrado.');
    return NextResponse.json({ projeto });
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

    const input: Partial<{ nome: string; dataCelebracao: string | null; ativo: boolean }> = {};
    if ('nome' in corpo) input.nome = comoTexto(corpo.nome, 'nome');
    if ('dataCelebracao' in corpo) input.dataCelebracao = comoDataOuNulo(corpo.dataCelebracao, 'dataCelebracao');
    if ('ativo' in corpo) input.ativo = comoBooleano(corpo.ativo, 'ativo');

    const projeto = await atualizarProjeto(id, input);
    return NextResponse.json({ projeto });
  } catch (erro) {
    return respostaErro(erro);
  }
}

export async function DELETE(_req: Request, { params }: Contexto) {
  const negado = await exigirSessaoApi();
  if (negado) return negado;
  try {
    const { id } = await params;
    await excluirProjeto(id);
    const projetos = await listarProjetos();
    return NextResponse.json({ ok: true, projetos });
  } catch (erro) {
    return respostaErro(erro);
  }
}
