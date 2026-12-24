-- Mural de Atendimento (Comercial): os melhores atendimentos dos vendedores, para servir de exemplo ao time,
-- e os atendimentos que mostram "como não fazer". Cada entrada tem vendedor, BU, o motivo de ser exemplo,
-- pontos de destaque e prints da conversa. Os prints ficam em rp_arquivos (mesmo envio das Regras e Processos,
-- servidos só a quem tem a sessão do site); aqui só se guardam os ids, na ordem de exibição.
-- RLS ligado e sem policies, como nas demais tabelas: só o servidor do sistema acessa.

create table if not exists mural_atendimentos (
  id uuid primary key default gen_random_uuid(),
  categoria text not null default 'referencia' check (categoria in ('referencia', 'evitar')),
  bu text check (bu in ('CPPEM', 'Colégio', 'Unicive')),
  vendedor text not null,
  titulo text not null,
  resumo text not null default '',
  destaques text[] not null default '{}',
  cliente text,
  imagens uuid[] not null default '{}',
  link_url text,
  link_rotulo text,
  ativo boolean not null default true,
  position int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists mural_atendimentos_lista on mural_atendimentos (categoria, ativo, position);

alter table mural_atendimentos enable row level security;
