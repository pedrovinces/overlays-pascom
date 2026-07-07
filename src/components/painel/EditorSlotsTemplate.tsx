'use client';

import { gerarIdSlot } from '@/lib/overlay/defaults';
import type { LowerThirdSlot } from '@/lib/overlay/types';

interface Props {
  slots: LowerThirdSlot[];
  onMudar: (slots: LowerThirdSlot[]) => void;
}

const estiloCampo =
  'min-w-0 flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100';

export function EditorSlotsTemplate({ slots, onMudar }: Props) {
  function atualizar(indice: number, patch: Partial<LowerThirdSlot>) {
    onMudar(slots.map((slot, i) => (i === indice ? { ...slot, ...patch } : slot)));
  }

  function remover(indice: number) {
    onMudar(slots.filter((_, i) => i !== indice));
  }

  function adicionar() {
    onMudar([...slots, { id: gerarIdSlot(), rotulo: 'Novo slot', nome: '', funcao: '', leitura: '', tempoLiturgico: '' }]);
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-medium text-slate-700">Slots do lower third (celebrante, leiturista...)</p>
      {slots.map((slot, indice) => (
        <div key={slot.id} className="flex flex-col gap-2 rounded-xl border border-slate-200 p-3">
          <div className="flex items-center gap-2">
            <input
              value={slot.rotulo}
              onChange={(e) => atualizar(indice, { rotulo: e.target.value })}
              placeholder="Nome do slot (ex.: Celebrante)"
              className={estiloCampo}
            />
            <button
              type="button"
              onClick={() => remover(indice)}
              className="shrink-0 text-xs font-medium text-red-500 hover:text-red-700"
            >
              Remover
            </button>
          </div>
          <input
            value={slot.funcao}
            onChange={(e) => atualizar(indice, { funcao: e.target.value })}
            placeholder="Função padrão (ex.: Pároco)"
            className={estiloCampo}
          />
        </div>
      ))}
      <button
        type="button"
        onClick={adicionar}
        className="rounded-xl border border-dashed border-slate-300 py-2.5 text-sm text-slate-500 hover:bg-slate-50"
      >
        + Adicionar slot
      </button>
    </div>
  );
}
