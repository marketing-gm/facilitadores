import type { Metadata } from "next";
import { BrandLogo } from "@/components/brand-logo";
import { AcessoForm } from "./acesso-form";

export const metadata: Metadata = { title: "Acesso | Facilitadores Grupo Mota" };
export const dynamic = "force-dynamic";

// Tela de entrada do site: senha comum, acesso válido por 24 horas. Cobre o menu, que só vale depois de entrar.
export default async function AcessoPage({ searchParams }: { searchParams: Promise<{ de?: string }> }) {
  const { de } = await searchParams;
  return (
    <div className="fixed inset-0 z-[9999] overflow-y-auto bg-background">
      <main className="mx-auto w-full max-w-sm px-4 pb-8 pt-16 sm:pt-24">
        <BrandLogo className="mx-auto mb-10 h-auto w-full max-w-[320px]" />
        <h1 className="display-title mt-2 mb-2">
          Facilitadores <span className="text-accent-light">Grupo Mota</span>
        </h1>
        <p className="mb-6 text-sm text-soft">Digite a senha da equipe para entrar. O acesso vale por 24 horas.</p>
        <div className="rounded-2xl border border-line bg-surface p-5">
          <AcessoForm de={de ?? "/"} />
        </div>
      </main>
    </div>
  );
}
