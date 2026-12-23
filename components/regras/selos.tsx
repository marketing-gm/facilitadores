import { Lock } from "lucide-react";

// Etiquetas de tipo, risco e status. Cores com transparência: valem nos temas escuro e claro.
const base = "inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-semibold";

const COR_RISCO: Record<string, string> = {
  Baixo: "bg-emerald-300/15 text-emerald-300",
  Médio: "bg-yellow-300/15 text-yellow-300",
  Alto: "bg-(--metal-bronze)/20 text-(--metal-bronze)",
  Crítico: "bg-red-400/15 text-red-400",
};
const COR_TIPO: Record<string, string> = {
  Política: "bg-(--metal-ouro)/15 text-(--metal-ouro)",
  Processo: "bg-sky-400/15 text-sky-400",
  "Documento Informativo": "bg-accent-light/15 text-accent-light",
  "Ferramenta de Gestão": "bg-emerald-300/15 text-emerald-300",
};
const COR_STATUS: Record<string, string> = {
  Vigente: "bg-emerald-300/15 text-emerald-300",
  "Em revisão": "bg-yellow-300/15 text-yellow-300",
  Suspensa: "bg-(--metal-bronze)/20 text-(--metal-bronze)",
  Rascunho: "bg-surface-3 text-soft",
  Obsoleta: "bg-red-400/15 text-red-400",
};
const PADRAO = "bg-surface-3 text-soft";

export const SeloTipo = ({ v }: { v: string }) => <span className={`${base} ${COR_TIPO[v] ?? PADRAO}`}>{v}</span>;

export const SeloRisco = ({ v }: { v: string | null }) =>
  v ? <span className={`${base} ${COR_RISCO[v] ?? PADRAO}`}>Risco {v.toLowerCase()}</span> : null;

export const SeloStatus = ({ v }: { v: string }) => (
  <span className={`${base} ${COR_STATUS[v] ?? PADRAO}`}>
    <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />
    {v}
  </span>
);

/** Documento que só o painel (admin) enxerga. */
export const SeloRestrito = () => (
  <span className={`${base} bg-red-400/15 text-red-400`} title="Só o painel (admin) vê este documento">
    <Lock className="h-3 w-3" aria-hidden />
    Restrito
  </span>
);
