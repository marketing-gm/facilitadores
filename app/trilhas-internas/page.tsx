import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { getTrilhas } from "@/lib/data";
import TrilhasExplorer from "@/components/trilhas-explorer";

// Aba Trilhas Internas (/trilhas-internas, grupo Estudo). Dados no banco (painel /admin/trilhas-internas); mesma lista das Trilhas G4.
export const metadata: Metadata = {
  title: "Trilhas Internas | Facilitadores Grupo Mota",
  description: "Tutoriais e treinamentos feitos pelo time do Grupo Mota, por área.",
};

export const dynamic = "force-dynamic";

export default async function TrilhasInternasPage() {
  const { trilhas, areas } = await getTrilhas("interna");
  return (
    <main className="mx-auto w-full max-w-[1240px] px-4 pb-4 pt-8 sm:px-6 sm:pb-12">
      <PageHeader crumb="Trilhas Internas" eyebrow="Estudo · Grupo Mota" title={<>Trilhas <span className="text-accent-light">internas</span></>} />
      <p className="mb-6 max-w-2xl text-base leading-relaxed text-soft">
        Tutoriais e treinamentos feitos pelo nosso time. Escolha a trilha da sua área: cada treinamento abre a página
        dele no Notion, com os vídeos, PDFs e materiais.
      </p>
      <TrilhasExplorer
        trilhas={trilhas}
        areas={areas}
        item="treinamentos"
        aviso="Os treinamentos abrem no Notion do Grupo Mota: é preciso estar logado lá."
        rotuloLink="Abrir no Notion"
      />
    </main>
  );
}
