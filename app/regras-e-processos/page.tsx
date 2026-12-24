import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ShieldAlert, Clock } from "lucide-react";
import BuscaRegras from "@/components/regras/busca-regras";
import { CartaoRegra, ListaCaixa } from "@/components/regras/cartao-regra";
import { IconeArea } from "@/components/regras/icone-area";
import ListaDocumentos from "@/components/regras/lista-documentos";
import { Trilha } from "@/components/regras/trilha";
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
  const porTitulo = (a: { titulo: string }, b: { titulo: string }) => a.titulo.localeCompare(b.titulo, "pt-BR");
  const recentes = docs
    .filter((d) => d.vigencia)
    .sort((a, b) => (b.vigencia ?? "").localeCompare(a.vigencia ?? "") || porTitulo(a, b))
    .slice(0, 6);
  const criticos = docs.filter((d) => d.risco === "Crítico" && d.status === "Vigente").sort(porTitulo).slice(0, 6);

  return (
    <main className="mx-auto w-full max-w-7xl px-4 pb-6 pt-6 sm:pb-12 sm:pt-8">
      <Trilha itens={[{ rotulo: "Regras e Processos" }]} />

      <section className="relative mb-10 rounded-2xl border border-line bg-surface px-5 py-10 text-center sm:px-10 sm:py-14" aria-labelledby="hero-titulo">
        <div className="pointer-events-none absolute inset-0 rounded-2xl bg-[radial-gradient(60%_90%_at_50%_0%,color-mix(in_srgb,var(--accent-light)_14%,transparent),transparent)]" aria-hidden />
        <div className="relative mx-auto max-w-2xl">
          <p className="eyebrow justify-center">Geral · Grupo Mota</p>
          <h1 id="hero-titulo" className="display-title mt-3">Regras e <span className="text-accent-light">processos</span></h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-soft sm:text-base">
            Políticas, regras e processos da empresa em um só lugar. Pesquise pelo assunto ou escolha uma área.
          </p>
          <div className="mt-7 text-left">
            <BuscaRegras itens={itens} busca={busca} />
          </div>
          <p className="mt-4 text-xs text-muted">
            {docs.length} {docs.length === 1 ? "documento" : "documentos"} em {grupos.length} {grupos.length === 1 ? "área" : "áreas"}
          </p>
        </div>
      </section>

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
            <h2 id="areas-titulo" className="eyebrow mb-3">Áreas</h2>
            {grupos.length > 0 ? (
              <div className="flex flex-wrap justify-center gap-3">
                {grupos.map((g) => (
                  <Link
                    key={g.area}
                    href={`/regras-e-processos/area/${slugArea(g.area)}`}
                    className="group flex w-full min-w-0 flex-col gap-2.5 rounded-xl border border-line bg-surface p-4 transition-colors hover:border-line-active hover:bg-surface-2 sm:w-[calc(50%-0.375rem)] lg:w-[calc(25%-0.5625rem)]"
                  >
                    <span className="flex items-center gap-3">
                      <span className="grid h-10 w-10 flex-none place-items-center rounded-lg border border-line bg-surface-2 text-icon group-hover:bg-surface-3">
                        <IconeArea area={g.area} className="h-5 w-5" />
                      </span>
                      <span className="min-w-0 font-display text-[15px] font-bold uppercase leading-tight tracking-tight text-ink">{nomeArea(g.area)}</span>
                    </span>
                    <span className="text-[13px] leading-relaxed text-soft">{descricaoArea(g.area)}</span>
                    <span className="ui-label mt-auto inline-flex items-center gap-1.5 pt-1 text-[11px] text-accent-light">
                      {g.docs.length} {g.docs.length === 1 ? "documento" : "documentos"}
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-line-active p-6 text-center text-sm text-muted">Ainda não há documentos publicados.</p>
            )}
          </section>

          {(criticos.length > 0 || recentes.length > 0) && (
            <div className="mt-12 grid gap-8 lg:grid-cols-2">
              {criticos.length > 0 && (
                <section aria-labelledby="criticos-titulo" className="min-w-0">
                  <h2 id="criticos-titulo" className="eyebrow mb-3 flex items-center gap-2">
                    <ShieldAlert className="h-4 w-4 text-red-400" aria-hidden /> Leitura essencial (risco crítico)
                  </h2>
                  <ListaCaixa>{criticos.map((d) => <CartaoRegra key={d.id} doc={d} mostrarArea />)}</ListaCaixa>
                </section>
              )}
              {recentes.length > 0 && (
                <section aria-labelledby="recentes-titulo" className="min-w-0">
                  <h2 id="recentes-titulo" className="eyebrow mb-3 flex items-center gap-2">
                    <Clock className="h-4 w-4 text-accent-light" aria-hidden /> Vigências mais recentes
                  </h2>
                  <ListaCaixa>{recentes.map((d) => <CartaoRegra key={d.id} doc={d} mostrarArea />)}</ListaCaixa>
                </section>
              )}
            </div>
          )}
        </>
      )}
    </main>
  );
}
