import 'server-only';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { chaveServiceRoleSupabase, urlSupabase } from '@/lib/env';

let instancia: SupabaseClient | null = null;

/**
 * Cliente Supabase com a chave "service_role": acesso total ao banco,
 * ignorando Row Level Security. Só pode ser usado em código de servidor
 * (rotas de API), nunca importado por um componente de cliente — o
 * import de "server-only" acima garante isso em tempo de build.
 */
export function supabaseAdmin(): SupabaseClient {
  if (instancia) return instancia;
  instancia = createClient(urlSupabase(), chaveServiceRoleSupabase(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return instancia;
}
