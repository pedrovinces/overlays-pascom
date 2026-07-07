'use client';

import useSWR from 'swr';

async function buscador<T>(url: string): Promise<T> {
  const resposta = await fetch(url, { cache: 'no-store' });
  const json = await resposta.json().catch(() => ({}));
  if (!resposta.ok) {
    throw new Error(typeof json.erro === 'string' ? json.erro : `Erro ao carregar (${resposta.status}).`);
  }
  return json as T;
}

/**
 * Busca (GET) de uma URL da nossa própria API. Usa SWR por baixo — ele
 * já resolve corretamente buscar-ao-montar, cancelar requisições
 * obsoletas e des-duplicar chamadas repetidas, sem o app precisar
 * reimplementar esse controle manualmente.
 */
export function useApi<T>(url: string | null) {
  const { data, error, isLoading, mutate } = useSWR<T>(url, buscador<T>);

  return {
    dados: data ?? null,
    carregando: isLoading,
    erro: error instanceof Error ? error.message : error ? String(error) : null,
    recarregar: () => {
      void mutate();
    },
    definirDados: (dados: T) => {
      void mutate(dados, { revalidate: false });
    },
  };
}
