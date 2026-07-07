import { NextResponse } from 'next/server';
import { ErroValidacao } from './erro-validacao';

/** Padroniza a resposta de erro de qualquer rota: 400 para entrada inválida, 500 para o resto. */
export function respostaErro(erro: unknown): NextResponse {
  if (erro instanceof ErroValidacao) {
    return NextResponse.json({ erro: erro.message }, { status: 400 });
  }
  console.error(erro);
  const mensagem = erro instanceof Error ? erro.message : 'Erro inesperado.';
  return NextResponse.json({ erro: mensagem }, { status: 500 });
}

export function respostaNaoEncontrado(mensagem = 'Não encontrado.'): NextResponse {
  return NextResponse.json({ erro: mensagem }, { status: 404 });
}
