import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import BuscaRegras from "@/components/regras/busca-regras";
import { CartaoRegra } from "@/components/regras/cartao-regra";
import { IconeArea } from "@/components/regras/icone-area";
import ListaDocumentos from "@/components/regras/lista-documentos";
import { buscarRegras, getRegrasLista } from "@/lib/data";
import { agruparPorArea, descricaoArea, nomeArea, slugArea } from "@/lib/regras";

// Regras e Processos (/regras-e-processos, grupo Geral): políticas, regras e processos da empresa.
// Os documentos ficam no banco e são editados em /admin/regras-e-processos.
export const metadata: Metadata = {
  title: "Regras e Processos | Facilitadores Grupo Mota",
  description: "Políticas, regras e processos do Grupo Mota reunidos em um só lugar.",
};

export const dynamic = "force-dynamic";

export default async function RegrasPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const busca = (typeof q === "string" ? q : "").trim().slice(0, 80);
  const [docs, achados] = await Promise.all([getRegrasLista(), busca ? buscarRegras(busca) : Promise.resolve(null)]);

  const itens = docs.map((d) => ({ id: d.id, titulo: d.titulo, areas: d.areas, icone: d.icone }));
  const resultados = achados ? docs.filter((d) => achados.includes(d.id)) : [];
  const grupos = agruparPorArea(docs);
  const recentes = docs
    .filter((d) => d.vigencia)
    .sort((a, b) => (b.vigencia ?? "").localeCompare(a.vigencia ?? "") || a.titulo.localeCompare(b.titulo, "pt-BR"))
    .slice(0, 6);

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-4 pt-8 sm:px-6 sm:pb-12">
      <PageHeader
        crumb="Regras e Processos"
        eyebrow="Geral · Grupo Mota"
        title={<>Regras e <span className="text-accent-light">processos</span></>}
      />
      <p className="-mt-3 mb-6 max-w-2xl text-sm text-soft sm:-mt-4">
        Políticas, regras e processos da empresa em um só lugar. Escolha uma área ou pesquise pelo assunto.
      </p>

      <div className="mb-10">
        <BuscaRegras itens={itens} busca={busca} />
      </div>

      {achados ? (
        <section aria-labelledby="resultados-titulo">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2 id="resultados-titulo" className="eyebrow">Resultados para “{busca}”</h2>
            <Link href="/regras-e-processos" className="-my-2 py-2 text-sm text-accent-light underline underline-offset-2">
              Limpar busca
            </Link>
          </div>
          <ListaDocumentos docs={resultados} mostrarArea />
        </section>
      ) : (
        <>
          <section aria-labelledby="areas-titulo">
            <h2 id="areas-titulo" className="sr-only">Áreas</h2>
            {grupos.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {grupos.map((g) => (
                  <Link
                    key={g.area}
                    href={`/regras-e-processos/area/${slugArea(g.area)}`}
                    className="group flex min-w-0 flex-col gap-3 rounded-xl border border-line bg-surface p-5 transition-colors hover:border-line-active hover:bg-surface-2"
                  >
                    <span className="grid h-11 w-11 place-items-center rounded-lg border border-line bg-surface-2 text-icon">
                      <IconeArea area={g.area} className="h-5 w-5" />
                    </span>
                    <span className="font-display text-base font-bold uppercase leading-tight tracking-tight text-ink">{nomeArea(g.area)}</span>
                    <span className="text-sm leading-relaxed text-soft">{descricaoArea(g.area)}</span>
                    <span className="ui-label mt-auto inline-flex items-center gap-1.5 pt-1 text-xs text-accent-light">
                      {g.docs.length} {g.docs.length === 1 ? "documento" : "documentos"}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-line-active p-6 text-center text-sm text-muted">Ainda não há documentos publicados.</p>
            )}
          </section>

          {recentes.length > 0 && (
            <section className="mt-12" aria-labelledby="recentes-titulo">
              <h2 id="recentes-titulo" className="eyebrow mb-3">Vigências mais recentes</h2>
              <div className="grid gap-2">
                {recentes.map((d) => <CartaoRegra key={d.id} doc={d} mostrarArea />)}
              </div>
            </section>
          )}
        </>
      )}
    </main>
  );
}
