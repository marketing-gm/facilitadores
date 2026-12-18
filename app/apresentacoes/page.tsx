import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { getApresentacoes } from "@/lib/data";
import ListaApresentacoes from "./lista-apresentacoes";

// Apresentações (/apresentacoes): slides dos produtos, por link e/ou arquivo HTML. Cadastro em /admin/apresentacoes.
export const metadata: Metadata = {
  title: "Apresentações | Facilitadores Grupo Mota",
  description: "Slides de apresentação dos produtos para a equipe comercial.",
};

export const dynamic = "force-dynamic";

export default async function ApresentacoesPage() {
  const itens = await getApresentacoes();
  return (
    <main className="mx-auto w-full max-w-4xl px-4 pb-4 pt-8 sm:px-6 sm:pb-12">
      <PageHeader
        crumb="Apresentações"
        eyebrow="Comercial · Grupo Mota"
        title={<>Apresentações <span className="text-accent-light">de produtos</span></>}
      />
      <ListaApresentacoes itens={itens} />
    </main>
  );
}
