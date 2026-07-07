import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let instancia: SupabaseClient | null = null;

/**
 * Cliente Supabase para uso no navegador, apenas para assinar canais de
 * Realtime (broadcast). Usa a chave pública "anon". Como as tabelas do
 * banco têm Row Level Security travada sem nenhuma policy pública, esta
 * chave não permite ler nem escrever nenhuma tabela diretamente — só
 * serve para entrar em um canal cujo nome já se conhece (o token da
 * celebração), o que é a nossa camada de proteção real.
 */
export function supabaseRealtime(): SupabaseClient {
  if (instancia) return instancia;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error(
      'Configuração do Supabase ausente no navegador. Confira NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY.',
    );
  }
  instancia = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return instancia;
}
