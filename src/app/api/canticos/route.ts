import { NextResponse } from 'next/server';
import { exigirSessaoApi } from '@/lib/auth/sessao';
import { ErroValidacao } from '@/lib/api/erro-validacao';
import { respostaErro } from '@/lib/api/respostas';
import { comoTexto } from '@/lib/api/validacao';
import { criarCantico, listarCanticos } from '@/lib/overlay/repositorio';
import { validarBlocosCantico } from '@/lib/overlay/validacao';

export async function GET() {
  const negado = await exigirSessaoApi();
  if (negado) return negado;
  try {
    const canticos = await listarCanticos();
    return NextResponse.json({ canticos });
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
    const titulo = comoTexto(corpo.titulo, 'titulo');
    const blocos = validarBlocosCantico(corpo.blocos ?? []);
    const cantico = await criarCantico({ titulo, blocos });
    return NextResponse.json({ cantico }, { status: 201 });
  } catch (erro) {
    return respostaErro(erro);
  }
}
