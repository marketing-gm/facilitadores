import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { AdminShell } from "@/components/admin/shell";
import { requireAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import { UUID } from "@/lib/regras";
import { excluirItem } from "../actions";
import FormItem, { type ItemAdmin } from "../form-item";

export const metadata: Metadata = { title: "Editar item de cultura | Facilitadores Grupo Mota" };
export const dynamic = "force-dynamic";

export default async function EditarItemPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const [item] = await query<ItemAdmin>(
    "select id, secao, rotulo, titulo, texto, imagem, video, link_url, link_rotulo, ativo, position from cultura_itens where id = $1",
    [id],
  );
  if (!item) notFound();

  return (
    <AdminShell titulo="Editar item" descricao={item.titulo || undefined}>
      <FormItem item={item} />
      <form action={excluirItem} className="mt-8 border-t border-line pt-4">
        <input type="hidden" name="id" value={item.id} />
        <ConfirmButton
          formAction={excluirItem}
          message="Excluir este item e a imagem dele? Isso não pode ser desfeito."
          className="ghost-button ui-label inline-flex min-h-11 items-center rounded-md px-4 text-danger"
        >
          <span className="text-xs">Excluir item</span>
        </ConfirmButton>
      </form>
    </AdminShell>
  );
}
