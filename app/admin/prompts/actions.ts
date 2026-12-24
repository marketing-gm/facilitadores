"use server";

import { revalidateTag, refresh } from "next/cache";
import { SETORES } from "@/config/setores";
import { hasSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { limparMarkdown, tituloDe } from "@/lib/markdown";
import { TAGS } from "@/lib/tags";

// Ações do painel da Galeria de Prompts (/admin/prompts). Todas conferem a sessão do painel.
// Nenhuma redireciona: devolvem a mensagem, para a tela não recarregar e não apagar o que está digitado.
export type Resposta = { ok?: string; erro?: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_TEXTO = 300 * 1024;
const SEM_SESSAO: Resposta = { erro: "Sua sessão expirou. Entre no painel em outra aba e salve de novo: o que você digitou continua aqui." };

const texto = (fd: FormData, nome: string) => String(fd.get(nome) ?? "").trim();
const ids = (fd: FormData, nome: string) => fd.getAll(nome).filter((v): v is string => typeof v === "string" && UUID.test(v));
const setorValido = (s: string) => (SETORES as readonly string[]).includes(s);

function atualizar(ok: string): Resposta {
  revalidateTag(TAGS.prompts, { expire: 0 });
  refresh();
  return { ok };
}

async function proximaPosicao(tabela: "etiquetas" | "prompts") {
  const r = await query<{ n: number }>(`select coalesce(max(position), 0) + 1 as n from ${tabela}`);
  return r[0].n;
}

/** Confere o texto de um prompt; devolve o texto pronto ou a mensagem de erro. */
function validarTexto(bruto: string, origem: string): { conteudo: string } | { erro: string } {
  const conteudo = limparMarkdown(bruto);
  if (!conteudo || conteudo.includes("\u0000")) return { erro: `${origem} está vazio ou não é texto.` };
  if (Buffer.byteLength(conteudo) > MAX_TEXTO) return { erro: `${origem} é grande demais (máximo de 300 KB).` };
  return { conteudo };
}

// ── Etiquetas ───────────────────────────────────────────────────────────────

export async function criarEtiqueta(nomeBruto: string): Promise<Resposta> {
  if (!(await hasSession("admin"))) return SEM_SESSAO;
  const nome = String(nomeBruto).trim();
  if (!nome || nome.length > 40) return { erro: "Escreva o nome da etiqueta (até 40 caracteres)." };
  const existe = await query("select 1 from etiquetas where lower(nome) = lower($1)", [nome]);
  if (existe.length) return { erro: `A etiqueta "${nome}" já existe.` };
  await query("insert into etiquetas (nome, position) values ($1, $2)", [nome, await proximaPosicao("etiquetas")]);
  return atualizar(`Etiqueta "${nome}" criada.`);
}

export async function salvarEtiqueta(id: string, nomeBruto: string): Promise<Resposta> {
  if (!(await hasSession("admin"))) return SEM_SESSAO;
  const nome = String(nomeBruto).trim();
  if (!UUID.test(id)) return { erro: "Etiqueta inválida." };
  if (!nome || nome.length > 40) return { erro: "Escreva o nome da etiqueta (até 40 caracteres)." };
  const outra = await query("select 1 from etiquetas where lower(nome) = lower($1) and id <> $2", [nome, id]);
  if (outra.length) return { erro: `Já existe outra etiqueta chamada "${nome}".` };
  await query("update etiquetas set nome = $1 where id = $2", [nome, id]);
  return atualizar("Etiqueta renomeada.");
}

export async function excluirEtiqueta(id: string): Promise<Resposta> {
  if (!(await hasSession("admin"))) return SEM_SESSAO;
  if (!UUID.test(id)) return { erro: "Etiqueta inválida." };
  await query("delete from etiquetas where id = $1", [id]);
  return atualizar("Etiqueta excluída. Os prompts continuam, só sem ela.");
}

// ── Prompts ─────────────────────────────────────────────────────────────────

/** Texto de um prompt, buscado só quando alguém abre a edição. */
export async function lerPrompt(id: string): Promise<{ conteudo: string } | { erro: string }> {
  if (!(await hasSession("admin"))) return { erro: "Sua sessão expirou. Entre no painel de novo." };
  if (!UUID.test(id)) return { erro: "Prompt inválido." };
  const [p] = await query<{ conteudo: string }>("select conteudo from prompts where id = $1", [id]);
  return p ?? { erro: "Este prompt não existe mais." };
}

/** Cadastra um prompt por texto colado ou um por arquivo .md enviado. */
export async function adicionarPrompts(fd: FormData): Promise<Resposta> {
  if (!(await hasSession("admin"))) return SEM_SESSAO;
  const setor = texto(fd, "setor");
  if (!setorValido(setor)) return { erro: "Escolha o setor do prompt." };
  const nome = texto(fd, "nome").slice(0, 120);
  const arquivos = fd.getAll("arquivos").filter((v): v is File => v instanceof File && v.size > 0);
  const novos: { titulo: string; conteudo: string }[] = [];

  if (arquivos.length) {
    if (nome && arquivos.length > 1) return { erro: "O campo Nome só vale para um arquivo. Para vários, deixe-o vazio e renomeie cada prompt depois." };
    for (const f of arquivos) {
      if (!/\.(md|markdown|txt)$/i.test(f.name)) return { erro: `"${f.name}" não é um arquivo .md ou .txt.` };
      const r = validarTexto(await f.text(), `"${f.name}"`);
      if ("erro" in r) return r;
      const h1 = r.conteudo.match(/^#[ \t]+(.+)$/m)?.[1]?.trim();
      const doArquivo = f.name.replace(/\.(md|markdown|txt)$/i, "").replace(/[-_]+/g, " ").trim();
      novos.push({ titulo: nome || (h1 || doArquivo || "Prompt").slice(0, 120), conteudo: r.conteudo });
    }
  } else {
    const r = validarTexto(String(fd.get("conteudo") ?? ""), "O texto");
    if ("erro" in r) return r;
    novos.push({ titulo: nome || tituloDe(r.conteudo) || "Prompt", conteudo: r.conteudo });
  }

  const etiquetas = ids(fd, "etiquetas");
  let pos = await proximaPosicao("prompts");
  for (const n of novos) {
    // prompt e etiquetas numa ida só ao banco: ou grava tudo, ou nada
    await query(
      `with novo as (insert into prompts (titulo, conteudo, position, setor) values ($1, $2, $3, $4) returning id)
       insert into prompt_etiquetas (prompt_id, etiqueta_id)
       select novo.id, e.id from novo, etiquetas e where e.id = any($5::uuid[])`,
      [n.titulo, n.conteudo, pos++, setor, etiquetas],
    );
  }
  return atualizar(novos.length === 1 ? `Prompt "${novos[0].titulo}" adicionado.` : `${novos.length} prompts adicionados.`);
}

export async function salvarPrompt(fd: FormData): Promise<Resposta> {
  if (!(await hasSession("admin"))) return SEM_SESSAO;
  const id = texto(fd, "id");
  if (!UUID.test(id)) return { erro: "Prompt inválido." };
  const titulo = texto(fd, "titulo").slice(0, 120);
  if (!titulo) return { erro: "Preencha o nome do prompt." };
  const setor = texto(fd, "setor");
  if (!setorValido(setor)) return { erro: "Escolha o setor do prompt." };
  const r = validarTexto(String(fd.get("conteudo") ?? ""), "O prompt");
  if ("erro" in r) return r;

  const posicao = texto(fd, "position");
  const pos = posicao !== "" && Number.isFinite(Number(posicao)) ? Math.trunc(Number(posicao)) : await proximaPosicao("prompts");
  const salvo = await query(
    "update prompts set titulo = $1, conteudo = $2, ativo = $3, position = $4, setor = $5, updated_at = now() where id = $6 returning id",
    [titulo, r.conteudo, fd.has("ativo"), pos, setor, id],
  );
  if (!salvo.length) return { erro: "Este prompt não existe mais." };

  const etiquetas = ids(fd, "etiquetas");
  await Promise.all([
    query("delete from prompt_etiquetas where prompt_id = $1 and not (etiqueta_id = any($2::uuid[]))", [id, etiquetas]),
    query(
      "insert into prompt_etiquetas (prompt_id, etiqueta_id) select $1, e.id from etiquetas e where e.id = any($2::uuid[]) on conflict do nothing",
      [id, etiquetas],
    ),
  ]);
  return atualizar(`Prompt "${titulo}" salvo.`);
}

export async function excluirPrompt(id: string): Promise<Resposta> {
  if (!(await hasSession("admin"))) return SEM_SESSAO;
  if (!UUID.test(id)) return { erro: "Prompt inválido." };
  await query("delete from prompts where id = $1", [id]);
  return atualizar("Prompt excluído.");
}
