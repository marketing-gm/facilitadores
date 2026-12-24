// Regras e Processos: tipos, listas de opções e utilidades (usado no navegador e no servidor).

export const RISCOS = ["Baixo", "Médio", "Alto", "Crítico"] as const;
export const STATUS = ["Vigente", "Em revisão", "Rascunho", "Suspensa", "Obsoleta"] as const;
export const TIPOS = ["Política", "Processo", "Documento Informativo", "Ferramenta de Gestão"] as const;

/** Ordem das áreas como era no Notion; área nova entra no fim. */
export const AREAS_ORDEM = ["TODAS", "GESTÃO", "COMERCIAL", "MARKETING", "FINANCEIRO", "PEDAGÓGICO", "PESSOAS"];

/** Documento sem o texto: o que a lista e o cabeçalho da página precisam. */
export type RegraResumo = {
  id: string;
  numero: number | null;
  titulo: string;
  icone: string | null;
  tipos: string[];
  risco: string | null;
  status: string;
  vigencia: string | null;
  redatores: string[];
  areas: string[];
  alteracoes_recentes: string | null;
  restrito: boolean;
  texto_oculto: boolean;
  updated_at: string;
};

export type Regra = RegraResumo & { conteudo_md: string; tem_html: boolean };

export const COLUNAS_RESUMO =
  "id, numero, titulo, icone, tipos, risco, status, vigencia::text as vigencia, redatores, areas, alteracoes_recentes, restrito, texto_oculto, updated_at::text as updated_at";

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Caminho que serve os arquivos e imagens guardados no banco (só com a sessão do site). */
export const CAMINHO_ARQUIVO = "/regras-e-processos/arquivo/";

/** Documentos sem área ficam num grupo à parte. */
export const SEM_AREA = "SEM ÁREA";

/** Nome da área para texto corrido: "TODAS" vira "Todas as áreas"; as demais ficam como cadastradas. */
export const nomeArea = (a: string) => (a === "TODAS" ? "Todas as áreas" : a);

/** Trecho de endereço da área (sem acento, em minúsculas). */
export const slugArea = (a: string) => semAcento(a).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

/** Frase que descreve cada área no cartão da página inicial. Área nova usa a frase padrão. */
const DESCRICAO_AREA: Record<string, string> = {
  TODAS: "Regras e processos que valem para todos os colaboradores.",
  "GESTÃO": "Políticas e processos de gestão e governança da empresa.",
  COMERCIAL: "Políticas e processos de vendas e relacionamento com clientes.",
  MARKETING: "Políticas e processos de comunicação, marca e divulgação.",
  FINANCEIRO: "Políticas e processos de compras, pagamentos e controle financeiro.",
  "PEDAGÓGICO": "Políticas e processos de ensino, matrícula e acompanhamento de alunos.",
  PESSOAS: "Políticas e processos de gestão de pessoas, conduta e remuneração.",
};
export const descricaoArea = (a: string) => DESCRICAO_AREA[a] ?? "Políticas e processos desta área.";

export function ordenarAreas(areas: string[]): string[] {
  return Array.from(new Set(areas)).sort((a, b) => {
    const ia = AREAS_ORDEM.indexOf(a);
    const ib = AREAS_ORDEM.indexOf(b);
    if (ia !== -1 || ib !== -1) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    return a.localeCompare(b, "pt-BR");
  });
}

/** Agrupa os documentos por área (um documento aparece em cada área sua), na ordem das áreas. */
export function agruparPorArea<T extends { areas: string[] }>(docs: T[]): { area: string; docs: T[] }[] {
  const mapa = new Map<string, T[]>();
  for (const d of docs) for (const a of d.areas.length ? d.areas : [SEM_AREA]) mapa.set(a, [...(mapa.get(a) ?? []), d]);
  const ordem = ordenarAreas([...mapa.keys()].filter((k) => k !== SEM_AREA));
  if (mapa.has(SEM_AREA)) ordem.push(SEM_AREA);
  return ordem.map((area) => ({ area, docs: mapa.get(area)! }));
}

export const semAcento = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function formatarData(iso: string | null, curta = false): string {
  if (!iso) return "—";
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return "—";
  return curta
    ? `${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}/${y}`
    : new Date(y, m - 1, d).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });
}

/** Arquivos aceitos no envio: extensão → tipo servido. Imagens e PDF abrem no navegador; o resto baixa. */
export const TIPOS_ARQUIVO: Record<string, { mime: string; abre: boolean }> = {
  pdf: { mime: "application/pdf", abre: true },
  png: { mime: "image/png", abre: true },
  jpg: { mime: "image/jpeg", abre: true },
  jpeg: { mime: "image/jpeg", abre: true },
  webp: { mime: "image/webp", abre: true },
  gif: { mime: "image/gif", abre: true },
  docx: { mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", abre: false },
  xlsx: { mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", abre: false },
  pptx: { mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation", abre: false },
};
/** Vídeos só são servidos (nunca aceitos no envio do painel): entram pela importação, já comprimidos (página Cultura e Squads). */
export const TIPOS_VIDEO: Record<string, { mime: string; abre: boolean }> = {
  mp4: { mime: "video/mp4", abre: true },
};
export const MAX_ARQUIVO = 4 * 1024 * 1024;
export const MAX_HTML = 3 * 1024 * 1024;

/** Trecho de endereço de um título (âncora do índice "Nesta página"). */
export const slugTitulo = (t: string) => semAcento(t).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

export type TituloTexto = { id: string; texto: string; nivel: 2 | 3 };

/** Títulos (#, ## e ###) do texto em Markdown, fora de blocos de código, para o índice da página. */
export function extrairTitulos(md: string): TituloTexto[] {
  const achados: TituloTexto[] = [];
  const vistos = new Set<string>();
  let codigo = false;
  for (const linha of md.split("\n")) {
    if (/^\s*```/.test(linha)) codigo = !codigo;
    if (codigo) continue;
    const m = linha.match(/^(#{1,3})\s+(.+?)\s*#*\s*$/);
    if (!m) continue;
    const texto = m[2].replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*_`\\]/g, "").trim();
    const id = slugTitulo(texto);
    if (!texto || !id || vistos.has(id)) continue;
    vistos.add(id);
    achados.push({ id, texto, nivel: m[1].length === 3 ? 3 : 2 });
  }
  return achados;
}
