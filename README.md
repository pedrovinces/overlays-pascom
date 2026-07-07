# Overlays Pascom

Sistema de videografismo (legendas de cântico, lower third, ticker de avisos, bug AO VIVO e contagem regressiva) para a transmissão da Santa Missa pelo OBS Studio, no estilo do [overlays.uno](https://overlays.uno). Duas partes conectadas em tempo real:

- **Painel de controle** (`/painel`): onde a equipe edita o conteúdo antes e durante a missa, protegido por uma senha única da equipe.
- **Páginas de saída** (`/saida/:token/...`): páginas HTML de fundo transparente, uma por widget, para colar no OBS como **Fonte de Navegador**. Atualizam sozinhas, sem recarregar, protegidas por um token longo na própria URL (o OBS não faz login).

Se você é da equipe de comunicação e só quer saber como usar no dia a dia, veja **[GUIA-DA-EQUIPE.md](./GUIA-DA-EQUIPE.md)** — este README aqui é para quem for instalar/manter o sistema.

## Stack escolhida e por quê

**Next.js + Supabase (Postgres + Realtime), hospedado no Vercel.** O Supabase dá sincronização em tempo real pronta (Realtime Broadcast) sem precisar manter um servidor com estado rodando o tempo todo, e tem um plano gratuito confortável para o volume de uma paróquia. O Vercel faz o deploy do Next.js sem servidor dedicado (só `git push`). Essa combinação prioriza baixa manutenção para uma pessoa só cuidando do projeto nas horas vagas, em vez de exigir operar infraestrutura própria.

## Como funciona (visão geral técnica)

- O banco (Postgres) é a fonte da verdade; toda leitura/escrita passa pelas rotas `/api/*` do Next.js, usando a chave `service_role` do Supabase (secreta, só no servidor). O Row Level Security do banco fica travado sem nenhuma política pública — o acesso direto ao banco com a chave pública (`anon`) não existe.
- Depois de cada alteração, o servidor publica o novo estado num canal do **Supabase Realtime (Broadcast)** nomeado a partir do token de saída do projeto (`overlay:<token>`). As páginas de saída assinam esse canal (com a chave `anon`, que só serve para isso) e recebem a atualização por WebSocket, tipicamente em bem menos de 1 segundo.
- As páginas de saída também guardam o último estado recebido no `localStorage` do navegador e buscam o estado mais atual do servidor ao carregar e ao reconectar — uma queda breve de conexão não apaga o overlay da tela.
- Autenticação do painel é uma senha única da equipe (hash bcrypt, nunca texto puro), com sessão em cookie assinado (JWT) válida por um tempo configurável. As páginas de saída não têm login — são protegidas pelo token longo e aleatório na URL.

## Estrutura do projeto

```
src/
  app/
    login/                    página de login do painel
    painel/                   painel de controle (protegido por senha)
      [projetoId]/            legenda, lower-third, ticker, bug-ao-vivo, saida (URLs/config)
      canticos/                biblioteca de músicas
      templates/               templates de celebração
    saida/[token]/             páginas de saída (Fonte de Navegador do OBS)
    api/                      rotas de API (painel + saída pública)
  components/                 componentes de UI (painel e widgets de saída)
  hooks/                      hooks de dados (SWR) e de tempo real
  lib/
    auth/                     sessão do painel (jose/JWT)
    api/                      validação e resposta padronizada das rotas
    overlay/                  tipos, defaults, snapshot/broadcast, repositório (CRUD)
    supabase/                 clientes Supabase (admin/service_role e realtime/anon)
supabase/schema.sql            esquema do banco + templates de exemplo
scripts/gerar-hash-senha.mjs    gera o hash da senha do painel
```

## Rodando localmente

Pré-requisitos: Node.js 20+ e uma conta gratuita no [Supabase](https://supabase.com).

1. **Instale as dependências**

   ```bash
   npm install
   ```

2. **Crie um projeto no Supabase** em [supabase.com/dashboard](https://supabase.com/dashboard/projects) (plano gratuito serve).

3. **Rode o schema do banco**: abra o **SQL Editor** do seu projeto Supabase, cole todo o conteúdo de [`supabase/schema.sql`](./supabase/schema.sql) e clique em "Run". Isso cria as tabelas, trava o acesso público (RLS) e cadastra 3 templates de exemplo.

4. **Copie o arquivo de variáveis de ambiente**

   ```bash
   cp .env.example .env.local
   ```

   Preencha (veja comentários em `.env.example` para onde achar cada valor):
   - `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`: em Project Settings → Data API / API Keys no painel do Supabase.
   - `SUPABASE_SERVICE_ROLE_KEY`: também em API Keys (a chave secreta — nunca exponha).
   - `PANEL_PASSWORD_HASH`: gere com `npm run gerar-hash -- "sua-senha-aqui"` e cole o valor **exatamente como impresso**.
   - `SESSION_SECRET`: gere com `openssl rand -base64 32`.
   - `SESSION_DURATION_HOURS`: `12` é um bom padrão.

   > ⚠️ **Não cole um hash bcrypt "cru"** (o formato `$2b$12$...`) direto em `PANEL_PASSWORD_HASH`. O carregador de variáveis de ambiente do Next.js interpreta `$algumaCoisa` como referência a outra variável e apaga esse trecho silenciosamente, corrompendo o hash sem nenhum erro visível — só o login para de funcionar. Por isso `gerar-hash-senha.mjs` já imprime o valor em base64; sempre use o script, nunca cole um hash gerado de outra forma.

5. **Rode o servidor de desenvolvimento**

   ```bash
   npm run dev
   ```

   Acesse [http://localhost:3000/painel](http://localhost:3000/painel) e entre com a senha escolhida no passo 4.

## Deploy (Vercel)

1. Suba este repositório para o GitHub (se ainda não estiver).
2. Em [vercel.com/new](https://vercel.com/new), importe o repositório.
3. Em **Environment Variables**, cadastre as mesmas variáveis do passo 4 acima (as mesmas do `.env.local`, com os valores de produção do seu projeto Supabase).
4. Clique em **Deploy**. O Vercel builda e publica automaticamente a cada `git push` na branch principal.
5. (Opcional, recomendado) Configure um domínio próprio em Project Settings → Domains, para as URLs de saída ficarem mais curtas e fáceis de reconhecer.

## Como criar uma nova celebração

No painel, na tela inicial (`/painel`), clique em **"Nova celebração"**, escolha um nome (ex.: "Missa Dominical 10h"), uma data opcional e um template (que já vem com os slots do lower third e a velocidade do ticker pré-configurados). Depois de criada, a celebração aparece na lista e tem suas próprias 4 URLs de saída, independentes de qualquer outra celebração.

## Como pegar as URLs de saída para o OBS

Dentro de uma celebração, vá na aba **"Saída"**. Lá estão as 4 URLs (legenda, lower third, ticker, bug AO VIVO), cada uma com botão de copiar e um link "Abrir" para conferir num navegador comum antes de configurar no OBS (nesse caso, é normal ver a página com fundo branco em vez de transparente — fora do OBS não tem vídeo atrás para mostrar através do fundo).

No OBS, para cada uma das 4 URLs:

1. Na cena da transmissão, clique em **+** na lista de Fontes → **Fonte de Navegador (Browser Source)**.
2. Cole a URL.
3. Defina **Largura** e **Altura** iguais à resolução do seu canvas (ex.: `1920` x `1080`), e posicione a fonte cobrindo a cena toda (canto superior esquerdo em 0,0) — cada página já se posiciona sozinha dentro desse espaço.
4. Deixe **"Desligar fonte quando não visível"** e **"Atualizar navegador quando a cena for ativada"** desmarcados, para o overlay continuar conectado e atualizando mesmo quando a cena não está no ar.
5. Não é preciso Chroma Key nem CSS customizado — o fundo já é transparente.

## Painel como Dock de Navegador Personalizado no OBS

Para acompanhar e controlar o painel sem sair da janela do OBS: **Exibir → Docks → Dock de Navegador Personalizado**, dê um nome, e cole a URL do painel (ex.: `https://seu-dominio.vercel.app/painel`). Vai pedir a senha da equipe normalmente. Isso é opcional — o painel funciona igual num navegador separado, celular ou tablet.

## Modelo de dados

Ver comentários em [`supabase/schema.sql`](./supabase/schema.sql) para o esquema completo. Resumo:

- **templates**: configuração padrão (slots do lower third, velocidade do ticker) reaproveitada ao criar uma celebração nova.
- **projetos**: uma celebração (nome, data, `token_saida` único, ativo/arquivada).
- **estados_overlay**: o estado ao vivo de cada widget de um projeto (legenda atual, lower third, config do ticker, bug ao vivo, contagem regressiva) — um registro por projeto.
- **canticos**: biblioteca de músicas (título + letra dividida em blocos de estrofe/refrão), reaproveitável entre celebrações.
- **itens_ticker**: avisos/intenções/aniversariantes cadastrados por celebração.

Uma diferença em relação ao rascunho inicial do modelo de dados: o **lower third guarda uma lista de "slots"** (ex.: celebrante, leiturista, e outros que a equipe quiser adicionar) em vez de campos fixos, para dar suporte de verdade a "mais de um slot configurado, trocáveis sem apagar o outro" — cada slot mantém seus próprios dados enquanto a equipe alterna qual está no ar.

## Segurança

- Senha única da equipe, guardada como hash bcrypt (nunca texto puro). Sessão do painel em cookie httpOnly assinado (JWT via [`jose`](https://github.com/panva/jose)), com validade configurável (`SESSION_DURATION_HOURS`, padrão 12h).
- `src/proxy.ts` (o antigo "Middleware", renomeado no Next.js 16) bloqueia por padrão todas as rotas do painel e suas APIs; cada rota de API do painel também confere a sessão de novo (`exigirSessaoApi`), como camada extra.
- Páginas de saída não têm login: são protegidas pelo `token_saida` de cada projeto (192 bits aleatórios, gerado com `crypto.randomBytes`), usado tanto para buscar o estado quanto como nome do canal de Realtime. Ninguém sem o link consegue ler nem assinar as atualizações de um projeto.
- O banco tem Row Level Security ativado sem nenhuma política para os papéis públicos — toda leitura/escrita passa pelas rotas de API, nunca direto do navegador.

## Ideias para versões futuras (não construídas nesta versão)

- **Modo ensaio isolado de verdade**: o pedido original sugere uma chave "modo ensaio" para testar sem risco de aparecer ao vivo. Considerei implementar isso nesta versão, mas a forma de fazer isso *de verdade* isolado (sem risco de qualquer alteração de teste refletir na saída real) exige ou (a) duplicar o estado de cada projeto em uma versão "produção" e uma "ensaio" com tokens separados, ou (b) um fluxo de rascunho/publicação separado do estado ao vivo — as duas mudam a arquitetura central do app (tudo é ao vivo e imediato, de propósito) mais do que um ajuste de baixo custo. Preferi não construir uma versão pela metade (ex.: só um aviso visual no painel, sem isolar a saída de verdade) que passe falsa sensação de segurança. Fica documentado aqui como próximo passo natural, a implementar quando houver clareza de qual dos dois modelos a equipe prefere na prática.
- **Cor litúrgica automática** por tempo do ano (verde/roxo/branco/vermelho) aplicada ao tema do lower third e do ticker, a partir de uma tabela própria do calendário litúrgico mantida pela pastoral (sem depender de API externa não confirmada).
- **QR code de dízimo/oferta** como widget independente, ativado manualmente no momento da coleta.
- Suporte a outros softwares de transmissão além do OBS, e múltiplos temas visuais — fora de escopo por design (a identidade visual é única, da paróquia).

## Scripts úteis

```bash
npm run dev          # servidor de desenvolvimento
npm run build         # build de produção
npm run lint           # ESLint
npm run gerar-hash -- "senha"   # gera o valor de PANEL_PASSWORD_HASH
```
