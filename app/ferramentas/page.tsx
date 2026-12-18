import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { getFerramentas } from "@/lib/data";
import FerramentasLista from "./ferramentas-lista";

// Aba Ferramentas (/ferramentas): sistemas e links internos com filtro por setor. Dados no banco (painel /admin/ferramentas).
export const metadata: Metadata = {
  title: "Sistemas e links | Facilitadores Grupo Mota",
  description: "Sistemas e links internos do Grupo Mota.",
};

export const dynamic = "force-dynamic";

export default async function FerramentasPage() {
  const itens = await getFerramentas();
  return (
    <main className="mx-auto w-full max-w-4xl px-4 pb-4 pt-8 sm:px-6 sm:pb-12">
      <PageHeader
        crumb="Sistemas e links"
        eyebrow="Ferramentas · Grupo Mota"
        title={<>Sistemas <span className="text-accent-light">e links</span></>}
      />

      <FerramentasLista itens={itens} />
    </main>
  );
}
