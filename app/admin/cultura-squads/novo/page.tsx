import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/shell";
import { SECOES, type Secao } from "@/config/cultura-squads";
import { requireAdmin } from "@/lib/auth";
import FormItem from "../form-item";

export const metadata: Metadata = { title: "Novo item de cultura | Facilitadores Grupo Mota" };
export const dynamic = "force-dynamic";

export default async function NovoItemPage({ searchParams }: { searchParams: Promise<{ secao?: string }> }) {
  await requireAdmin();
  const { secao } = await searchParams;
  const inicial = (SECOES as readonly string[]).includes(secao ?? "") ? (secao as Secao) : undefined;
  return (
    <AdminShell titulo="Novo item" descricao="Escolha a seção e preencha. Fotos entram na galeria; vídeos entram como link.">
      <FormItem secaoInicial={inicial} />
    </AdminShell>
  );
}
