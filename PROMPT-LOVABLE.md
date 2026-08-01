# Prompt para o Lovable — Overlays Pascom

Este arquivo contém o prompt pronto para colar no [Lovable](https://lovable.dev)
e reconstruir/evoluir este projeto lá. Ele foi escrito a partir do que já existe
neste repositório (modelo de dados, tipos, widgets e regras de segurança), já
adaptado para a stack do Lovable (React + Vite + Supabase), que **não** tem
rotas de servidor do Next.js.

**Como usar:** cole a seção "PROMPT" inteira na primeira mensagem do projeto novo
no Lovable. Se ele travar ou entregar demais de uma vez, use a divisão em fases
do final — cole a Fase 0 + Fase 1 primeiro, e depois cada fase seguinte como uma
mensagem nova.

---

## PROMPT

### 1. Contexto e objetivo

Construa um sistema web de **videografismo para transmissão ao vivo** (estilo
[overlays.uno](https://overlays.uno)) para a **WebTV São Judas Tadeu**, usado nas
transmissões de missas e eventos da paróquia pelo **OBS Studio**.

O sistema tem duas metades que conversam em tempo real:

1. **Painel de controle** — onde a equipe de comunicação edita o conteúdo antes e
   durante a celebração. Protegido por login.
2. **Páginas de saída** — páginas de **fundo transparente**, uma por widget, que
   são coladas no OBS como **Fonte de Navegador (Browser Source)**. Elas nunca
   têm login (o OBS não sabe fazer login): são protegidas por um **token longo e
   aleatório na própria URL**. Elas atualizam sozinhas, sem recarregar, em menos
   de 1 segundo depois de qualquer mudança no painel.

Todo o texto de interface, nomes de rota e mensagens devem estar em
**português do Brasil**. O público-alvo é uma equipe de voluntários de paróquia,
não técnica: a interface precisa ser óbvia, com botões grandes e rótulos claros.

### 2. Stack e restrições

- React + Vite + TypeScript + Tailwind + shadcn/ui + React Router (o padrão do Lovable).
- **Supabase** para banco (Postgres), Realtime e Auth — use a integração nativa do Lovable.
- **Edge Functions** do Supabase para tudo que precise da chave `service_role`.
- **Nunca** exponha a chave `service_role` no código do cliente. Ela só pode
  aparecer dentro de Edge Function, lida de variável de ambiente.
- Não use nenhuma biblioteca de UI além de shadcn/ui e Tailwind. Sem Redux, sem
  MUI, sem styled-components.
- Sem dependência de nenhum serviço pago além do plano gratuito do Supabase.

### 3. Modelo de dados (aplique exatamente este schema)

Crie estas tabelas no Supabase. Os nomes de coluna são em português e em
`snake_case`; o conteúdo dos campos `jsonb` usa chaves em `camelCase` — respeite
essa mistura exatamente como está, porque o front-end lê o jsonb direto sem
tradução.

```sql
-- Configuração padrão reaproveitável por tipo de celebração
create table templates (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  descricao text not null default '',
  config jsonb not null default '{}'::jsonb,
  criado_em timestamptz not null default now()
);

-- Uma "celebração" (ex.: "Missa Dominical 10h" de um domingo específico)
create table projetos (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  data_celebracao date,
  token_saida text not null unique,
  ativo boolean not null default true,
  template_id uuid references templates(id) on delete set null,
  criado_em timestamptz not null default now()
);

-- Estado AO VIVO de cada widget. Uma linha por projeto. É a fonte da verdade.
create table estados_overlay (
  id uuid primary key default gen_random_uuid(),
  projeto_id uuid not null unique references projetos(id) on delete cascade,

  -- { canticoId, canticoTitulo, blocoIndex, totalBlocos, tipoBloco, numero, texto, visivel }
  legenda_atual jsonb not null default
    '{"canticoId":null,"canticoTitulo":null,"blocoIndex":null,"totalBlocos":null,"tipoBloco":null,"numero":null,"texto":"","visivel":false}'::jsonb,

  -- { slots: [{id, rotulo, nome, funcao, leitura, tempoLiturgico}], slotAtivoId, visivel, autoEsconderSegundos }
  lower_third jsonb not null default
    '{"slots":[],"slotAtivoId":null,"visivel":false,"autoEsconderSegundos":8}'::jsonb,

  -- { ativo, velocidade } — os textos ficam na tabela itens_ticker
  ticker jsonb not null default '{"ativo":false,"velocidade":60}'::jsonb,

  -- { ativo }
  live_bug jsonb not null default '{"ativo":false}'::jsonb,

  -- { ativo, alvoDatetime, aoChegarZero: "ao_vivo"|"mensagem", mensagemTransicao }
  contagem jsonb not null default
    '{"ativo":false,"alvoDatetime":null,"aoChegarZero":"mensagem","mensagemTransicao":"Iniciando..."}'::jsonb,

  atualizado_em timestamptz not null default now()
);

-- Biblioteca de músicas, reaproveitável entre celebrações
create table canticos (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  -- [{ tipo: "estrofe"|"refrao", numero: number|null, texto: string }, ...]
  blocos jsonb not null default '[]'::jsonb,
  criado_em timestamptz not null default now()
);

-- Avisos / intenções / aniversariantes de uma celebração
create table itens_ticker (
  id uuid primary key default gen_random_uuid(),
  projeto_id uuid not null references projetos(id) on delete cascade,
  tipo text not null default 'aviso' check (tipo in ('aviso','intencao','aniversariante')),
  texto text not null,
  ordem integer not null default 0,
  ativo boolean not null default true,
  criado_em timestamptz not null default now()
);

create index itens_ticker_projeto_idx on itens_ticker (projeto_id);
create index projetos_ativo_idx on projetos (ativo);
```

Cadastre 3 templates de exemplo: **"Missa Dominical"** (slots celebrante +
leiturista, auto-esconder 8s, velocidade 60), **"Missa de Semana"** (só
celebrante, 8s, 60) e **"Celebração Especial"** (celebrante + leiturista +
convidado, 10s, velocidade 50). Cada slot tem o formato
`{"id":"celebrante","rotulo":"Celebrante","nome":"","funcao":"Pároco","leitura":"","tempoLiturgico":""}`.

### 4. Segurança (parte crítica — não simplifique)

- **Ative RLS em todas as 5 tabelas.**
- **Painel:** use **Supabase Auth com e-mail + senha**. A equipe tem contas
  reais. Policies: qualquer usuário `authenticated` pode `select/insert/update/delete`
  em todas as tabelas. Não crie tela pública de cadastro — as contas da equipe são
  criadas pelo administrador no painel do Supabase. Faça só a tela de login e o
  "esqueci minha senha".
- **Páginas de saída:** são públicas e **não** usam login. Elas leem o estado
  através de uma **Edge Function** chamada `estado-publico`, que:
  - recebe `?token=<token_saida>`;
  - usa a `service_role` (do ambiente) para achar o projeto por `token_saida`;
  - retorna o snapshot completo em JSON (formato na seção 5);
  - retorna `404` se o token não existir, sem revelar nada;
  - responde a `OPTIONS` com CORS liberado (o OBS carrega de outra origem).
  - **Não** crie nenhuma policy de RLS que permita ao papel `anon` ler as tabelas
    diretamente. O token na URL é a única chave, e ele só vale dentro da Edge Function.
- **Geração do token:** 24 bytes aleatórios criptográficos em hex/base64url
  (~192 bits), gerado no servidor (Edge Function `criar-projeto` ou default do
  Postgres com `encode(gen_random_bytes(24),'hex')`). Nunca gere token com
  `Math.random()`.

### 5. Sincronização em tempo real

O snapshot completo publicado para as páginas de saída tem exatamente este formato:

```ts
interface EstadoOverlaySnapshot {
  projeto: { id: string; nome: string; ativo: boolean };
  legenda: {
    canticoId: string | null; canticoTitulo: string | null;
    blocoIndex: number | null; totalBlocos: number | null;
    tipoBloco: 'estrofe' | 'refrao' | null; numero: number | null;
    texto: string; visivel: boolean;
  };
  lowerThird: {
    slots: { id: string; rotulo: string; nome: string; funcao: string; leitura: string; tempoLiturgico: string }[];
    slotAtivoId: string | null; visivel: boolean; autoEsconderSegundos: number;
  };
  ticker: {
    ativo: boolean; velocidade: number;
    itens: { id: string; projetoId: string; tipo: 'aviso'|'intencao'|'aniversariante'; texto: string; ordem: number; ativo: boolean }[];
  };
  liveBug: { ativo: boolean };
  contagem: {
    ativo: boolean; alvoDatetime: string | null;
    aoChegarZero: 'ao_vivo' | 'mensagem'; mensagemTransicao: string;
  };
  atualizadoEm: string;
}
```

Fluxo obrigatório:

1. O painel grava no banco (a tabela é a fonte da verdade).
2. Logo depois de gravar, o painel publica o snapshot novo inteiro num canal de
   **Supabase Realtime Broadcast** chamado `overlay:<token_saida>`, evento `estado`.
3. As páginas de saída assinam esse canal e re-renderizam ao receber.
4. **Robustez obrigatória** (uma missa não pode ficar sem overlay por causa de um
   Wi-Fi ruim):
   - ao carregar, a página de saída busca o estado atual na Edge Function
     `estado-publico` antes/enquanto assina o canal;
   - toda vez que o canal reconectar, busque de novo na Edge Function (o
     broadcast não tem histórico — mensagens perdidas durante a queda somem);
   - guarde o último snapshot recebido no `localStorage` (chave por token) e use-o
     como estado inicial, para a tela não piscar em branco ao recarregar;
   - nunca mostre spinner, erro, texto de "carregando" ou qualquer placeholder
     numa página de saída. Se não há dados, **não desenhe nada** (tela vazia).

### 6. Telas do painel

Rotas: `/login`, `/painel` (lista de celebrações), `/painel/nova`,
`/painel/:projetoId` (com abas), `/painel/canticos`, `/painel/templates`.

**`/painel` — lista de celebrações.** Cards com nome, data e status
(ativa/arquivada), botão "Nova celebração", e ação de arquivar. Ao abrir uma
celebração, cai na aba Legenda.

**`/painel/nova`.** Nome, data (opcional) e escolha de template. Ao criar: gera
`token_saida`, cria a linha em `estados_overlay` já preenchida com a config do
template (slots do lower third, velocidade do ticker) e cria os itens de ticker
padrão do template.

**Abas dentro de uma celebração:** Legenda · Lower Third · Ticker · Bug AO VIVO ·
Saída.

**Aba Legenda (a mais usada durante a missa — otimize para velocidade).**
- Seletor de cântico da biblioteca (com busca por título).
- Ao escolher, mostra todos os blocos (estrofes e refrões) do cântico em lista
  vertical, cada um clicável. Clicar num bloco o coloca no ar imediatamente.
- Botões grandes **"◀ Anterior"** e **"Próximo ▶"**, e um botão de destaque
  **"Esconder / Mostrar"** que alterna `visivel`.
- Indicador claro do que está no ar agora: "Bloco 3 de 7 — Refrão".
- **Atalhos de teclado:** seta esquerda/direita = anterior/próximo; barra de
  espaço = mostrar/esconder. Mostre uma legenda discreta com os atalhos.
- Campo de "texto livre" para pôr algo no ar que não está em nenhum cântico.

**Aba Lower Third.**
- Lista de **slots** (não campos fixos!). Cada slot tem rótulo, nome, função,
  leitura e tempo litúrgico, e mantém seus próprios dados. Ex.: o slot
  "Celebrante" guarda "Pe. João" enquanto o slot "Leiturista" guarda "Maria" —
  alternar entre eles não apaga nenhum dos dois.
- Botão "Adicionar slot" e remoção de slot.
- Cada slot tem um botão "Colocar no ar" que define `slotAtivoId` e `visivel: true`.
- Botão global de esconder, e campo numérico "auto-esconder após N segundos"
  (0 desliga o auto-esconder).

**Aba Ticker.**
- Lista de itens (avisos / intenções / aniversariantes), com tipo, texto,
  reordenação (arrastar ou setas) e um interruptor "ativo" por item.
- Interruptor geral liga/desliga o ticker, e um controle de velocidade
  (pixels por segundo, 10 a 200, padrão 60).

**Aba Bug AO VIVO.**
- Interruptor do selo "AO VIVO".
- Contagem regressiva: interruptor, campo de data/hora alvo, escolha do que
  acontece ao chegar em zero (`ao_vivo` = vira o selo AO VIVO, ou `mensagem` =
  mostra um texto), e o campo do texto de transição (padrão "Iniciando...").

**Aba Saída.**
- As URLs completas dos widgets, cada uma com botão "Copiar" e link "Abrir".
- Um aviso explicando que, aberta fora do OBS, a página aparece com fundo branco
  em vez de transparente — isso é normal.
- Instruções curtas de como configurar a Fonte de Navegador no OBS.

**`/painel/canticos`.** CRUD da biblioteca. O editor de letra deve permitir
adicionar blocos marcados como **estrofe** (numerada) ou **refrão**, reordenar e
remover. Inclua um botão **"Colar letra inteira"** que abre um campo de texto
grande: ao colar a letra completa, o sistema separa em blocos automaticamente
usando linhas em branco como divisor, e a pessoa só ajusta quais são refrão.

**`/painel/templates`.** CRUD dos templates (nome, descrição, slots padrão do
lower third, auto-esconder, velocidade do ticker, itens de ticker padrão).

### 7. Páginas de saída (o que aparece no OBS)

Rotas: `/saida/:token/legenda`, `/saida/:token/lower-third`,
`/saida/:token/ticker`, `/saida/:token/bug-ao-vivo`.

**Regras que valem para as quatro (não negocie nenhuma):**
- Fundo **100% transparente**: nessas rotas, `html`, `body` e o container raiz
  precisam ter `background: transparent`. Se o tema do Tailwind/shadcn pinta o
  `body`, sobrescreva especificamente nessas rotas.
- `overflow: hidden`, sem barra de rolagem, sem margem do body.
- `pointer-events: none` em tudo.
- Nenhum elemento de UI: sem cabeçalho, sem menu, sem botão, sem favicon visível,
  sem mensagem de erro, sem "carregando".
- Cada página ocupa a tela inteira (`position: fixed; inset: 0`) e se posiciona
  sozinha dentro dela — no OBS a fonte é criada em 1920×1080 cobrindo a cena toda.
- Use unidades relativas (`vw`, `vh`) para escalar junto com a resolução.
- Textos sempre com sombra forte (`text-shadow: 0 2px 10px rgba(0,0,0,.7), 0 0 2px rgba(0,0,0,.9)`)
  para ficarem legíveis sobre qualquer imagem de vídeo.
- Transições de opacidade de ~300ms ao entrar e sair. Nada de aparecer/sumir seco.

**Legenda de cântico.** Caixa centralizada na parte de baixo
(`items-end justify-center`, padding `4vw`, `padding-bottom: 6vh`), largura máxima
`88vw`, cantos arredondados, fundo `rgba(0,0,0,0.45)`, texto branco, negrito,
centralizado, `line-height: 1.35`, respeitando quebras de linha (`white-space: pre-line`).
O **tamanho da fonte se ajusta automaticamente** ao tamanho do texto, entre 22px e
56px, para estrofes longas nunca vazarem da tela. Uma animação sutil de entrada
dispara a cada troca de bloco.

**Lower third.** Barra na parte inferior esquerda (`bottom: 8vh`, `padding-x: 5vw`),
largura máxima `70vw`. Uma faixa vertical colorida de ~6px à esquerda, e ao lado
um bloco com fundo escuro semitransparente contendo: **nome** em destaque (negrito,
grande) com a **função** ao lado em cinza claro menor, e, embaixo e menor ainda,
**tempo litúrgico** e **leitura** quando preenchidos. Entra deslizando de baixo
(~16px) junto com o fade. Some sozinho depois de `autoEsconderSegundos` — esse
cronômetro reinicia toda vez que muda o slot ativo ou o comando de mostrar, e
**é decidido só na página de saída, nunca gravado de volta no banco**.

**Ticker.** Faixa colada na base da tela (`bottom: 0`), fundo escuro
semitransparente, altura confortável. Rolagem **contínua e sem emenda** da direita
para a esquerda: renderize a lista de itens **duas vezes** lado a lado e anime o
conjunto; a duração da animação é `largura_de_uma_volta / velocidade` (em px/s),
recalculada quando os itens ou a velocidade mudam. Cada item mostra uma etiqueta
arredondada com o tipo ("Aviso", "Intenção", "Aniversário") seguida do texto. Só
entram itens com `ativo: true`; se não houver nenhum, ou o ticker estiver
desligado, a página não desenha nada.

**Bug AO VIVO / contagem.** Canto superior esquerdo (~24px de cada borda). Tem três
estados mutuamente exclusivos, nesta ordem de prioridade:
1. **Contagem em andamento** (contagem ativa e alvo no futuro): caixa arredondada
   com o texto "A MISSA COMEÇA EM" pequeno e em maiúsculas espaçadas, e embaixo o
   tempo restante em fonte monoespaçada grande, com dígitos de largura fixa
   (`tabular-nums`) para não tremer a cada segundo.
2. **Contagem zerada com `aoChegarZero: "mensagem"`**: a caixa mostra o
   `mensagemTransicao`.
3. **Selo AO VIVO** (quando `liveBug.ativo`, ou a contagem zerou com
   `aoChegarZero: "ao_vivo"`): pílula arredondada com uma bolinha vermelha
   **pulsando** e a palavra "AO VIVO" em maiúsculas.

Se nenhum dos três se aplica, a página não desenha nada.

### 8. Personalização visual

Cada celebração tem um **tema** editável numa aba "Aparência" do painel, salvo em
`projetos.tema` (jsonb) e incluído no snapshot. O tema controla, por widget:

- cor de destaque (a faixa do lower third, a etiqueta do ticker, a bolinha do AO VIVO);
- cor e opacidade do fundo das caixas;
- cor do texto;
- família de fonte (ofereça de 4 a 6 opções web-safe/Google Fonts) e escala de
  tamanho (por exemplo 80% a 150%);
- canto/posição de cada widget (o bug AO VIVO e o lower third devem poder ir para
  qualquer um dos quatro cantos; a legenda, para o topo ou a base);
- logo da paróquia: upload para o Supabase Storage, com opção de exibir como marca
  d'água num canto, com tamanho e opacidade ajustáveis.

Ofereça também **presets prontos por tempo litúrgico** (verde/Comum, roxo/Advento
e Quaresma, branco/Natal e Páscoa, vermelho/Pentecostes e mártires) que preenchem
o tema com um clique. As páginas de saída aplicam o tema via variáveis CSS, e o
painel mostra uma **prévia ao vivo** de cada widget sobre um fundo xadrez
(indicando transparência) enquanto a pessoa mexe nos controles.

### 9. Critérios de aceite

O trabalho está pronto quando:

1. Com o painel aberto numa aba e as 4 páginas de saída em outras, qualquer
   alteração no painel aparece nas saídas em **menos de 1 segundo**, sem recarregar.
2. Recarregar uma página de saída **mantém** o que estava no ar (não pisca vazio,
   não perde estado).
3. Desligar e religar a rede por 30 segundos: a página de saída **volta sozinha**
   ao estado correto, sem intervenção.
4. Abrir uma URL de saída com token inválido não vaza dado nenhum e não quebra a
   tela (fica em branco).
5. Nenhuma requisição do navegador contém a chave `service_role`.
6. Sem sessão, `/painel` redireciona para `/login`; as rotas `/saida/:token/*`
   funcionam sem nenhum login.
7. As páginas de saída não têm barra de rolagem nem fundo opaco.
8. Dois slots de lower third preenchidos: alternar entre eles não apaga os dados
   de nenhum dos dois.

### 10. Ordem de implementação

Implemente nesta ordem, entregando cada fase funcionando antes de ir para a
seguinte:

- **Fase 0** — Supabase: tabelas, RLS, templates de exemplo, Auth e tela de login.
- **Fase 1** — CRUD de celebrações (`/painel`, `/painel/nova`) com geração de token
  e criação do estado inicial.
- **Fase 2** — Edge Function `estado-publico` + hook de saída (busca inicial +
  broadcast + `localStorage` + refetch ao reconectar).
- **Fase 3** — Biblioteca de cânticos + aba Legenda + página de saída da legenda.
  (Esta é a fatia mais importante: valide o ciclo completo aqui.)
- **Fase 4** — Lower third (aba + saída).
- **Fase 5** — Ticker (aba + saída).
- **Fase 6** — Bug AO VIVO e contagem regressiva (aba + saída).
- **Fase 7** — Aba Saída com as URLs, cópia e instruções do OBS.
- **Fase 8** — Templates.
- **Fase 9** — Personalização visual (tema, presets litúrgicos, logo, prévia).

---

## Observações para uso no Lovable

- **O que muda em relação a este repositório:** aqui o acesso ao banco passa por
  rotas de API do Next.js usando `service_role`, e o login é uma senha única de
  equipe (hash bcrypt + JWT em cookie). No Lovable não existe esse servidor, então
  o prompt troca isso por **Supabase Auth + RLS** para o painel e uma **Edge
  Function** para a leitura pública por token. É a adaptação correta para a stack
  de lá — não é uma perda de segurança, desde que a regra "nenhuma policy pública
  nas tabelas" seja respeitada.
- **Contas da equipe:** com Supabase Auth, cada pessoa tem e-mail e senha
  próprios. Se preferir mesmo uma senha única compartilhada, troque a seção 4 por
  "uma conta única de equipe, criada manualmente no Supabase" — mas contas
  individuais são melhores (dá para revogar o acesso de uma pessoa sem trocar a
  senha de todo mundo).
- **Testar no OBS:** a URL de preview do Lovable serve para testar, mas ela muda a
  cada publicação. Para a transmissão de verdade, publique o projeto e use a URL
  publicada (ou um domínio próprio) nas Fontes de Navegador, senão os overlays
  quebram no dia.
- **Se o Lovable entregar demais de uma vez e quebrar**, cole só as seções 1 a 5
  na primeira mensagem e depois peça cada fase da seção 10 separadamente,
  referenciando as seções 6 e 7 conforme precisar.
