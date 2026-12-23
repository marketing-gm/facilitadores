import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { IconeArea } from "@/components/regras/icone-area";
import ListaDocumentos from "@/components/regras/lista-documentos";
import NavAreas from "@/components/regras/nav-areas";
import { getRegrasLista } from "@/lib/data";
import { agruparPorArea, descricaoArea, nomeArea, slugArea } from "@/lib/regras";

export const dynamic = "force-dynamic";

async function areaDoSlug(slug: string) {
  const grupos = agruparPorArea(await getRegrasLista());
  return { grupos, atual: grupos.find((g) => slugArea(g.area) === slug) };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { atual } = await areaDoSlug((await params).slug);
  return { title: `${atual ? nomeArea(atual.area) : "Área"} | Regras e Processos | Facilitadores Grupo Mota` };
}

// Uma área de Regras e Processos: lista lateral das áreas e os documentos da área escolhida.
export default async function AreaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { grupos, atual } = await areaDoSlug(slug);
  if (!atual) notFound();

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-4 pt-8 sm:px-6 sm:pb-12">
      <nav className="mb-6 flex flex-wrap items-center gap-x-2 text-sm text-soft" aria-label="Você está em">
        <Link href="/" className="-my-2.5 py-2.5 transition-colors hover:text-foreground">Início</Link>
        <span aria-hidden className="text-muted">›</span>
        <Link href="/regras-e-processos" className="-my-2.5 py-2.5 transition-colors hover:text-foreground">Regras e Processos</Link>
        <span aria-hidden className="text-muted">›</span>
        <span className="font-medium text-foreground">{nomeArea(atual.area)}</span>
      </nav>

      <div className="grid gap-6 lg:grid-cols-[15.5rem_minmax(0,1fr)] lg:gap-10">
        <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start" aria-label="Outras áreas">
          <Link href="/regras-e-processos" className="ui-label mb-3 hidden items-center gap-1 text-xs text-accent-light lg:inline-flex">
            <ChevronLeft className="h-4 w-4" aria-hidden /> Todas as áreas
          </Link>
          <NavAreas atual={atual.area}>
            {grupos.map((g) => {
              const ativa = g.area === atual.area;
              return (
                <Link
                  key={g.area}
                  href={`/regras-e-processos/area/${slugArea(g.area)}`}
                  aria-current={ativa ? "page" : undefined}
                  className={`flex min-h-10 flex-none items-center gap-2.5 whitespace-nowrap rounded-md border px-3 py-2 text-sm transition-colors lg:grid lg:grid-cols-[1rem_minmax(0,1fr)_auto] lg:whitespace-normal lg:border-transparent ${
                    ativa ? "border-line-active bg-surface-2 font-semibold text-ink lg:border-transparent" : "border-line text-soft hover:bg-surface-2 hover:text-ink"
                  }`}
                >
                  <IconeArea area={g.area} className="h-4 w-4 text-icon" />
                  <span className="min-w-0">{nomeArea(g.area)}</span>
                  <span className="text-xs text-muted">{g.docs.length}</span>
                </Link>
              );
            })}
          </NavAreas>
        </aside>

        <div className="min-w-0">
          <header className="mb-6 flex items-start gap-4">
            <span className="grid h-12 w-12 flex-none place-items-center rounded-lg border border-line bg-surface-2 text-icon">
              <IconeArea area={atual.area} className="h-6 w-6" />
            </span>
            <div className="min-w-0">
              <p className="eyebrow">Regras e processos</p>
              <h1 className="display-title mt-2 break-words">{nomeArea(atual.area)}</h1>
              <p className="mt-2 text-sm text-soft">{descricaoArea(atual.area)}</p>
            </div>
          </header>
          <ListaDocumentos docs={atual.docs} />
        </div>
      </div>
    </main>
  );
}
