-- Cultura e Squads (Comercial): os squads, as canções coletivas e os arquivos da cultura (fotos e links de vídeo).
-- O ritual de acolhimento é texto fixo da página. As imagens ficam em rp_arquivos (mesmo envio das Regras e Processos,
-- servidas só a quem tem a sessão do site); aqui só se guarda o id. Vídeos não são guardados: entram como link.
-- RLS ligado e sem policies, como nas demais tabelas: só o servidor do sistema acessa.

create table if not exists cultura_itens (
  id uuid primary key default gen_random_uuid(),
  secao text not null check (secao in ('capa', 'squad', 'cancao', 'arquivo')),
  rotulo text,
  titulo text not null default '',
  texto text not null default '',
  imagem uuid,
  link_url text,
  link_rotulo text,
  ativo boolean not null default true,
  position int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists cultura_itens_lista on cultura_itens (secao, ativo, position);

alter table cultura_itens enable row level security;
