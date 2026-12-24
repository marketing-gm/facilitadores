import Link from "next/link";
import { ChevronDown } from "lucide-react";
import BuscaRegras, { type ItemBusca } from "@/components/regras/busca-regras";
import { IconeArea } from "@/components/regras/icone-area";
import { nomeArea, slugArea, type RegraResumo } from "@/lib/regras";

type Grupo = { area: string; docs: RegraResumo[] };

/** Menu das áreas; a área aberta mostra os seus documentos (o documento atual em destaque). */
function Menu({ grupos, area, docId }: { grupos: Grupo[]; area?: string; docId?: string }) {
  return (
    <nav aria-label="Áreas e documentos" className="grid gap-0.5">
      {grupos.map((g) => {
        const aberta = g.area === area;
        const docs = [...g.docs].sort((a, b) => a.titulo.localeCompare(b.titulo, "pt-BR"));
        return (
          <div key={g.area}>
            <Link
              href={`/regras-e-processos/area/${slugArea(g.area)}`}
              aria-current={aberta && !docId ? "page" : undefined}
              className={`grid min-h-10 grid-cols-[1rem_minmax(0,1fr)_auto] items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors ${
                aberta ? "font-semibold text-ink" : "text-soft hover:bg-surface-2 hover:text-ink"
              } ${aberta && !docId ? "bg-surface-2" : ""}`}
            >
              <IconeArea area={g.area} className={`h-4 w-4 ${aberta ? "text-accent-light" : "text-icon"}`} />
              <span className="min-w-0 break-words">{nomeArea(g.area)}</span>
              <span className="text-xs font-normal text-muted">{g.docs.length}</span>
            </Link>
            {aberta && (
              <ul className="my-1 ml-[1.15rem] grid gap-px border-l border-line pl-2">
                {docs.map((d) => {
                  const atual = d.id === docId;
                  return (
                    <li key={d.id}>
                      <Link
                        href={`/regras-e-processos/${d.id}`}
                        aria-current={atual ? "page" : undefined}
                        className={`block min-h-9 break-words rounded-md px-2.5 py-1.5 text-[13px] leading-snug transition-colors ${
                          atual ? "bg-accent-light/10 font-semibold text-accent-light" : "text-soft hover:bg-surface-2 hover:text-ink"
                        }`}
                      >
                        {d.titulo}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </nav>
  );
}

/**
 * Coluna da esquerda das páginas de área e de documento: busca e menu. No computador fica fixa na tela;
 * no celular vira uma faixa que abre e fecha, no alto da página.
 */
export function Navegacao({ grupos, itens, area, docId }: { grupos: Grupo[]; itens: ItemBusca[]; area?: string; docId?: string }) {
  return (
    <aside className="min-w-0 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-y-auto lg:pr-1">
      <div className="mb-3">
        <BuscaRegras itens={itens} busca="" variante="compacta" />
      </div>
      <details className="group rounded-lg border border-line bg-surface lg:hidden">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-3.5 py-2 text-sm font-semibold text-ink [&::-webkit-details-marker]:hidden">
          <span className="min-w-0 truncate">
            <span className="text-muted">Navegar: </span>
            {area ? nomeArea(area) : "Áreas"}
          </span>
          <ChevronDown className="h-4 w-4 flex-none text-muted transition-transform group-open:rotate-180" aria-hidden />
        </summary>
        <div className="border-t border-line p-2">
          <Menu grupos={grupos} area={area} docId={docId} />
        </div>
      </details>
      <div className="hidden lg:block">
        <Menu grupos={grupos} area={area} docId={docId} />
      </div>
    </aside>
  );
}
