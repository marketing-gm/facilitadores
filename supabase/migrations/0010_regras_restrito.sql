-- Regras e Processos: documento "restrito" (salários, comissões, acordo societário...).
-- Quem entra só com a senha do site não vê nem acha o documento; só a sessão do painel (/admin) enxerga.
alter table rp_documentos add column if not exists restrito boolean not null default false;
