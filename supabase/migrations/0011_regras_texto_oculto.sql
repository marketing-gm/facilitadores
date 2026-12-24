-- Regras e Processos: "texto_oculto" esconde o texto do documento na página (fica só para a busca e a edição).
-- Serve para processos cuja página HTML já diz tudo e o texto só repetiria o conteúdo.
alter table rp_documentos add column if not exists texto_oculto boolean not null default false;
