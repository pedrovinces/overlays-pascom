import type { ReactNode } from 'react';
import { AbasProjeto } from '@/components/painel/AbasProjeto';
import { CabecalhoProjeto } from '@/components/painel/CabecalhoProjeto';

export default async function ProjetoLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ projetoId: string }>;
}) {
  const { projetoId } = await params;

  return (
    <div className="flex flex-col gap-4">
      <CabecalhoProjeto projetoId={projetoId} />
      {children}
      <AbasProjeto projetoId={projetoId} />
    </div>
  );
}
