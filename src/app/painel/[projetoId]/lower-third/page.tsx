'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { useEstadoOverlay } from '@/hooks/useEstadoOverlay';
import { useSincronizarUmaVez } from '@/hooks/useSincronizarUmaVez';
import { gerarIdSlot } from '@/lib/overlay/defaults';
import { Botao } from '@/components/ui/Botao';
import { Campo } from '@/components/ui/Campo';
import { Cartao } from '@/components/ui/Cartao';
import type { LowerThirdState } from '@/lib/overlay/types';

export default function LowerThirdPage() {
  const { projetoId } = useParams<{ projetoId: string }>();
  const { estado, erro, salvando, salvar } = useEstadoOverlay(projetoId);

  const [rascunho, setRascunho] = useState<LowerThirdState | null>(null);
  const [slotEditandoId, setSlotEditandoId] = useState<string | null>(null);

  useSincronizarUmaVez(estado, (dados) => {
    setRascunho(dados.lowerThird);
    setSlotEditandoId(dados.lowerThird.slots[0]?.id ?? null);
  });

  if (!rascunho) {
    return <p className="text-sm text-slate-500">Carregando...</p>;
  }

  function atualizarESalvar(patch: Partial<LowerThirdState>) {
    setRascunho((atual) => {
      if (!atual) return atual;
      const novo = { ...atual, ...patch };
      salvar({ lowerThird: novo });
      return novo;
    });
  }

  function salvarRascunho() {
    if (rascunho) salvar({ lowerThird: rascunho });
  }

  function atualizarSlot(id: string, patch: Partial<LowerThirdState['slots'][number]>) {
    setRascunho((atual) => {
      if (!atual) return atual;
      return { ...atual, slots: atual.slots.map((slot) => (slot.id === id ? { ...slot, ...patch } : slot)) };
    });
  }

  function adicionarSlot() {
    const novoSlot = { id: gerarIdSlot(), rotulo: 'Novo slot', nome: '', funcao: '', leitura: '', tempoLiturgico: '' };
    setRascunho((atual) => (atual ? { ...atual, slots: [...atual.slots, novoSlot] } : atual));
    setSlotEditandoId(novoSlot.id);
  }

  function removerSlot(id: string) {
    setRascunho((atual) => {
      if (!atual) return atual;
      const slots = atual.slots.filter((slot) => slot.id !== id);
      const slotAtivoId = atual.slotAtivoId === id ? null : atual.slotAtivoId;
      const novo = { ...atual, slots, slotAtivoId };
      salvar({ lowerThird: novo });
      return novo;
    });
    setSlotEditandoId((atual) => (atual === id ? null : atual));
  }

  const slotEditando = rascunho.slots.find((slot) => slot.id === slotEditandoId) ?? null;
  const estaAtivoEVisivel = slotEditando !== null && rascunho.slotAtivoId === slotEditando.id && rascunho.visivel;

  return (
    <div className="flex flex-col gap-5">
      <Cartao className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          {rascunho.slots.map((slot) => (
            <button
              key={slot.id}
              type="button"
              onClick={() => setSlotEditandoId(slot.id)}
              className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                slot.id === slotEditandoId
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
              } ${rascunho.slotAtivoId === slot.id && rascunho.visivel ? 'ring-2 ring-emerald-400 ring-offset-1' : ''}`}
            >
              {slot.rotulo || 'Sem nome'}
            </button>
          ))}
          <button
            type="button"
            onClick={adicionarSlot}
            className="rounded-full border border-dashed border-slate-300 px-3 py-1.5 text-sm text-slate-500 hover:bg-slate-50"
          >
            + Adicionar slot
          </button>
        </div>

        {slotEditando && (
          <div className="flex flex-col gap-3 border-t border-slate-100 pt-4">
            <Campo
              rotulo="Nome do slot (só aparece aqui no painel)"
              value={slotEditando.rotulo}
              onChange={(e) => atualizarSlot(slotEditando.id, { rotulo: e.target.value })}
            />
            <Campo
              rotulo="Nome da pessoa"
              placeholder="Ex.: Pe. João Silva"
              value={slotEditando.nome}
              onChange={(e) => atualizarSlot(slotEditando.id, { nome: e.target.value })}
            />
            <Campo
              rotulo="Título / função"
              placeholder="Ex.: Pároco"
              value={slotEditando.funcao}
              onChange={(e) => atualizarSlot(slotEditando.id, { funcao: e.target.value })}
            />
            <Campo
              rotulo="Leitura do dia"
              placeholder='Ex.: "Jo 6, 51-58"'
              value={slotEditando.leitura}
              onChange={(e) => atualizarSlot(slotEditando.id, { leitura: e.target.value })}
            />
            <Campo
              rotulo="Tempo litúrgico"
              placeholder="Ex.: Tempo Comum"
              value={slotEditando.tempoLiturgico}
              onChange={(e) => atualizarSlot(slotEditando.id, { tempoLiturgico: e.target.value })}
            />

            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => removerSlot(slotEditando.id)}
                className="text-xs font-medium text-red-500 hover:text-red-700"
              >
                Remover este slot
              </button>
              <Botao variante="secundario" tamanho="sm" disabled={salvando} onClick={salvarRascunho}>
                Salvar alterações
              </Botao>
            </div>

            {estaAtivoEVisivel ? (
              <Botao variante="perigo" tamanho="lg" disabled={salvando} onClick={() => atualizarESalvar({ visivel: false })}>
                Esconder lower third
              </Botao>
            ) : (
              <Botao
                tamanho="lg"
                disabled={salvando}
                onClick={() => atualizarESalvar({ slotAtivoId: slotEditando.id, visivel: true })}
              >
                Mostrar este slot
              </Botao>
            )}
          </div>
        )}
      </Cartao>

      <Cartao className="flex flex-col gap-3">
        <Campo
          rotulo="Esconder automaticamente depois de (segundos)"
          dica="Use 0 para desativar o auto-esconder."
          type="number"
          min={0}
          value={rascunho.autoEsconderSegundos}
          onChange={(e) => setRascunho((atual) => atual && { ...atual, autoEsconderSegundos: Number(e.target.value) })}
          onBlur={salvarRascunho}
        />
      </Cartao>

      {erro && <p className="text-sm text-red-600">{erro}</p>}
    </div>
  );
}
