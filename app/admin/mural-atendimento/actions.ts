"use server";

import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { enviarArquivo } from "@/app/admin/regras-e-processos/actions";
import { requireAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import { BUS_MURAL, CATEGORIAS, MAX_DESTAQUES, MAX_IMAGENS } from "@/config/mural-atendimento";
import { UUID } from "@/lib/regras";
import { TAGS } from "@/lib/tags";

// Ações do painel do Mural de Atendimento. Todas conferem a sessão do painel.
export type Resultado = { erro?: string; id?: string };
export type ResultadoPrint = { erro?: string; id?: string; nome?: string };

const IMAGENS = new Set(["png", "jpg", "jpeg", "webp", "gif"]);
const texto = (fd: FormData, nome: string) => String(fd.get(nome) ?? "").trim();
const atualizar = () => revalidateTag(TAGS.mural, { expire: 0 });

/** Envia um print (só imagem) e devolve o id para guardar na entrada. Reaproveita o envio das Regras e Processos. */
export async function enviarPrint(fd: FormData): Promise<ResultadoPrint> {
  await requireAdmin();
  const arquivo = fd.get("arquivo");
  if (!(arquivo instanceof File)) return { erro: "Escolha uma imagem." };
  const ext = arquivo.name.split(".").pop()?.toLowerCase() ?? "";
  if (!IMAGENS.has(ext)) return { erro: "Use uma imagem (PNG, JPG, WebP ou GIF)." };
  const r = await enviarArquivo(fd);
  const id = r.url?.split("/").pop() ?? "";
  if (r.erro || !UUID.test(id)) return { erro: r.erro ?? "Não foi possível enviar a imagem." };
  return { id, nome: r.nome };
}

export async function salvarEntrada(fd: FormData): Promise<Resultado> {
  await requireAdmin();
  const id = texto(fd, "id");
  const categoria = texto(fd, "categoria");
  const bu = texto(fd, "bu");
  const vendedor = texto(fd, "vendedor").slice(0, 80);
  const titulo = texto(fd, "titulo").slice(0, 160);
  const resumo = String(fd.get("resumo") ?? "").replace(/\r\n/g, "\n").trim().slice(0, 3000);
  const destaques = [...new Set(String(fd.get("destaques") ?? "").split("\n").map((s) => s.trim().slice(0, 240)).filter(Boolean))].slice(0, MAX_DESTAQUES);
  const cliente = texto(fd, "cliente").slice(0, 60) || null;
  const imagens = [...new Set(fd.getAll("imagens").map(String))];
  const linkUrl = texto(fd, "link_url");
  const linkRotulo = texto(fd, "link_rotulo").slice(0, 60) || null;
  const ativo = fd.has("ativo");
  const posicao = Number.parseInt(texto(fd, "position"), 10);

  if (id && !UUID.test(id)) return { erro: "Entrada inválida." };
  if (!(CATEGORIAS as readonly string[]).includes(categoria)) return { erro: "Escolha a categoria." };
  if (bu && !(BUS_MURAL as readonly string[]).includes(bu)) return { erro: "BU inválida." };
  if (!vendedor) return { erro: "Informe o nome do vendedor." };
  if (!titulo) return { erro: "Dê um título ao atendimento." };
  if (imagens.length > MAX_IMAGENS) return { erro: `Use no máximo ${MAX_IMAGENS} prints por atendimento.` };
  if (imagens.some((i) => !UUID.test(i))) return { erro: "Print inválido. Recarregue a página." };
  // o cliente nunca pode ser identificado por número completo (LGPD): só o final
  if (cliente && /(\d[\s.()-]*){8,}/.test(cliente)) return { erro: "Não coloque telefone ou CPF completo no cliente. Use só o final, por exemplo: final 8458." };
  if (linkUrl && !/^https:\/\/[^\s]+$/i.test(linkUrl)) return { erro: "O link precisa começar com https://." };
  if (linkUrl && linkUrl.length > 500) return { erro: "O link está grande demais." };

  if (imagens.length) {
    const validas = await query<{ id: string }>(
      "select id from rp_arquivos where id = any($1::uuid[]) and tipo = any($2::text[])",
      [imagens, [...IMAGENS]],
    );
    if (validas.length !== imagens.length) return { erro: "Um dos prints não existe mais. Envie de novo." };
  }

  const valores = [categoria, bu || null, vendedor, titulo, resumo, destaques, cliente, imagens, linkUrl || null, linkUrl ? linkRotulo : null, ativo, Number.isFinite(posicao) ? posicao : 0];
  let salvo = id;
  if (id) {
    const [antigo] = await query<{ imagens: string[] }>("select imagens from mural_atendimentos where id = $1", [id]);
    if (!antigo) return { erro: "Essa entrada não existe mais. Recarregue a página." };
    await query(
      `update mural_atendimentos set categoria = $1, bu = $2, vendedor = $3, titulo = $4, resumo = $5, destaques = $6, cliente = $7,
         imagens = $8, link_url = $9, link_rotulo = $10, ativo = $11, position = $12, updated_at = now() where id = $13`,
      [...valores, id],
    );
    // prints tirados da entrada saem do banco (só os que eram dela)
    const removidos = antigo.imagens.filter((i) => !imagens.includes(i));
    if (removidos.length) await query("delete from rp_arquivos where id = any($1::uuid[])", [removidos]);
  } else {
    const [novo] = await query<{ id: string }>(
      `insert into mural_atendimentos (categoria, bu, vendedor, titulo, resumo, destaques, cliente, imagens, link_url, link_rotulo, ativo, position)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) returning id`,
      valores,
    );
    salvo = novo.id;
  }

  atualizar();
  return { id: salvo };
}

export async function excluirEntrada(fd: FormData) {
  await requireAdmin();
  const id = texto(fd, "id");
  if (UUID.test(id)) {
    const [entrada] = await query<{ imagens: string[] }>("delete from mural_atendimentos where id = $1 returning imagens", [id]);
    if (entrada?.imagens.length) await query("delete from rp_arquivos where id = any($1::uuid[])", [entrada.imagens]);
    atualizar();
  }
  redirect(`/admin/mural-atendimento?ok=${encodeURIComponent("Atendimento excluído.")}`);
}
