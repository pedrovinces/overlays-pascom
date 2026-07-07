'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';

export default function ProjetoIndexPage() {
  const router = useRouter();
  const params = useParams<{ projetoId: string }>();

  useEffect(() => {
    router.replace(`/painel/${params.projetoId}/legenda`);
  }, [params.projetoId, router]);

  return null;
}
