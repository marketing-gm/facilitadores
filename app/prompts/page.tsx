import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { getPrompts } from "@/lib/data";
import GaleriaPrompts from "./galeria-prompts";

// Galeria de Prompts (/prompts): prompts de todos os setores, enviados em Markdown pelo painel (/admin/prompts).
export const metadata: Metadata = {
  title: "Galeria de Prompts | Facilitadores Grupo Mota",
  description: "Prompts prontos de cada setor, com filtro por setor e etiqueta e cópia em um clique.",
};

export const dynamic = "force-dynamic";

export default async function PromptsPage() {
  const { etiquetas, prompts } = await getPrompts();
  return (
    <main className="mx-auto w-full max-w-4xl px-4 pb-4 pt-8 sm:px-6 sm:pb-12">
      <PageHeader
        crumb="Galeria de Prompts"
        eyebrow="Geral · Grupo Mota"
        title={<>Galeria <span className="text-accent-light">de Prompts</span></>}
      />
      <GaleriaPrompts etiquetas={etiquetas.map((e) => e.nome)} prompts={prompts} />
    </main>
  );
}
