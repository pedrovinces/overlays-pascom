'use client';

import { CampoTextarea, Selecao } from '@/components/ui/Campo';
import type { BlocoCantico, TipoBloco } from '@/lib/overlay/types';

interface Props {
  blocos: BlocoCantico[];
  onMudar: (blocos: BlocoCantico[]) => void;
}

export function EditorBlocosCantico({ blocos, onMudar }: Props) {
  function atualizar(indice: number, patch: Partial<BlocoCantico>) {
    onMudar(blocos.map((bloco, i) => (i === indice ? { ...bloco, ...patch } : bloco)));
  }

  function remover(indice: number) {
    onMudar(blocos.filter((_, i) => i !== indice));
  }

  function mover(indice: number, direcao: -1 | 1) {
    const alvo = indice + direcao;
    if (alvo < 0 || alvo >= blocos.length) return;
    const copia = [...blocos];
    [copia[indice], copia[alvo]] = [copia[alvo], copia[indice]];
    onMudar(copia);
  }

  function adicionar() {
    const numeroEstrofes = blocos.filter((b) => b.tipo === 'estrofe').length;
    onMudar([...blocos, { tipo: 'estrofe', numero: numeroEstrofes + 1, texto: '' }]);
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-medium text-slate-700">Letra (dividida em blocos)</p>
      {blocos.map((bloco, indice) => (
        <div key={indice} className="flex flex-col gap-2 rounded-xl border border-slate-200 p-3">
          <div className="flex items-center gap-2">
            <Selecao
              value={bloco.tipo}
              onChange={(e) => atualizar(indice, { tipo: e.target.value as TipoBloco })}
              className="w-32 shrink-0"
            >
              <option value="estrofe">Estrofe</option>
              <option value="refrao">Refrão</option>
            </Selecao>
            {bloco.tipo === 'estrofe' && (
              <input
                type="number"
                min={1}
                value={bloco.numero ?? ''}
                onChange={(e) => atualizar(indice, { numero: e.target.value ? Number(e.target.value) : null })}
                placeholder="Nº"
                className="w-16 rounded-lg border border-slate-300 px-2 py-1.5 text-sm outline-none focus:border-indigo-500"
              />
            )}
            <div className="ml-auto flex items-center gap-2 text-xs">
              <button type="button" onClick={() => mover(indice, -1)} className="px-1 text-slate-400 hover:text-slate-700">
                ↑
              </button>
              <button type="button" onClick={() => mover(indice, 1)} className="px-1 text-slate-400 hover:text-slate-700">
                ↓
              </button>
              <button type="button" onClick={() => remover(indice)} className="font-medium text-red-500 hover:text-red-700">
                Remover
              </button>
            </div>
          </div>
          <CampoTextarea
            rows={3}
            value={bloco.texto}
            onChange={(e) => atualizar(indice, { texto: e.target.value })}
            placeholder="Letra deste trecho..."
          />
        </div>
      ))}
      <button
        type="button"
        onClick={adicionar}
        className="rounded-xl border border-dashed border-slate-300 py-2.5 text-sm text-slate-500 hover:bg-slate-50"
      >
        + Adicionar bloco (estrofe ou refrão)
      </button>
    </div>
  );
}
