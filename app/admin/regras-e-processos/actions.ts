"use server";

import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import { CAMINHO_ARQUIVO, MAX_ARQUIVO, MAX_HTML, RISCOS, STATUS, TIPOS, TIPOS_ARQUIVO, UUID } from "@/lib/regras";
import { TAGS } from "@/lib/tags";

// Ações do painel de Regras e Processos. Todas conferem a sessão do painel.
export type Resultado = { erro?: string; id?: string };
export type ResultadoArquivo = { erro?: string; url?: string; nome?: string; imagem?: boolean };

const texto = (fd: FormData, nome: string) => String(fd.get(nome) ?? "").trim();
const lista = (valor: string) => [...new Set(valor.split(/[,\n;]/).map((s) => s.trim()).filter(Boolean))];
const atualizar = () => revalidateTag(TAGS.regras, { expire: 0 });

export async function salvarDocumento(fd: FormData): Promise<Resultado> {
  await requireAdmin();
  const id = texto(fd, "id");
  const titulo = texto(fd, "titulo").slice(0, 200);
  const icone = texto(fd, "icone").slice(0, 8) || null;
  const risco = texto(fd, "risco");
  const status = texto(fd, "status");
  const vigencia = texto(fd, "vigencia");
  const tipos = fd.getAll("tipos").map(String).filter((t) => (TIPOS as readonly string[]).includes(t));
  const redatores = lista(texto(fd, "redatores")).map((s) => s.slice(0, 80)).slice(0, 10);
  const areas = [...new Set([...fd.getAll("areas").map(String), ...lista(texto(fd, "areaNova"))].map((a) => a.trim().toUpperCase().slice(0, 40)).filter(Boolean))].slice(0, 12);
  const alteracoes = texto(fd, "alteracoes_recentes").slice(0, 1000) || null;
  const conteudoMd = String(fd.get("conteudo_md") ?? "").replace(/\r\n/g, "\n");
  const html = String(fd.get("conteudo_html") ?? "");
  const removerHtml = fd.has("removerHtml");
  const restrito = fd.has("restrito");
  const textoOculto = fd.has("texto_oculto");

  if (id && !UUID.test(id)) return { erro: "Documento inválido." };
  if (!titulo) return { erro: "Preencha o título do documento." };
  if (risco && !(RISCOS as readonly string[]).includes(risco)) return { erro: "Risco inválido." };
  if (!(STATUS as readonly string[]).includes(status)) return { erro: "Status inválido." };
  if (vigencia && !/^\d{4}-\d{2}-\d{2}$/.test(vigencia)) return { erro: "Data de vigência inválida." };
  if (conteudoMd.length > 600_000) return { erro: "O texto está grande demais." };
  if (html && Buffer.byteLength(html) > MAX_HTML) return { erro: "A página HTML passa de 3 MB." };
  if (html && !/<\s*(html|body|div|p|h1|section|main|table)\b/i.test(html)) return { erro: "O arquivo não parece uma página HTML." };

  const valores = [titulo, icone, tipos, risco || null, status, vigencia || null, redatores, areas, alteracoes, conteudoMd, restrito, textoOculto];
  let salvo = id;
  if (id) {
    const [existe] = await query("select 1 from rp_documentos where id = $1", [id]);
    if (!existe) return { erro: "Esse documento não existe mais. Recarregue a página." };
    await query(
      `update rp_documentos set titulo = $1, icone = $2, tipos = $3, risco = $4, status = $5, vigencia = $6, redatores = $7, areas = $8,
         alteracoes_recentes = $9, conteudo_md = $10, restrito = $11, texto_oculto = $12, updated_at = now() where id = $13`,
      [...valores, id],
    );
  } else {
    const [novo] = await query<{ id: string }>(
      `insert into rp_documentos (titulo, icone, tipos, risco, status, vigencia, redatores, areas, alteracoes_recentes, conteudo_md, restrito, texto_oculto, numero)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, (select coalesce(max(numero), 0) + 1 from rp_documentos)) returning id`,
      valores,
    );
    salvo = novo.id;
  }
  if (html) await query("update rp_documentos set conteudo_html = $1 where id = $2", [html, salvo]);
  else if (removerHtml) await query("update rp_documentos set conteudo_html = null where id = $1", [salvo]);

  atualizar();
  return { id: salvo };
}

/** Envia uma imagem ou arquivo e devolve o endereço para colocar no texto. */
export async function enviarArquivo(fd: FormData): Promise<ResultadoArquivo> {
  await requireAdmin();
  const arquivo = fd.get("arquivo");
  if (!(arquivo instanceof File) || arquivo.size === 0) return { erro: "Escolha um arquivo." };
  if (arquivo.size > MAX_ARQUIVO) return { erro: "O arquivo passa de 4 MB." };
  const nome = arquivo.name.replace(/[/\\\u0000-\u001f]/g, "").slice(-150) || "arquivo";
  const ext = nome.split(".").pop()?.toLowerCase() ?? "";
  const tipo = TIPOS_ARQUIVO[ext];
  if (!tipo) return { erro: "Tipo não aceito. Use PDF, imagem (PNG, JPG, WebP, GIF), Word, Excel ou PowerPoint." };

  const dados = Buffer.from(await arquivo.arrayBuffer());
  // confere se o conteúdo bate com a extensão (evita HTML ou script disfarçado de imagem)
  const inicio = dados.subarray(0, 8).toString("latin1");
  const confere =
    ext === "pdf" ? inicio.startsWith("%PDF") :
    ext === "png" ? dados.subarray(1, 4).toString("latin1") === "PNG" :
    ext === "jpg" || ext === "jpeg" ? dados[0] === 0xff && dados[1] === 0xd8 :
    ext === "gif" ? inicio.startsWith("GIF8") :
    ext === "webp" ? inicio.startsWith("RIFF") && dados.subarray(8, 12).toString("latin1") === "WEBP" :
    dados[0] === 0x50 && dados[1] === 0x4b; // docx, xlsx, pptx são arquivos zip
  if (!confere) return { erro: `O conteúdo não parece ser um arquivo .${ext} de verdade.` };

  const [novo] = await query<{ id: string }>("insert into rp_arquivos (nome, tipo, tamanho, dados) values ($1, $2, $3, $4) returning id", [nome, ext, dados.length, dados]);
  return { url: `${CAMINHO_ARQUIVO}${novo.id}`, nome, imagem: tipo.mime.startsWith("image/") };
}

export async function excluirDocumento(fd: FormData) {
  await requireAdmin();
  const id = texto(fd, "id");
  if (UUID.test(id)) {
    await query("delete from rp_documentos where id = $1", [id]);
    atualizar();
  }
  redirect(`/admin/regras-e-processos?ok=${encodeURIComponent("Documento excluído.")}`);
}
