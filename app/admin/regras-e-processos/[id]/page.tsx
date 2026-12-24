import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { AdminShell } from "@/components/admin/shell";
import { requireAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import { UUID } from "@/lib/regras";
import { excluirDocumento } from "../actions";
import FormDocumento, { type DocumentoAdmin } from "../form-documento";

export const metadata: Metadata = { title: "Editar documento | Facilitadores Grupo Mota" };
export const dynamic = "force-dynamic";

export default async function EditarDocumentoPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ erro?: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const { erro } = await searchParams;
  if (!UUID.test(id)) notFound();
  const [doc] = await query<DocumentoAdmin>(
    `select id, titulo, icone, tipos, risco, status, vigencia::text as vigencia, redatores, areas, alteracoes_recentes, restrito, texto_oculto, conteudo_md,
       coalesce(octet_length(conteudo_html), 0) as html_tamanho from rp_documentos where id = $1`,
    [id],
  );
  if (!doc) notFound();
  const areas = await query<{ a: string }>("select distinct unnest(areas) as a from rp_documentos");

  return (
    <AdminShell titulo="Editar documento" descricao={doc.titulo} erro={erro}>
      <div className="mb-5">
        <Link href={`/regras-e-processos/${doc.id}`} className="ghost-button ui-label inline-flex min-h-10 items-center rounded-md px-3">
          <span className="text-xs">Ver como a equipe vê</span>
        </Link>
      </div>
      <FormDocumento item={doc} areasExistentes={areas.map((r) => r.a)} />
      <form action={excluirDocumento} className="mt-8 border-t border-line pt-4">
        <input type="hidden" name="id" value={doc.id} />
        <ConfirmButton
          formAction={excluirDocumento}
          message={`Excluir "${doc.titulo}"? Isso não pode ser desfeito.`}
          className="ghost-button ui-label inline-flex min-h-11 items-center rounded-md px-4 text-danger"
        >
          <span className="text-xs">Excluir documento</span>
        </ConfirmButton>
      </form>
    </AdminShell>
  );
}
