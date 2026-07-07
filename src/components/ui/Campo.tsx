import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';

interface CampoBaseProps {
  rotulo?: string;
  dica?: string;
  erro?: string;
  acessorio?: ReactNode;
}

type CampoProps = CampoBaseProps & InputHTMLAttributes<HTMLInputElement>;

export function Campo({ rotulo, dica, erro, acessorio, id, className = '', ...props }: CampoProps) {
  return (
    <label className="flex flex-col gap-1.5" htmlFor={id}>
      {rotulo && <span className="text-sm font-medium text-slate-700">{rotulo}</span>}
      <div className="flex items-center gap-2">
        <input
          id={id}
          className={`w-full rounded-xl border px-3.5 py-2.5 text-base text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 ${
            erro ? 'border-red-400' : 'border-slate-300'
          } ${className}`}
          {...props}
        />
        {acessorio}
      </div>
      {dica && !erro && <span className="text-xs text-slate-500">{dica}</span>}
      {erro && <span className="text-xs text-red-600">{erro}</span>}
    </label>
  );
}

type CampoTextareaProps = CampoBaseProps & TextareaHTMLAttributes<HTMLTextAreaElement>;

export function CampoTextarea({ rotulo, dica, erro, id, className = '', ...props }: CampoTextareaProps) {
  return (
    <label className="flex flex-col gap-1.5" htmlFor={id}>
      {rotulo && <span className="text-sm font-medium text-slate-700">{rotulo}</span>}
      <textarea
        id={id}
        className={`w-full rounded-xl border px-3.5 py-2.5 text-base text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 ${
          erro ? 'border-red-400' : 'border-slate-300'
        } ${className}`}
        {...props}
      />
      {dica && !erro && <span className="text-xs text-slate-500">{dica}</span>}
      {erro && <span className="text-xs text-red-600">{erro}</span>}
    </label>
  );
}

interface SelecaoProps extends SelectHTMLAttributes<HTMLSelectElement> {
  rotulo?: string;
  children: ReactNode;
}

export function Selecao({ rotulo, id, className = '', children, ...props }: SelecaoProps) {
  return (
    <label className="flex flex-col gap-1.5" htmlFor={id}>
      {rotulo && <span className="text-sm font-medium text-slate-700">{rotulo}</span>}
      <select
        id={id}
        className={`w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 outline-none transition-colors focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 ${className}`}
        {...props}
      >
        {children}
      </select>
    </label>
  );
}
