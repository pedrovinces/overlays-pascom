import { NextResponse } from 'next/server';
import { respostaErro, respostaNaoEncontrado } from '@/lib/api/respostas';
import { buscarProjetoPorToken, montarSnapshot } from '@/lib/overlay/snapshot';

type Contexto = { params: Promise<{ token: string }> };

/**
 * Rota pública (sem senha) usada pelas páginas de saída para o carregamento
 * inicial e para reconciliar o estado depois de reconectar. A proteção
 * aqui não é login — é o próprio token na URL, longo e aleatório (ver
 * README). Por isso este caminho fica de fora do matcher protegido em
 * src/proxy.ts.
 */
export async function GET(_req: Request, { params }: Contexto) {
  try {
    const { token } = await params;
    const projeto = await buscarProjetoPorToken(token);
    if (!projeto) return respostaNaoEncontrado('Token inválido.');
    const snapshot = await montarSnapshot(projeto);
    return NextResponse.json(snapshot, { headers: { 'Cache-Control': 'no-store' } });
  } catch (erro) {
    return respostaErro(erro);
  }
}
