import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SeloRestrito, SeloRisco, SeloStatus, SeloTipo } from "@/components/regras/selos";
import { formatarData, nomeArea, ordenarAreas, type RegraResumo } from "@/lib/regras";

/** Moldura das listas de documentos: uma caixa só, com as linhas separadas por filetes. */
export function ListaCaixa({ children }: { children: React.ReactNode }) {
  return <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">{children}</div>;
}

/** Linha de um documento nas listas: ícone, título, etiquetas e vigência. */
export function CartaoRegra({ doc, mostrarArea = false }: { doc: RegraResumo; mostrarArea?: boolean }) {
  const areas = ordenarAreas(doc.areas).map(nomeArea).join(" · ");
  return (
    <Link
      href={`/regras-e-processos/${doc.id}`}
      className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-3.5 py-3 transition-colors hover:bg-surface-2 sm:gap-4 sm:px-4"
    >
      <span className="grid h-10 w-10 place-items-center rounded-lg bg-surface-3 text-xl" aria-hidden>
        {doc.icone ?? "📄"}
      </span>
      <span className="grid min-w-0 gap-1.5">
        {mostrarArea && areas && <span className="ui-label truncate text-[11px] text-muted">{areas}</span>}
        <span className="break-words text-sm font-semibold leading-snug text-ink group-hover:text-accent-light sm:text-[15px]">{doc.titulo}</span>
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {doc.restrito && <SeloRestrito />}
          {doc.tipos.map((t) => <SeloTipo key={t} v={t} />)}
          <SeloRisco v={doc.risco} />
          {doc.status !== "Vigente" && <SeloStatus v={doc.status} />}
        </span>
      </span>
      <span className="flex items-center gap-3">
        {doc.vigencia && (
          <span className="hidden text-right sm:block">
            <span className="ui-label block text-[10px] text-muted">Vigência</span>
            <span className="text-xs text-soft">{formatarData(doc.vigencia, true)}</span>
          </span>
        )}
        <ChevronRight className="h-5 w-5 text-muted transition-colors group-hover:text-accent-light" aria-hidden />
      </span>
    </Link>
  );
}
