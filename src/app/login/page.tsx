'use client';

import { Suspense, useState, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import { Botao } from '@/components/ui/Botao';
import { Campo } from '@/components/ui/Campo';

function FormularioLogin() {
  const searchParams = useSearchParams();
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function handleSubmit(evento: FormEvent) {
    evento.preventDefault();
    setCarregando(true);
    setErro(null);
    try {
      const resposta = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ senha }),
      });
      if (!resposta.ok) {
        const dados = await resposta.json().catch(() => ({}));
        setErro(typeof dados.erro === 'string' ? dados.erro : 'Não foi possível entrar.');
        setCarregando(false);
        return;
      }
      const proximo = searchParams.get('proximo');
      const destino = proximo && proximo.startsWith('/painel') ? proximo : '/painel';
      // Navegação "dura" de propósito: garante que o proxy reavalie a
      // requisição do zero já com o cookie de sessão recém-criado.
      window.location.href = destino;
    } catch {
      setErro('Falha de conexão. Verifique a internet e tente de novo.');
      setCarregando(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full max-w-sm flex-col gap-5">
      <div className="text-center">
        <h1 className="text-2xl font-semibold text-slate-900">Overlays Pascom</h1>
        <p className="mt-1 text-sm text-slate-500">Entre com a senha da equipe de comunicação.</p>
      </div>
      <Campo
        rotulo="Senha"
        type="password"
        autoFocus
        autoComplete="current-password"
        value={senha}
        onChange={(evento) => setSenha(evento.target.value)}
        erro={erro ?? undefined}
        required
      />
      <Botao type="submit" tamanho="lg" disabled={carregando || senha.length === 0}>
        {carregando ? 'Entrando...' : 'Entrar'}
      </Botao>
    </form>
  );
}

export default function PaginaLogin() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <Suspense fallback={null}>
        <FormularioLogin />
      </Suspense>
    </div>
  );
}
