import type { Metadata } from "next";
import { Heart, Music2 } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { RITUAL, urlImagem } from "@/config/cultura-squads";
import { getCultura } from "@/lib/data";
import Galeria from "./galeria";

// Cultura e Squads (/cultura-e-squads, grupo Comercial): squads, canções coletivas, ritual de acolhimento e arquivos.
// Squads, canções e arquivos ficam no banco e são cadastrados em /admin/cultura-squads. O ritual é texto fixo.
export const metadata: Metadata = {
  title: "Cultura e Squads | Facilitadores Grupo Mota",
  description: "Os squads do comercial, as canções coletivas, o ritual de acolhimento pós-compra e os arquivos da nossa cultura.",
};

export const dynamic = "force-dynamic";

export default async function CulturaPage() {
  const itens = await getCultura();
  const capa = itens.find((i) => i.secao === "capa" && i.imagem);
  const squads = itens.filter((i) => i.secao === "squad");
  const cancoes = itens.filter((i) => i.secao === "cancao");
  const arquivos = itens.filter((i) => i.secao === "arquivo");

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-4 pt-8 sm:px-6 sm:pb-12">
      <PageHeader
        crumb="Cultura e Squads"
        eyebrow="Comercial · Grupo Mota"
        title={<>Cultura <span className="text-accent-light">e Squads</span></>}
      />

      {capa?.imagem && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={urlImagem(capa.imagem)} alt="" className="mb-10 aspect-[16/8] w-full rounded-2xl border border-line object-cover" />
      )}

      {squads.length > 0 && (
        <section aria-labelledby="squads" className="mb-12">
          <h2 id="squads" className="display-title mb-4 text-2xl">Squads</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {squads.map((s) => (
              <article key={s.id} className="overflow-hidden rounded-2xl border border-line bg-surface">
                {s.imagem && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={urlImagem(s.imagem)} alt={`Escudo do squad ${s.titulo}`} loading="lazy" className="aspect-[3/2] w-full object-cover" />
                )}
                <div className="p-5">
                  {s.rotulo && <p className="eyebrow mb-1">{s.rotulo}</p>}
                  <h3 className="break-words text-xl font-bold text-ink">{s.titulo}</h3>
                  {s.texto && <p className="mt-1 text-sm text-soft"><span className="font-semibold text-ink">Tema:</span> {s.texto}</p>}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {cancoes.length > 0 && (
        <section aria-labelledby="cancoes" className="mb-12">
          <h2 id="cancoes" className="display-title mb-4 text-2xl">Canções coletivas</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {cancoes.map((c) => (
              <article key={c.id} className="rounded-2xl border border-line bg-surface p-5">
                <h3 className="mb-3 flex items-center gap-2 break-words text-lg font-bold text-ink">
                  <Music2 className="h-5 w-5 flex-none text-accent-light" aria-hidden />
                  {c.titulo}
                </h3>
                <p className="whitespace-pre-line break-words border-l-2 border-line-active pl-4 text-sm leading-relaxed text-ink">{c.texto}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="ritual" className="mb-12 rounded-2xl border border-line bg-surface p-5 sm:p-7">
        <h2 id="ritual" className="display-title mb-3 flex items-center gap-2 text-2xl">
          <Heart className="h-6 w-6 flex-none text-accent-light" aria-hidden />
          {RITUAL.titulo}
        </h2>
        <p className="text-sm leading-relaxed text-ink"><strong>{RITUAL.destaque}</strong> {RITUAL.abertura}</p>

        <h3 className="eyebrow mb-3 mt-6">Como colocamos em prática</h3>
        <ol className="space-y-3">
          {RITUAL.passos.map((p, i) => (
            <li key={p.titulo} className="flex items-start gap-3">
              <span className="grid h-7 w-7 flex-none place-items-center rounded-full bg-accent/15 text-sm font-bold text-accent-light">{i + 1}</span>
              <p className="min-w-0 pt-0.5 text-sm leading-relaxed text-ink"><strong>{p.titulo}:</strong> {p.texto}</p>
            </li>
          ))}
        </ol>

        <p className="mt-6 text-sm font-semibold leading-relaxed text-ink">{RITUAL.fecho}</p>
        <p className="mt-4 rounded-xl border border-line bg-surface-2 p-4 text-sm leading-relaxed text-soft">
          <strong className="text-ink">Respeito à escolha do cliente:</strong> {RITUAL.respeito}
        </p>
      </section>

      {arquivos.length > 0 && (
        <section aria-labelledby="arquivos" className="mb-4">
          <h2 id="arquivos" className="display-title mb-4 text-2xl">Arquivos da nossa cultura</h2>
          <Galeria itens={arquivos.map((a) => ({ id: a.id, titulo: a.titulo, imagem: a.imagem, video: a.video, link_url: a.link_url, link_rotulo: a.link_rotulo }))} />
        </section>
      )}
    </main>
  );
}
