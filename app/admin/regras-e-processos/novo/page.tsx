import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/shell";
import { requireAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import FormDocumento from "../form-documento";

export const metadata: Metadata = { title: "Novo documento | Facilitadores Grupo Mota" };
export const dynamic = "force-dynamic";

export default async function NovoDocumentoPage() {
  await requireAdmin();
  const areas = await query<{ a: string }>("select distinct unnest(areas) as a from rp_documentos");
  return (
    <AdminShell titulo="Novo documento" descricao="Preencha os dados e escreva o texto. Salve como Rascunho para não aparecer ainda para a equipe.">
      <FormDocumento areasExistentes={areas.map((r) => r.a)} />
    </AdminShell>
  );
}
