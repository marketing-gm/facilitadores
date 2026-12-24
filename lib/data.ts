import "server-only";

import { unstable_cache } from "next/cache";
import type { Bu, Channel, Kind, ServiceLink } from "@/config/atendimento";
import type { Livro } from "@/config/biblioteca";
import type { ItemCultura } from "@/config/cultura-squads";
import type { EntradaMural } from "@/config/mural-atendimento";
import { EMPRESA_VAZIA, type Empresa, type Telefone, CHAVE_LUIZ_GONZAGA, type Endereco } from "@/config/empresa";
import type { BuRedes, SocialKey } from "@/config/redes";
import type { Trilha } from "@/config/trilhas";
import { predioAtual, PREDIOS, type Predio, type WifiInterna, type WifiVisitantes } from "@/config/wifi";
import { CHAVE_MENSAGENS, PROGRAMAS, type Programa } from "@/config/indicacoes";
import { hasSession } from "@/lib/auth";
import { getSetting, query } from "@/lib/db";
import { COLUNAS_RESUMO, UUID, type Regra, type RegraResumo } from "@/lib/regras";
import { TAGS } from "@/lib/tags";

// Leitura dos dados editáveis pelo painel /admin. Cada grupo tem uma tag de cache: ao salvar no painel,
// a tag é invalidada (app/admin/actions.ts) e a página já mostra o dado novo. Sem edição, renova a cada 1 hora.


const cached = <T,>(fn: () => Promise<T>, key: string, tag: string) =>
  unstable_cache(fn, ["dados", key, "v1"], { revalidate: 3600, tags: [tag] });

export const getAtendimento = cached(async (): Promise<ServiceLink[]> => {
  const rows = await query<{ id: string; bu: Bu; kind: Kind; channel: Channel; url: string; photo: string }>(
    "select id, bu, kind, channel, url, photo from atendimento_links where ativo order by position, bu, kind",
  );
  return rows.map((r) => ({ ...r, title: `${r.kind} ${r.channel}` }));
}, "atendimento", TAGS.atendimento);

/** Entradas ativas do Mural de Atendimento (5 estrelas primeiro; dentro de cada grupo, a ordem do painel). */
export const getMural = cached(async (): Promise<EntradaMural[]> => {
  const rows = await query<Omit<EntradaMural, "imagens"> & { imagens: string[] | null }>(
    `select id, categoria, bu, vendedor, titulo, resumo, destaques, cliente, imagens, link_url, link_rotulo, position
     from mural_atendimentos where ativo order by position, created_at desc`,
  );
  return rows.map((r) => ({ ...r, imagens: r.imagens ?? [] }));
}, "mural", TAGS.mural);

/** Itens ativos da página Cultura e Squads, na ordem do painel. */
export const getCultura = cached(async (): Promise<ItemCultura[]> => {
  return query<ItemCultura>(
    `select id, secao, rotulo, titulo, texto, imagem, video, link_url, link_rotulo, position
     from cultura_itens where ativo order by position, created_at`,
  );
}, "cultura-v2", TAGS.cultura);

const empresaEmCache = cached(async (): Promise<{ empresa: Empresa; luizGonzaga: Endereco | null; telefones: Telefone[] }> => {
  const empresa = { ...EMPRESA_VAZIA, ...((await getSetting<Empresa>("empresa")) ?? {}) };
  const telefones = await query<Telefone>("select id, nome, exibicao, digitos, whatsapp from telefones order by position, nome");
  const luizGonzaga = await getSetting<Endereco>(CHAVE_LUIZ_GONZAGA);
  return { empresa, luizGonzaga, telefones };
}, "empresa-v3", TAGS.empresa);

export async function getEmpresa() {
  const dados = await empresaEmCache();
  // endereço ainda não cadastrado: confere direto no banco, para aparecer assim que for incluído por SQL
  return dados.luizGonzaga ? dados : { ...dados, luizGonzaga: await getSetting<Endereco>(CHAVE_LUIZ_GONZAGA) };
}

/** Mensagem pronta de cada programa de indicação: a salva no painel ou, sem ela, a de config/indicacoes.ts. */
export const getMensagensIndicacao = cached(
  async (): Promise<Record<Programa["slug"], string>> => {
    const salvas = (await getSetting<Partial<Record<Programa["slug"], string>>>(CHAVE_MENSAGENS)) ?? {};
    return Object.fromEntries(PROGRAMAS.map((p) => [p.slug, (salvas[p.slug] || p.mensagem).replace(/\r\n/g, "\n")])) as Record<Programa["slug"], string>;
  },
  "indicacoes-v3",
  TAGS.indicacoes,
);

/** Rede de clientes de cada prédio. */
export const getWifiVisitantes = cached(
  async (): Promise<Record<Predio["slug"], WifiVisitantes>> => {
    const pares = await Promise.all(
      PREDIOS.map(async (p) => [p.slug, (await getSetting<WifiVisitantes>(p.setting)) ?? { nome: "", senha: "" }] as const),
    );
    return Object.fromEntries(pares) as Record<Predio["slug"], WifiVisitantes>;
  },
  "wifi-predios-v3",
  TAGS.wifi,
);

/** SEM cache: as senhas da equipe só são lidas depois de conferir a sessão do administrador (lib/auth.ts). */
export async function getWifiInternas(): Promise<WifiInterna[]> {
  // "select *": funciona antes e depois da migração 0005; rede sem prédio é do PREDIO_PADRAO.
  const rows = await query<WifiInterna>("select * from wifi_redes order by position, nome");
  return rows.map((r) => ({ ...r, predio: predioAtual(r.predio) }));
}

export const getRedes = cached(async (): Promise<BuRedes[]> => {
  const bus = await query<{ id: string; slug: string; nome: string; descricao: string; site_label: string | null; site_url: string | null }>(
    "select id, slug, nome, descricao, site_label, site_url from redes_bus order by position, nome",
  );
  const redes = await query<{ bu_id: string; key: SocialKey; label: string; perfil: string; url: string }>(
    "select bu_id, key, label, perfil, url from redes order by position, label",
  );
  return bus.map((bu) => ({
    id: bu.slug,
    nome: bu.nome,
    descricao: bu.descricao,
    site: bu.site_url ? { label: bu.site_label || bu.site_url, url: bu.site_url } : undefined,
    redes: redes.filter((r) => r.bu_id === bu.id).map(({ key, label, perfil, url }) => ({ key, label, perfil, url })),
  }));
}, "redes", TAGS.redes);

export const getLivros = cached(async (): Promise<{ livros: Livro[]; categorias: string[] }> => {
  const livros = await query<Livro>(
    "select slug, titulo, autor, categorias, objetivos, publico, notion, compra, preenchido, capa from livros order by position, titulo",
  );
  const categorias = [...new Set(livros.flatMap((l) => l.categorias))].sort((a, b) => a.localeCompare(b, "pt-BR"));
  return { livros, categorias };
}, "livros", TAGS.biblioteca);

export type TrilhaTipo = "g4" | "interna";

export function getTrilhas(tipo: TrilhaTipo) {
  return cached(async (): Promise<{ trilhas: Trilha[]; areas: string[] }> => {
    const trilhas = await query<{ id: string; slug: string; nome: string; area: string }>(
      "select id, slug, nome, area from trilhas where tipo = $1 order by position, nome",
      [tipo],
    );
    const cursos = await query<{ trilha_id: string; titulo: string; emoji: string | null; url: string; descricao: string | null; formatos: string[] }>(
      "select c.trilha_id, c.titulo, c.emoji, c.url, c.descricao, c.formatos from trilha_cursos c join trilhas t on t.id = c.trilha_id where t.tipo = $1 order by c.position, c.titulo",
      [tipo],
    );
    const lista: Trilha[] = trilhas.map((t) => ({
      slug: t.slug,
      nome: t.nome,
      area: t.area,
      cursos: cursos
        .filter((c) => c.trilha_id === t.id)
        .map((c) => ({
          titulo: c.titulo,
          url: c.url,
          ...(c.emoji ? { emoji: c.emoji } : {}),
          ...(c.descricao ? { descricao: c.descricao } : {}),
          ...(c.formatos.length ? { formatos: c.formatos } : {}),
        })),
    }));
    // as áreas aparecem na ordem em que surgem nas trilhas
    return { trilhas: lista, areas: [...new Set(lista.map((t) => t.area))] };
  }, `trilhas-${tipo}`, TAGS.trilhas)();
}


export type PromptItem = { id: string; titulo: string; conteudo: string; setor: string; etiquetas: string[] };
export type PromptsData = { etiquetas: { id: string; nome: string }[]; prompts: PromptItem[] };

/** Galeria de Prompts: só prompts ativos; as etiquetas de cada prompt vêm na ordem das etiquetas. */
export const getPrompts = cached(async (): Promise<PromptsData> => {
  const etiquetas = await query<{ id: string; nome: string }>("select id, nome from etiquetas order by position, nome");
  // setor lido por to_jsonb: funciona antes e depois da migração 0007 (antes, tudo é do Comercial)
  const prompts = await query<PromptItem>(
    `select p.id, p.titulo, p.conteudo,
            coalesce((select to_jsonb(x) ->> 'setor' from prompts x where x.id = p.id), 'Comercial') as setor,
            coalesce(array_agg(e.nome order by e.position, e.nome) filter (where e.id is not null), '{}') as etiquetas
       from prompts p
       left join prompt_etiquetas pe on pe.prompt_id = p.id
       left join etiquetas e on e.id = pe.etiqueta_id
      where p.ativo
      group by p.id
      order by p.position, p.created_at desc`,
  );
  return { etiquetas, prompts };
}, "prompts-setor", TAGS.prompts);

export type Apresentacao = {
  id: string;
  nome: string;
  descricao: string;
  url: string | null;
  arquivo_nome: string | null;
  arquivo_tamanho: number | null;
};

/** Apresentações de produtos: só as ativas que têm link ou arquivo. O conteúdo do arquivo não vem aqui. */
export const getApresentacoes = cached(
  async (): Promise<Apresentacao[]> =>
    query<Apresentacao>(
      `select id, nome, descricao, url, arquivo_nome, arquivo_tamanho
         from apresentacoes
        where ativo and (url is not null or arquivo_envio is not null)
        order by position, nome`,
    ),
  "apresentacoes",
  TAGS.apresentacoes,
);

export type LinkSocial = { id: string; marca: string; categoria: string; url: string };

const linksSocial = cached(
  async () => query<LinkSocial>("select id, marca, categoria, url from links_social where ativo order by position, marca, categoria"),
  "links-social",
  TAGS.social,
);

/** Links de social media. Antes da migração 0006 a tabela não existe: a página abre vazia (o erro não vai para o cache). */
export async function getLinksSocial(): Promise<LinkSocial[]> {
  try {
    return await linksSocial();
  } catch (err) {
    if (err instanceof Error && /links_social.* does not exist/.test(err.message)) return [];
    throw err;
  }
}

/** Lista de Regras e Processos com os documentos restritos (cache comum). Use getRegrasLista, que respeita a sessão. */
const regrasListaTodas = cached(
  async (): Promise<RegraResumo[]> =>
    query<RegraResumo>(`select ${COLUNAS_RESUMO} from rp_documentos where status <> 'Rascunho' order by numero nulls last, titulo`),
  "regras-lista-v3",
  TAGS.regras,
);

/** Documento restrito só vale para a sessão do painel; para os demais é como se não existisse. */
const podeVer = <T extends { restrito: boolean }>(admin: boolean, d: T) => admin || !d.restrito;

/** Lista de Regras e Processos para quem lê: sem rascunhos, sem o texto (que é longo) e, fora do painel, sem os restritos. */
export async function getRegrasLista(): Promise<RegraResumo[]> {
  const [lista, admin] = await Promise.all([regrasListaTodas(), hasSession("admin")]);
  return lista.filter((d) => podeVer(admin, d));
}

/** Um documento inteiro (menos a página HTML, que é servida à parte). Rascunho só aparece no painel. */
const regraEmCache = unstable_cache(
  async (id: string): Promise<Regra | null> => {
    if (!UUID.test(id)) return null;
    const [r] = await query<Regra>(
      `select ${COLUNAS_RESUMO}, conteudo_md, (conteudo_html is not null and conteudo_html <> '') as tem_html from rp_documentos where id = $1 and status <> 'Rascunho'`,
      [id],
    );
    return r ?? null;
  },
  ["dados", "regra", "v3"],
  { revalidate: 3600, tags: [TAGS.regras] },
);

/** Um documento inteiro; restrito só para a sessão do painel (para os outros, null: a página dá 404). */
export async function getRegra(id: string): Promise<Regra | null> {
  const [r, admin] = await Promise.all([regraEmCache(id), hasSession("admin")]);
  return r && podeVer(admin, r) ? r : null;
}

/** Busca no texto dos documentos (sem acento e sem diferenciar maiúsculas): devolve os ids que contêm o termo. */
export async function buscarRegras(termo: string): Promise<string[]> {
  const admin = await hasSession("admin");
  const t = termo.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().slice(0, 80);
  if (!t) return [];
  const rows = await query<{ id: string }>(
    `select id from rp_documentos where status <> 'Rascunho' and ($2 or not restrito) and
       translate(lower(titulo || ' ' || conteudo_md || ' ' || array_to_string(redatores, ' ')), 'áàâãäéèêëíìîïóòôõöúùûüç', 'aaaaaeeeeiiiiooooouuuuc') like '%' || $1 || '%'`,
    [t.replace(/[\\%_]/g, (c) => "\\" + c), admin],
  );
  return rows.map((r) => r.id);
}
