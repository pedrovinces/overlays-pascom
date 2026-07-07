import { NextResponse } from 'next/server';
import { exigirSessaoApi } from '@/lib/auth/sessao';
import { ErroValidacao } from '@/lib/api/erro-validacao';
import { respostaErro } from '@/lib/api/respostas';
import { comoDataOuNulo, comoTexto } from '@/lib/api/validacao';
import { criarProjeto, listarProjetos } from '@/lib/overlay/repositorio';

export async function GET() {
  const negado = await exigirSessaoApi();
  if (negado) return negado;
  try {
    const projetos = await listarProjetos();
    return NextResponse.json({ projetos });
  } catch (erro) {
    return respostaErro(erro);
  }
}

export async function POST(req: Request) {
  const negado = await exigirSessaoApi();
  if (negado) return negado;
  try {
    const corpo = await req.json().catch(() => {
      throw new ErroValidacao('Corpo da requisição inválido.');
    });
    const nome = comoTexto(corpo.nome, 'nome');
    const dataCelebracao = comoDataOuNulo(corpo.dataCelebracao, 'dataCelebracao');
    const templateId =
      corpo.templateId === undefined || corpo.templateId === null || corpo.templateId === ''
        ? null
        : comoTexto(corpo.templateId, 'templateId');

    const projeto = await criarProjeto({ nome, dataCelebracao, templateId });
    return NextResponse.json({ projeto }, { status: 201 });
  } catch (erro) {
    return respostaErro(erro);
  }
}
