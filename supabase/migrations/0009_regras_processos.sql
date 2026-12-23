-- Regras e Processos (Geral): políticas, regras e processos da empresa, antes no Notion.
-- Cada documento tem texto em Markdown (conteudo_md) e, opcionalmente, uma página HTML completa
-- (conteudo_html) que aparece isolada, num quadro, para manter o visual feito à mão.
-- Imagens e arquivos (PDF, Word...) ficam em rp_arquivos e são servidos só a quem tem a sessão do site.
-- RLS ligado e sem policies, como nas demais tabelas: só o servidor do sistema acessa.

create table if not exists rp_documentos (
  id uuid primary key default gen_random_uuid(),
  numero int unique,
  titulo text not null,
  icone text,
  tipos text[] not null default '{}',
  risco text check (risco in ('Baixo', 'Médio', 'Alto', 'Crítico')),
  status text not null default 'Vigente' check (status in ('Rascunho', 'Em revisão', 'Vigente', 'Suspensa', 'Obsoleta')),
  vigencia date,
  redatores text[] not null default '{}',
  areas text[] not null default '{}',
  alteracoes_recentes text,
  conteudo_md text not null default '',
  conteudo_html text,
  notion_id text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists rp_arquivos (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  tipo text not null,
  tamanho int not null,
  dados bytea not null,
  created_at timestamptz not null default now()
);

alter table rp_documentos enable row level security;
alter table rp_arquivos enable row level security;

-- Rascunho anterior desta tabela (login pelo Supabase Auth): o sistema usa a senha do painel, então sai.
drop policy if exists rp_documentos_select on rp_documentos;
drop policy if exists rp_documentos_insert on rp_documentos;
drop policy if exists rp_documentos_update on rp_documentos;
drop policy if exists rp_documentos_delete on rp_documentos;
drop trigger if exists rp_documentos_touch on rp_documentos;
drop function if exists rp_touch();
drop function if exists rp_papel();
drop table if exists rp_usuarios;
alter table rp_documentos drop column if exists updated_by;
