import { ErroValidacao } from './erro-validacao';

export function comoTexto(valor: unknown, campo: string, opcoes?: { obrigatorio?: boolean }): string {
  const obrigatorio = opcoes?.obrigatorio ?? true;
  if (valor === undefined || valor === null) {
    if (obrigatorio) throw new ErroValidacao(`Campo "${campo}" é obrigatório.`);
    return '';
  }
  if (typeof valor !== 'string') throw new ErroValidacao(`Campo "${campo}" deve ser texto.`);
  const texto = valor.trim();
  if (obrigatorio && texto.length === 0) throw new ErroValidacao(`Campo "${campo}" é obrigatório.`);
  return texto;
}

export function comoNumero(valor: unknown, campo: string): number {
  const numero = typeof valor === 'string' ? Number(valor) : valor;
  if (typeof numero !== 'number' || !Number.isFinite(numero)) {
    throw new ErroValidacao(`Campo "${campo}" deve ser um número.`);
  }
  return numero;
}

export function comoBooleano(valor: unknown, campo: string): boolean {
  if (typeof valor !== 'boolean') throw new ErroValidacao(`Campo "${campo}" deve ser verdadeiro ou falso.`);
  return valor;
}

export function comoEnum<T extends string>(valor: unknown, campo: string, opcoes: readonly T[]): T {
  if (typeof valor !== 'string' || !opcoes.includes(valor as T)) {
    throw new ErroValidacao(`Campo "${campo}" inválido. Use um de: ${opcoes.join(', ')}.`);
  }
  return valor as T;
}

/** Objeto simples (não array, não nulo) — base para validar campos aninhados. */
export function comoObjeto(valor: unknown, campo: string): Record<string, unknown> {
  if (typeof valor !== 'object' || valor === null || Array.isArray(valor)) {
    throw new ErroValidacao(`Campo "${campo}" inválido.`);
  }
  return valor as Record<string, unknown>;
}

export function comoTextoOuNulo(valor: unknown, campo: string): string | null {
  return valor === null || valor === undefined ? null : comoTexto(valor, campo);
}

export function comoNumeroOuNulo(valor: unknown, campo: string): number | null {
  return valor === null || valor === undefined ? null : comoNumero(valor, campo);
}

/** Data no formato "AAAA-MM-DD" (input type=date) ou null. */
export function comoDataOuNulo(valor: unknown, campo: string): string | null {
  if (valor === undefined || valor === null || valor === '') return null;
  if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    throw new ErroValidacao(`Campo "${campo}" deve ser uma data válida.`);
  }
  return valor;
}
