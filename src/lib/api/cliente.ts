/** Chamada de mutação (POST/PATCH/DELETE) contra nossa própria API, com tratamento de erro padronizado. */
export async function chamarApi<T>(url: string, opcoes: { method: string; corpo?: unknown }): Promise<T> {
  const resposta = await fetch(url, {
    method: opcoes.method,
    headers: opcoes.corpo !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: opcoes.corpo !== undefined ? JSON.stringify(opcoes.corpo) : undefined,
  });
  const json = await resposta.json().catch(() => ({}));
  if (!resposta.ok) {
    throw new Error(typeof json.erro === 'string' ? json.erro : `Erro (${resposta.status}).`);
  }
  return json as T;
}
