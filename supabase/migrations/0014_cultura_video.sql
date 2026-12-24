-- Cultura e Squads: um item da galeria pode ter um vídeo guardado no banco (rp_arquivos, tipo mp4),
-- já comprimido. Servido pela mesma rota dos demais arquivos (só com a sessão do site), com suporte a Range.

alter table cultura_itens add column if not exists video uuid;
