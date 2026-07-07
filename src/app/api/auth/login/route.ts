import { NextResponse } from 'next/server';
import { compare } from 'bcryptjs';
import { hashSenhaPainel } from '@/lib/env';
import { iniciarSessao } from '@/lib/auth/sessao';

export async function POST(request: Request) {
  let corpo: { senha?: unknown };
  try {
    corpo = await request.json();
  } catch {
    return NextResponse.json({ erro: 'Corpo da requisição inválido.' }, { status: 400 });
  }

  const senha = corpo.senha;
  if (!senha || typeof senha !== 'string') {
    return NextResponse.json({ erro: 'Informe a senha.' }, { status: 400 });
  }

  const confere = await compare(senha, hashSenhaPainel());
  if (!confere) {
    return NextResponse.json({ erro: 'Senha incorreta.' }, { status: 401 });
  }

  await iniciarSessao();
  return NextResponse.json({ ok: true });
}
