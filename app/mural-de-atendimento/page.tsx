import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { getMural } from "@/lib/data";
import MuralExplorer from "./mural-explorer";

// Mural de Atendimento (/mural-de-atendimento, grupo Comercial): atendimentos reais do time para servir de exemplo.
// Os atendimentos e os prints ficam no banco e são cadastrados em /admin/mural-atendimento.
export const metadata: Metadata = {
  title: "Mural de Atendimento | Facilitadores Grupo Mota",
  description: "Os melhores atendimentos do time comercial, como exemplo do que replicar, e os que mostram como não fazer.",
};

export const dynamic = "force-dynamic";

export default async function MuralPage() {
  const entradas = await getMural();
  return (
    <main className="mx-auto w-full max-w-[1240px] px-4 pb-4 pt-8 sm:px-6 sm:pb-12">
      <PageHeader
        crumb="Mural de Atendimento"
        eyebrow="Comercial · Grupo Mota"
        title={<>Mural de <span className="text-accent-light">Atendimento</span></>}
      />
      <MuralExplorer entradas={entradas} />
    </main>
  );
}
