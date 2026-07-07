import type { HTMLAttributes } from 'react';

export function Cartao({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 ${className}`}
      {...props}
    />
  );
}
