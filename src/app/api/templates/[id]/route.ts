import { NextResponse } from 'next/server';
import { exigirSessaoApi } from '@/lib/auth/sessao';
import { ErroValidacao } from '@/lib/api/erro-validacao';
import { respostaErro, respostaNaoEncontrado } from '@/lib/api/respostas';
import { comoTexto } from '@/lib/api/validacao';
import { atualizarTemplate, buscarTemplatePorId, excluirTemplate } from '@/lib/overlay/repositorio';
import { validarTemplateConfig } from '@/lib/overlay/validacao';
import type { TemplateConfig } from '@/lib/overlay/types';

type Contexto = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Contexto) {
  const negado = await exigirSessaoApi();
  if (negado) return negado;
  try {
    const { id } = await params;
    const template = await buscarTemplatePorId(id);
    if (!template) return respostaNaoEncontrado('Template não encontrado.');
    return NextResponse.json({ template });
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

    const input: Partial<{ nome: string; descricao: string; config: TemplateConfig }> = {};
    if ('nome' in corpo) input.nome = comoTexto(corpo.nome, 'nome');
    if ('descricao' in corpo) input.descricao = comoTexto(corpo.descricao, 'descricao', { obrigatorio: false });
    if ('config' in corpo) input.config = validarTemplateConfig(corpo.config);

    const template = await atualizarTemplate(id, input);
    return NextResponse.json({ template });
  } catch (erro) {
    return respostaErro(erro);
  }
}

export async function DELETE(_req: Request, { params }: Contexto) {
  const negado = await exigirSessaoApi();
  if (negado) return negado;
  try {
    const { id } = await params;
    await excluirTemplate(id);
    return NextResponse.json({ ok: true });
  } catch (erro) {
    return respostaErro(erro);
  }
}
