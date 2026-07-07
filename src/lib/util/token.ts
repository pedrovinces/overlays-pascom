import { randomBytes } from 'node:crypto';

/**
 * Token longo e aleatório usado nas URLs de saída de um projeto. Não é
 * um uuid de propósito: 24 bytes aleatórios (192 bits) codificados em
 * base64url dão uma string curta o bastante para colar no OBS, mas
 * impossível de adivinhar por tentativa.
 */
export function gerarTokenSaida(): string {
  return randomBytes(24).toString('base64url');
}
