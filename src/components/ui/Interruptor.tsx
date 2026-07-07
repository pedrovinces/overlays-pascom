interface InterruptorProps {
  ligado: boolean;
  onMudar: (ligado: boolean) => void;
  rotulo?: string;
  descricao?: string;
  desabilitado?: boolean;
}

export function Interruptor({ ligado, onMudar, rotulo, descricao, desabilitado }: InterruptorProps) {
  return (
    <label className={`flex items-center justify-between gap-3 ${desabilitado ? 'opacity-50' : ''}`}>
      {(rotulo || descricao) && (
        <span className="flex flex-col">
          {rotulo && <span className="text-sm font-medium text-slate-700">{rotulo}</span>}
          {descricao && <span className="text-xs text-slate-500">{descricao}</span>}
        </span>
      )}
      <button
        type="button"
        role="switch"
        aria-checked={ligado}
        disabled={desabilitado}
        onClick={() => onMudar(!ligado)}
        className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full transition-colors disabled:cursor-not-allowed ${
          ligado ? 'bg-emerald-500' : 'bg-slate-300'
        }`}
      >
        <span
          className={`inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform ${
            ligado ? 'translate-x-7' : 'translate-x-1'
          }`}
        />
      </button>
    </label>
  );
}
