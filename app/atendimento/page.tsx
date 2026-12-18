import type { Metadata } from "next";
import Link from "next/link";
import { getAtendimento } from "@/lib/data";
import AtendimentoExplorer from "./atendimento-explorer";

// Aba Atendimento (/atendimento, grupo Comercial): links de atendimento e suporte por BU. Dados no banco (painel /admin/atendimento).
export const metadata: Metadata = {
  title: "Links de atendimento e suporte | Facilitadores Grupo Mota",
  description: "Todos os links de atendimento e suporte do Grupo Mota, por empresa e por tipo, prontos para copiar.",
};

// Lê do banco (com cache por tag): não pré-renderiza no build.
export const dynamic = "force-dynamic";

export default async function AtendimentoPage() {
  const items = await getAtendimento();
  return (
    <main className="mx-auto w-full max-w-[1240px] px-4 pb-4 pt-8 sm:pb-12 sm:px-6">
      <nav className="mb-6 flex items-center gap-2 text-sm text-soft" aria-label="Você está em">
        <Link href="/" className="-my-2 py-2 transition-colors hover:text-foreground">
          Início
        </Link>
        <span aria-hidden className="text-muted">›</span>
        <span className="font-medium text-foreground">Links de Atendimento</span>
      </nav>

      <header>
        <p className="eyebrow">Uso interno · Grupo Mota</p>
        <h1 className="display-title mt-2">
          Links de <span className="text-accent-light">Atendimento e Suporte</span>
        </h1>
      </header>

      <AtendimentoExplorer items={items} />
    </main>
  );
}
