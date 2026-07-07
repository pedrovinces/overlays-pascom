// Faixa Unicode dos sinais diacríticos combinantes (acentos separados
// depois de normalize('NFD')): U+0300 a U+036F. Construída a partir dos
// códigos numéricos para não depender de caracteres combinantes ou
// sequências de escape ambíguas dentro do arquivo-fonte.
const CODIGO_INICIO_DIACRITICO = 768;
const CODIGO_FIM_DIACRITICO = 879;
const REGEX_DIACRITICOS = new RegExp(
  `[${String.fromCharCode(CODIGO_INICIO_DIACRITICO)}-${String.fromCharCode(CODIGO_FIM_DIACRITICO)}]`,
  'g',
);

/** Remove acentos e caixa para comparação de busca ("Ó Redentor" casa com "redentor"). */
export function normalizarBusca(texto: string): string {
  return texto.normalize('NFD').replace(REGEX_DIACRITICOS, '').toLowerCase().trim();
}
