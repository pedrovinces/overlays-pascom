import 'server-only';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { duracaoSessaoHoras, segredoSessao } from '@/lib/env';

/**
 * Autenticação do painel: uma senha única para toda a equipe (ver
 * README). A sessão é um JWT assinado guardado num cookie httpOnly — não
 * há usuários nem senhas por pessoa, só uma sessão de "equipe
 * autenticada" com prazo de validade configurável.
 */
export const NOME_COOKIE_SESSAO = 'painel_sessao';

function chaveCodificada() {
  return new TextEncoder().encode(segredoSessao());
}

async function criarTokenSessao(): Promise<{ token: string; expiraEm: Date }> {
  const expiraEm = new Date(Date.now() + duracaoSessaoHoras() * 60 * 60 * 1000);
  const token = await new SignJWT({ papel: 'equipe' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(expiraEm)
    .sign(chaveCodificada());
  return { token, expiraEm };
}

/** Verifica um token de sessão isolado (usado pelo proxy, que lê o cookie direto da requisição). */
export async function tokenValido(token: string | undefined | null): Promise<boolean> {
  if (!token) return false;
  try {
    await jwtVerify(token, chaveCodificada());
    return true;
  } catch {
    return false;
  }
}

/** Cria a sessão e grava o cookie httpOnly. Chame só em Route Handlers (precisa de resposta HTTP). */
export async function iniciarSessao(): Promise<void> {
  const { token, expiraEm } = await criarTokenSessao();
  const cookieStore = await cookies();
  cookieStore.set(NOME_COOKIE_SESSAO, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    expires: expiraEm,
    path: '/',
  });
}

export async function encerrarSessao(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(NOME_COOKIE_SESSAO);
}

/**
 * Camada extra de proteção para rotas de API do painel, além do proxy
 * (que já bloqueia por padrão de rota). Use no início de cada Route
 * Handler protegido: `const negado = await exigirSessaoApi(); if (negado) return negado;`
 */
export async function exigirSessaoApi(): Promise<NextResponse | null> {
  const cookieStore = await cookies();
  const ok = await tokenValido(cookieStore.get(NOME_COOKIE_SESSAO)?.value);
  return ok ? null : NextResponse.json({ erro: 'Não autenticado.' }, { status: 401 });
}
