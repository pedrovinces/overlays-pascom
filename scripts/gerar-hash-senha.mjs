#!/usr/bin/env node
// Gera o hash bcrypt de uma senha para colar na variável de ambiente
// PANEL_PASSWORD_HASH. A senha em texto puro nunca é salva em nenhum
// lugar — só o hash impresso aqui deve ser guardado.
//
// O hash bcrypt normal tem cifrões dentro (ex.: "$2b$12$..."). O
// carregador de variáveis de ambiente do Next.js interpreta "$algumaCoisa"
// como uma referência a outra variável (tipo "${algumaCoisa}") e apaga
// esse trecho silenciosamente — sem erro nenhum, só quebrando o login.
// Por isso convertemos o hash para base64 (sem cifrão) antes de
// imprimir; src/lib/env.ts decodifica de volta ao ler.
//
// Uso:
//   node scripts/gerar-hash-senha.mjs "minha-senha-aqui"
// ou:
//   npm run gerar-hash -- "minha-senha-aqui"

import { hashSync } from 'bcryptjs';

const senha = process.argv[2];

if (!senha) {
  console.error('Uso: node scripts/gerar-hash-senha.mjs "minha-senha-aqui"');
  process.exit(1);
}

if (senha.length < 6) {
  console.error('Escolha uma senha com pelo menos 6 caracteres.');
  process.exit(1);
}

const hash = hashSync(senha, 12);
const hashBase64 = Buffer.from(hash, 'utf8').toString('base64');

console.log('\nHash gerado com sucesso. Copie a linha abaixo para o seu .env (ou para as variáveis de ambiente do Vercel):\n');
console.log(`PANEL_PASSWORD_HASH=${hashBase64}\n`);
