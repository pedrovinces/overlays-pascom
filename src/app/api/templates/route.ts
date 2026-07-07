import { NextResponse } from 'next/server';
import { exigirSessaoApi } from '@/lib/auth/sessao';
import { ErroValidacao } from '@/lib/api/erro-validacao';
import { respostaErro } from '@/lib/api/respostas';
import { comoTexto } from '@/lib/api/validacao';
import { criarTemplate, listarTemplates } from '@/lib/overlay/repositorio';
import { validarTemplateConfig } from '@/lib/overlay/validacao';

export async function GET() {
  const negado = await exigirSessaoApi();
  if (negado) return negado;
  try {
    const templates = await listarTemplates();
    return NextResponse.json({ templates });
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
    const descricao = comoTexto(corpo.descricao, 'descricao', { obrigatorio: false });
    const config = validarTemplateConfig(corpo.config);
    const template = await criarTemplate({ nome, descricao, config });
    return NextResponse.json({ template }, { status: 201 });
  } catch (erro) {
    return respostaErro(erro);
  }
}
