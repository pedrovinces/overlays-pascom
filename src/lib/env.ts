// Leitura centralizada das variáveis de ambiente, com mensagens de erro
// que explicam o que falta configurar (útil para quem for fazer deploy
// sem ser desenvolvedor em tempo integral). Veja o .env.example na raiz
// do projeto para a lista completa com explicações.

function obrigatoria(nome: string): string {
  const valor = process.env[nome];
  if (!valor) {
    throw new Error(
      `Variável de ambiente "${nome}" não configurada. Confira o arquivo .env.example e as instruções do README.`,
    );
  }
  return valor;
}

export function urlSupabase(): string {
  return obrigatoria('NEXT_PUBLIC_SUPABASE_URL');
}

export function chaveAnonSupabase(): string {
  return obrigatoria('NEXT_PUBLIC_SUPABASE_ANON_KEY');
}

export function chaveServiceRoleSupabase(): string {
  return obrigatoria('SUPABASE_SERVICE_ROLE_KEY');
}

export function segredoSessao(): string {
  return obrigatoria('SESSION_SECRET');
}

export function hashSenhaPainel(): string {
  // Guardado em base64 de propósito: um hash bcrypt cru (com "$" dentro,
  // ex. "$2b$12$...") é corrompido silenciosamente pelo carregador de
  // variáveis de ambiente do Next.js, que interpreta "$algo" como
  // referência a outra variável. Gere o valor com
  // `npm run gerar-hash -- "sua-senha"` (scripts/gerar-hash-senha.mjs).
  const valorBase64 = obrigatoria('PANEL_PASSWORD_HASH');
  const hash = Buffer.from(valorBase64, 'base64').toString('utf8');
  if (!hash.startsWith('$2')) {
    throw new Error(
      'Variável de ambiente "PANEL_PASSWORD_HASH" parece inválida ou corrompida. Gere-a de novo com "npm run gerar-hash -- \'sua-senha\'" e cole o valor exatamente como foi impresso.',
    );
  }
  return hash;
}

export function duracaoSessaoHoras(): number {
  const valor = process.env.SESSION_DURATION_HOURS;
  const horas = valor ? Number(valor) : 12;
  return Number.isFinite(horas) && horas > 0 ? horas : 12;
}
