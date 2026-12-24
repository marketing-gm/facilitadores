"use server";

import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { enviarArquivo } from "@/app/admin/regras-e-processos/actions";
import { requireAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import { SECOES } from "@/config/cultura-squads";
import { UUID } from "@/lib/regras";
import { TAGS } from "@/lib/tags";

// Ações do painel de Cultura e Squads. Todas conferem a sessão do painel.
export type Resultado = { erro?: string; id?: string };
export type ResultadoImagem = { erro?: string; id?: string };

const IMAGENS = new Set(["png", "jpg", "jpeg", "webp", "gif"]);
const texto = (fd: FormData, nome: string) => String(fd.get(nome) ?? "").trim();
const atualizar = () => revalidateTag(TAGS.cultura, { expire: 0 });

/** Envia uma imagem (só imagem) e devolve o id para guardar no item. Reaproveita o envio das Regras e Processos. */
export async function enviarImagem(fd: FormData): Promise<ResultadoImagem> {
  await requireAdmin();
  const arquivo = fd.get("arquivo");
  if (!(arquivo instanceof File)) return { erro: "Escolha uma imagem." };
  const ext = arquivo.name.split(".").pop()?.toLowerCase() ?? "";
  if (!IMAGENS.has(ext)) return { erro: "Use uma imagem (PNG, JPG, WebP ou GIF)." };
  const r = await enviarArquivo(fd);
  const id = r.url?.split("/").pop() ?? "";
  if (r.erro || !UUID.test(id)) return { erro: r.erro ?? "Não foi possível enviar a imagem." };
  return { id };
}

export async function salvarItem(fd: FormData): Promise<Resultado> {
  await requireAdmin();
  const id = texto(fd, "id");
  const secao = texto(fd, "secao");
  const rotulo = texto(fd, "rotulo").slice(0, 60) || null;
  const titulo = texto(fd, "titulo").slice(0, 160);
  const corpo = String(fd.get("texto") ?? "").replace(/\r\n/g, "\n").trim().slice(0, 4000);
  const imagem = texto(fd, "imagem");
  const video = texto(fd, "video");
  const linkUrl = texto(fd, "link_url");
  const linkRotulo = texto(fd, "link_rotulo").slice(0, 60) || null;
  const ativo = fd.has("ativo");
  const posicao = Number.parseInt(texto(fd, "position"), 10);

  if (id && !UUID.test(id)) return { erro: "Item inválido." };
  if (!(SECOES as readonly string[]).includes(secao)) return { erro: "Escolha a seção." };
  if (imagem && !UUID.test(imagem)) return { erro: "Imagem inválida. Recarregue a página." };
  if (video && !UUID.test(video)) return { erro: "Vídeo inválido. Recarregue a página." };
  if (linkUrl && !/^https:\/\/[^\s]+$/i.test(linkUrl)) return { erro: "O link precisa começar com https://." };
  if (linkUrl.length > 500) return { erro: "O link está grande demais." };
  if ((secao === "squad" || secao === "cancao") && !titulo) return { erro: "Informe o nome (ou o título)." };
  if (secao === "cancao" && !corpo) return { erro: "Escreva a letra da canção." };
  if ((secao === "capa" || secao === "squad") && !imagem) return { erro: "Envie a imagem." };
  if (secao === "arquivo" && !imagem && !video && !linkUrl) return { erro: "Envie uma foto ou informe o link do vídeo." };

  if (imagem) {
    const [ok] = await query<{ id: string }>("select id from rp_arquivos where id = $1 and tipo = any($2::text[])", [imagem, [...IMAGENS]]);
    if (!ok) return { erro: "A imagem não existe mais. Envie de novo." };
  }

  if (video) {
    const [ok] = await query<{ id: string }>("select id from rp_arquivos where id = $1 and tipo = 'mp4'", [video]);
    if (!ok) return { erro: "O vídeo não existe mais." };
  }

  const valores = [secao, rotulo, titulo, corpo, imagem || null, linkUrl || null, linkUrl ? linkRotulo : null, ativo, Number.isFinite(posicao) ? posicao : 0, video || null];
  let salvo = id;
  if (id) {
    const [antigo] = await query<{ imagem: string | null; video: string | null }>("select imagem, video from cultura_itens where id = $1", [id]);
    if (!antigo) return { erro: "Esse item não existe mais. Recarregue a página." };
    await query(
      `update cultura_itens set secao = $1, rotulo = $2, titulo = $3, texto = $4, imagem = $5, link_url = $6, link_rotulo = $7,
         ativo = $8, position = $9, video = $10, updated_at = now() where id = $11`,
      [...valores, id],
    );
    // a imagem trocada ou retirada sai do banco (era só deste item)
    if (antigo.imagem && antigo.imagem !== (imagem || null)) await query("delete from rp_arquivos where id = $1", [antigo.imagem]);
    if (antigo.video && antigo.video !== (video || null)) await query("delete from rp_arquivos where id = $1", [antigo.video]);
  } else {
    const [novo] = await query<{ id: string }>(
      `insert into cultura_itens (secao, rotulo, titulo, texto, imagem, link_url, link_rotulo, ativo, position, video)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) returning id`,
      valores,
    );
    salvo = novo.id;
  }

  atualizar();
  return { id: salvo };
}

export async function excluirItem(fd: FormData) {
  await requireAdmin();
  const id = texto(fd, "id");
  if (UUID.test(id)) {
    const [item] = await query<{ imagem: string | null; video: string | null }>("delete from cultura_itens where id = $1 returning imagem, video", [id]);
    const arquivos = [item?.imagem, item?.video].filter(Boolean);
    if (arquivos.length) await query("delete from rp_arquivos where id = any($1::uuid[])", [arquivos]);
    atualizar();
  }
  redirect(`/admin/cultura-squads?ok=${encodeURIComponent("Item excluído.")}`);
}
