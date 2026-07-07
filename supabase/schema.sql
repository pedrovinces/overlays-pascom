-- Overlays Pascom — esquema do banco (Supabase / Postgres)
--
-- Como usar: copie todo este arquivo e cole no SQL Editor do seu projeto
-- Supabase (https://supabase.com/dashboard/project/_/sql/new) e clique em
-- "Run". Isso cria todas as tabelas, trava o acesso público (RLS) e
-- cadastra 3 templates de exemplo.
--
-- Este script é seguro para rodar de novo do zero em um projeto novo.
-- Não rode em um banco que já tem dados importantes sem revisar os
-- comandos "drop table" abaixo.

-- Descomente as linhas abaixo apenas se quiser apagar tudo e recomeçar:
-- drop table if exists itens_ticker cascade;
-- drop table if exists estados_overlay cascade;
-- drop table if exists projetos cascade;
-- drop table if exists canticos cascade;
-- drop table if exists templates cascade;

-- ---------------------------------------------------------------------
-- templates: configuração padrão reaproveitável por tipo de celebração
-- ---------------------------------------------------------------------
create table if not exists templates (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  descricao text not null default '',
  config jsonb not null default '{}'::jsonb,
  criado_em timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- projetos: uma "celebração" (ex.: Missa Dominical 10h de um domingo)
-- ---------------------------------------------------------------------
create table if not exists projetos (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  data_celebracao date,
  token_saida text not null unique,
  ativo boolean not null default true,
  template_id uuid references templates(id) on delete set null,
  criado_em timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- estados_overlay: o estado atual (ao vivo) de cada widget de um projeto.
-- Uma linha por projeto. As páginas de saída só leem isto (via API); o
-- painel escreve. Depois de cada escrita, o servidor publica o mesmo
-- conteúdo num canal de broadcast do Supabase Realtime (ver
-- src/lib/overlay/snapshot.ts), então esta tabela é a "fonte da verdade"
-- e o broadcast é só o mensageiro em tempo real.
-- ---------------------------------------------------------------------
create table if not exists estados_overlay (
  id uuid primary key default gen_random_uuid(),
  projeto_id uuid not null unique references projetos(id) on delete cascade,

  -- legenda_atual: { canticoId, canticoTitulo, blocoIndex, totalBlocos, tipoBloco, numero, texto, visivel }
  legenda_atual jsonb not null default
    '{"canticoId":null,"canticoTitulo":null,"blocoIndex":null,"totalBlocos":null,"tipoBloco":null,"numero":null,"texto":"","visivel":false}'::jsonb,

  -- lower_third: { slots: [{id, rotulo, nome, funcao, leitura, tempoLiturgico}], slotAtivoId, visivel, autoEsconderSegundos }
  lower_third jsonb not null default
    '{"slots":[],"slotAtivoId":null,"visivel":false,"autoEsconderSegundos":8}'::jsonb,

  -- ticker: { ativo, velocidade } — os itens de texto ficam na tabela itens_ticker
  ticker jsonb not null default
    '{"ativo":false,"velocidade":60}'::jsonb,

  -- live_bug: { ativo }
  live_bug jsonb not null default
    '{"ativo":false}'::jsonb,

  -- contagem: { ativo, alvoDatetime, aoChegarZero: "ao_vivo"|"mensagem", mensagemTransicao }
  contagem jsonb not null default
    '{"ativo":false,"alvoDatetime":null,"aoChegarZero":"mensagem","mensagemTransicao":"Iniciando..."}'::jsonb,

  atualizado_em timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- canticos: biblioteca de músicas reaproveitável entre projetos
-- ---------------------------------------------------------------------
create table if not exists canticos (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  -- blocos: [{ tipo: "estrofe"|"refrao", numero: number|null, texto: string }, ...]
  blocos jsonb not null default '[]'::jsonb,
  criado_em timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- itens_ticker: avisos / intenções / aniversariantes de um projeto
-- ---------------------------------------------------------------------
create table if not exists itens_ticker (
  id uuid primary key default gen_random_uuid(),
  projeto_id uuid not null references projetos(id) on delete cascade,
  tipo text not null default 'aviso' check (tipo in ('aviso', 'intencao', 'aniversariante')),
  texto text not null,
  ordem integer not null default 0,
  ativo boolean not null default true,
  criado_em timestamptz not null default now()
);

create index if not exists itens_ticker_projeto_idx on itens_ticker (projeto_id);
create index if not exists projetos_ativo_idx on projetos (ativo);

-- ---------------------------------------------------------------------
-- Segurança: Row Level Security travada por padrão.
--
-- Nenhuma "policy" é criada para os papéis anon/authenticated, ou seja,
-- o acesso público direto ao banco (com a chave anon) fica totalmente
-- bloqueado para estas tabelas. Todo acesso (leitura e escrita) passa
-- pelas rotas /api/* da aplicação Next.js, que usam a chave
-- "service_role" (secreta, nunca exposta ao navegador) e fazem sua
-- própria checagem de autenticação/token antes de tocar no banco.
-- ---------------------------------------------------------------------
alter table templates enable row level security;
alter table projetos enable row level security;
alter table estados_overlay enable row level security;
alter table canticos enable row level security;
alter table itens_ticker enable row level security;

-- ---------------------------------------------------------------------
-- Templates de exemplo (pode editar/apagar pelo painel depois)
-- ---------------------------------------------------------------------
insert into templates (nome, descricao, config)
values
  (
    'Missa Dominical',
    'Missa de domingo, com celebrante e leiturista pré-configurados.',
    '{
      "lowerThird": {
        "slots": [
          {"id": "celebrante", "rotulo": "Celebrante", "nome": "", "funcao": "Pároco", "leitura": "", "tempoLiturgico": ""},
          {"id": "leiturista", "rotulo": "Leiturista", "nome": "", "funcao": "Leitor(a)", "leitura": "", "tempoLiturgico": ""}
        ],
        "autoEsconderSegundos": 8
      },
      "ticker": { "velocidade": 60 },
      "itensTickerPadrao": []
    }'::jsonb
  ),
  (
    'Missa de Semana',
    'Missa de dia de semana, mais simples, com apenas o celebrante.',
    '{
      "lowerThird": {
        "slots": [
          {"id": "celebrante", "rotulo": "Celebrante", "nome": "", "funcao": "Pároco", "leitura": "", "tempoLiturgico": ""}
        ],
        "autoEsconderSegundos": 8
      },
      "ticker": { "velocidade": 60 },
      "itensTickerPadrao": []
    }'::jsonb
  ),
  (
    'Celebração Especial',
    'Festas, celebrações comunitárias e eventos fora da rotina semanal.',
    '{
      "lowerThird": {
        "slots": [
          {"id": "celebrante", "rotulo": "Celebrante", "nome": "", "funcao": "Pároco", "leitura": "", "tempoLiturgico": ""},
          {"id": "leiturista", "rotulo": "Leiturista", "nome": "", "funcao": "Leitor(a)", "leitura": "", "tempoLiturgico": ""},
          {"id": "convidado", "rotulo": "Convidado(a)", "nome": "", "funcao": "", "leitura": "", "tempoLiturgico": ""}
        ],
        "autoEsconderSegundos": 10
      },
      "ticker": { "velocidade": 50 },
      "itensTickerPadrao": []
    }'::jsonb
  )
on conflict do nothing;
