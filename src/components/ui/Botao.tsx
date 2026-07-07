import type { ButtonHTMLAttributes } from 'react';

type Variante = 'primario' | 'secundario' | 'perigo' | 'fantasma';
type Tamanho = 'md' | 'lg' | 'sm';

interface BotaoProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: Variante;
  tamanho?: Tamanho;
}

const classesVariante: Record<Variante, string> = {
  primario: 'bg-indigo-600 text-white hover:bg-indigo-500 active:bg-indigo-700 disabled:bg-indigo-300',
  secundario:
    'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 active:bg-slate-100 disabled:text-slate-400',
  perigo: 'bg-red-600 text-white hover:bg-red-500 active:bg-red-700 disabled:bg-red-300',
  fantasma: 'bg-transparent text-slate-600 hover:bg-slate-100 active:bg-slate-200 disabled:text-slate-300',
};

const classesTamanho: Record<Tamanho, string> = {
  sm: 'text-sm px-3 py-1.5 gap-1.5',
  md: 'text-sm px-4 py-2.5 gap-2',
  lg: 'text-base px-5 py-3.5 gap-2',
};

export function Botao({ variante = 'primario', tamanho = 'md', className = '', ...props }: BotaoProps) {
  return (
    <button
      className={`inline-flex items-center justify-center rounded-xl font-medium transition-colors disabled:cursor-not-allowed ${classesVariante[variante]} ${classesTamanho[tamanho]} ${className}`}
      {...props}
    />
  );
}
