import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SeloRestrito, SeloRisco, SeloStatus, SeloTipo } from "@/components/regras/selos";
import { formatarData, nomeArea, ordenarAreas, type RegraResumo } from "@/lib/regras";

/** Linha de um documento nas listas: ícone, título, etiquetas e vigência. */
export function CartaoRegra({ doc, mostrarArea = false }: { doc: RegraResumo; mostrarArea?: boolean }) {
  const areas = ordenarAreas(doc.areas).map(nomeArea).join(" · ");
  return (
    <Link
      href={`/regras-e-processos/${doc.id}`}
      className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-lg border border-line bg-surface px-3.5 py-3 transition-colors hover:border-line-active hover:bg-surface-2 sm:gap-4 sm:px-4"
    >
      <span className="grid h-10 w-10 place-items-center rounded-md bg-surface-3 text-xl" aria-hidden>
        {doc.icone ?? "📄"}
      </span>
      <span className="grid min-w-0 gap-1.5">
        {mostrarArea && areas && <span className="ui-label truncate text-[11px] text-muted">{areas}</span>}
        <span className="break-words text-sm font-semibold leading-snug text-ink group-hover:text-accent-light sm:text-base">{doc.titulo}</span>
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {doc.restrito && <SeloRestrito />}
          {doc.tipos.map((t) => <SeloTipo key={t} v={t} />)}
          <SeloRisco v={doc.risco} />
          {doc.status !== "Vigente" && <SeloStatus v={doc.status} />}
          {doc.vigencia && <span className="text-xs text-muted">Vigência: {formatarData(doc.vigencia, true)}</span>}
        </span>
      </span>
      <ChevronRight className="h-5 w-5 text-muted transition-colors group-hover:text-accent-light" aria-hidden />
    </Link>
  );
}
