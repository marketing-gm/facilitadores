import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { IconeArea } from "@/components/regras/icone-area";
import ListaDocumentos from "@/components/regras/lista-documentos";
import { Navegacao } from "@/components/regras/navegacao";
import { Trilha } from "@/components/regras/trilha";
import { getRegrasLista } from "@/lib/data";
import { agruparPorArea, descricaoArea, nomeArea, slugArea } from "@/lib/regras";

export const dynamic = "force-dynamic";

async function areaDoSlug(slug: string) {
  const docs = await getRegrasLista();
  const grupos = agruparPorArea(docs);
  return { docs, grupos, atual: grupos.find((g) => slugArea(g.area) === slug) };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { atual } = await areaDoSlug((await params).slug);
  return { title: `${atual ? nomeArea(atual.area) : "Área"} | Regras e Processos | Facilitadores Grupo Mota` };
}

// Uma área de Regras e Processos: menu lateral com as áreas e a lista dos documentos da área escolhida.
export default async function AreaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { docs, grupos, atual } = await areaDoSlug(slug);
  if (!atual) notFound();
  const itens = docs.map((d) => ({ id: d.id, titulo: d.titulo, areas: d.areas, icone: d.icone }));

  return (
    <main className="mx-auto w-full max-w-7xl px-4 pb-6 pt-6 sm:pb-12 sm:pt-8">
      <Trilha itens={[{ rotulo: "Regras e Processos", href: "/regras-e-processos" }, { rotulo: nomeArea(atual.area) }]} />
      <div className="grid gap-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-10">
        <Navegacao grupos={grupos} itens={itens} area={atual.area} />
        <div className="min-w-0">
          <header className="mb-6 flex items-start gap-4 border-b border-line pb-6">
            <span className="grid h-12 w-12 flex-none place-items-center rounded-xl border border-line bg-surface text-accent-light">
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
