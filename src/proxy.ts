import { NextResponse, type NextRequest } from 'next/server';
import { NOME_COOKIE_SESSAO, tokenValido } from '@/lib/auth/sessao';

/**
 * Guarda de autenticação otimista (Next.js 16 renomeou "Middleware" para
 * "Proxy" — mesma funcionalidade). Só verifica a assinatura/validade do
 * cookie de sessão, sem tocar no banco, então roda em toda requisição
 * sem custo perceptível.
 *
 * O `matcher` abaixo lista explicitamente tudo que exige a senha da
 * equipe: as páginas do painel e as rotas de API que ele usa. As páginas
 * de saída (/saida/**) e a API pública de saída (/api/saida/**) ficam de
 * fora de propósito — o OBS não faz login, elas são protegidas pelo
 * token da URL (ver src/app/api/saida). Se adicionar um novo grupo de
 * rotas de API só para o painel, lembre-se de incluir o prefixo aqui.
 */
export async function proxy(request: NextRequest) {
  const token = request.cookies.get(NOME_COOKIE_SESSAO)?.value;
  const autenticado = await tokenValido(token);

  if (autenticado) {
    return NextResponse.next();
  }

  if (request.nextUrl.pathname.startsWith('/api/')) {
    return NextResponse.json({ erro: 'Não autenticado.' }, { status: 401 });
  }

  const url = new URL('/login', request.url);
  url.searchParams.set('proximo', request.nextUrl.pathname);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ['/painel/:path*', '/api/projetos/:path*', '/api/canticos/:path*', '/api/templates/:path*'],
};
