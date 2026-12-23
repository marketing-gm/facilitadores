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
  updated_at: string;
};

export type Regra = RegraResumo & { conteudo_md: string; tem_html: boolean };

export const COLUNAS_RESUMO =
  "id, numero, titulo, icone, tipos, risco, status, vigencia::text as vigencia, redatores, areas, alteracoes_recentes, updated_at::text as updated_at";

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Caminho que serve os arquivos e imagens guardados no banco (só com a sessão do site). */
export const CAMINHO_ARQUIVO = "/regras-e-processos/arquivo/";

export function ordenarAreas(areas: string[]): string[] {
  return Array.from(new Set(areas)).sort((a, b) => {
    const ia = AREAS_ORDEM.indexOf(a);
    const ib = AREAS_ORDEM.indexOf(b);
    if (ia !== -1 || ib !== -1) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    return a.localeCompare(b, "pt-BR");
  });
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
export const MAX_ARQUIVO = 4 * 1024 * 1024;
export const MAX_HTML = 3 * 1024 * 1024;
