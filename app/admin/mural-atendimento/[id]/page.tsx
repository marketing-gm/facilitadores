import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { AdminShell } from "@/components/admin/shell";
import { requireAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import { UUID } from "@/lib/regras";
import { excluirEntrada } from "../actions";
import FormEntrada, { type EntradaAdmin } from "../form-entrada";

export const metadata: Metadata = { title: "Editar atendimento | Facilitadores Grupo Mota" };
export const dynamic = "force-dynamic";

export default async function EditarAtendimentoPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const [item] = await query<EntradaAdmin>(
    `select id, categoria, bu, vendedor, titulo, resumo, destaques, cliente, imagens, link_url, link_rotulo, ativo, position
     from mural_atendimentos where id = $1`,
    [id],
  );
  if (!item) notFound();

  return (
    <AdminShell titulo="Editar atendimento" descricao={item.titulo}>
      <FormEntrada item={item} />
      <form action={excluirEntrada} className="mt-8 border-t border-line pt-4">
        <input type="hidden" name="id" value={item.id} />
        <ConfirmButton
          formAction={excluirEntrada}
          message={`Excluir "${item.titulo}" e os prints dele? Isso não pode ser desfeito.`}
          className="ghost-button ui-label inline-flex min-h-11 items-center rounded-md px-4 text-danger"
        >
          <span className="text-xs">Excluir atendimento</span>
        </ConfirmButton>
      </form>
    </AdminShell>
  );
}
