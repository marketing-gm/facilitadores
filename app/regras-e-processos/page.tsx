import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import ListaRegras from "@/components/regras/lista-regras";
import { buscarRegras, getRegrasLista } from "@/lib/data";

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
  return (
    <main className="mx-auto w-full max-w-4xl px-4 pb-4 pt-8 sm:px-6 sm:pb-12">
      <PageHeader
        crumb="Regras e Processos"
        eyebrow="Geral · Grupo Mota"
        title={<>Regras e <span className="text-accent-light">processos</span></>}
      />
      <p className="-mt-3 mb-6 text-sm text-soft sm:-mt-4">Todas as políticas, regras e processos da empresa em um só lugar.</p>
      <ListaRegras docs={docs} busca={busca} achados={achados} />
    </main>
  );
}
