'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useEstadoOverlay } from '@/hooks/useEstadoOverlay';
import { calcularTempoRestante, formatarTempoRestante } from '@/lib/overlay/contagem';
import { Campo, Selecao } from '@/components/ui/Campo';
import { Cartao } from '@/components/ui/Cartao';
import { Interruptor } from '@/components/ui/Interruptor';
import type { ModoAoChegarZero } from '@/lib/overlay/types';

function paraDatetimeLocal(iso: string | null): string {
  if (!iso) return '';
  const data = new Date(iso);
  const dois = (n: number) => String(n).padStart(2, '0');
  return `${data.getFullYear()}-${dois(data.getMonth() + 1)}-${dois(data.getDate())}T${dois(data.getHours())}:${dois(data.getMinutes())}`;
}

function deDatetimeLocal(valor: string): string | null {
  if (!valor) return null;
  const data = new Date(valor);
  return Number.isNaN(data.getTime()) ? null : data.toISOString();
}

export default function BugAoVivoPage() {
  const { projetoId } = useParams<{ projetoId: string }>();
  const { estado, erro, salvar } = useEstadoOverlay(projetoId);
  const [agora, setAgora] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!estado) {
    return <p className="text-sm text-slate-500">Carregando...</p>;
  }

  const { contagem, liveBug } = estado;
  const restante = contagem.alvoDatetime ? calcularTempoRestante(contagem.alvoDatetime, agora) : null;

  return (
    <div className="flex flex-col gap-5">
      <Cartao>
        <Interruptor
          rotulo="Bug AO VIVO"
          descricao="Ponto vermelho pulsante com o texto AO VIVO, controlado manualmente."
          ligado={liveBug.ativo}
          onMudar={(ativo) => salvar({ liveBug: { ativo } })}
        />
      </Cartao>

      <Cartao className="flex flex-col gap-4">
        <Interruptor
          rotulo="Contagem regressiva"
          descricao="Mostra dias/horas/minutos até o horário alvo, na mesma saída do bug ao vivo."
          ligado={contagem.ativo}
          onMudar={(ativo) => salvar({ contagem: { ...contagem, ativo } })}
        />

        <Campo
          rotulo="A missa começa às"
          type="datetime-local"
          value={paraDatetimeLocal(contagem.alvoDatetime)}
          onChange={(e) => salvar({ contagem: { ...contagem, alvoDatetime: deDatetimeLocal(e.target.value) } })}
        />

        <Selecao
          rotulo="Ao chegar a zero"
          value={contagem.aoChegarZero}
          onChange={(e) => salvar({ contagem: { ...contagem, aoChegarZero: e.target.value as ModoAoChegarZero } })}
        >
          <option value="mensagem">Mostrar uma mensagem de transição</option>
          <option value="ao_vivo">Trocar direto para o bug AO VIVO</option>
        </Selecao>

        {contagem.aoChegarZero === 'mensagem' && (
          <Campo
            rotulo="Mensagem de transição"
            placeholder="Ex.: Iniciando..."
            value={contagem.mensagemTransicao}
            onChange={(e) => salvar({ contagem: { ...contagem, mensagemTransicao: e.target.value } })}
          />
        )}

        {contagem.ativo && contagem.alvoDatetime && restante && (
          <p className="rounded-xl bg-slate-50 p-3 text-center text-sm text-slate-600">
            {restante.totalMs > 0
              ? `Faltam ${formatarTempoRestante(restante)} para o horário alvo.`
              : contagem.aoChegarZero === 'ao_vivo'
                ? 'Horário alvo atingido — a saída já está mostrando o bug AO VIVO.'
                : `Horário alvo atingido — a saída está mostrando "${contagem.mensagemTransicao}".`}
          </p>
        )}
        <p className="text-xs text-slate-400">
          Quando a contagem chegar a zero no modo &quot;mensagem&quot;, a saída continua mostrando a mensagem de
          transição até alguém ativar o bug AO VIVO manualmente ali em cima.
        </p>
      </Cartao>

      {erro && <p className="text-sm text-red-600">{erro}</p>}
    </div>
  );
}
