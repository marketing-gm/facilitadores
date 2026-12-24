import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/shell";
import { requireAdmin } from "@/lib/auth";
import FormEntrada from "../form-entrada";

export const metadata: Metadata = { title: "Novo atendimento | Facilitadores Grupo Mota" };
export const dynamic = "force-dynamic";

export default async function NovoAtendimentoPage() {
  await requireAdmin();
  return (
    <AdminShell titulo="Novo atendimento" descricao="Escolha se é um exemplo a replicar ou um erro a evitar, conte o porquê e anexe os prints.">
      <FormEntrada />
    </AdminShell>
  );
}
