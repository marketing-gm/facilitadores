import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { AdminShell } from "@/components/admin/shell";
import ListaRegrasAdmin, { type LinhaRegra } from "@/components/admin/lista-regras";
import { requireAdmin } from "@/lib/auth";
import { query } from "@/lib/db";

export const metadata: Metadata = { title: "Regras e Processos | Facilitadores Grupo Mota" };
export const dynamic = "force-dynamic";


// Painel das Regras e Processos: lista com todos os documentos (inclusive rascunhos) e acesso à edição.
export default async function RegrasAdminPage({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  await requireAdmin();
  const { ok, erro } = await searchParams;
  const itens = await query<LinhaRegra>(
    `select id, numero, titulo, icone, areas, tipos, risco, restrito, status, vigencia::text as vigencia, (conteudo_html is not null and conteudo_html <> '') as tem_html
     from rp_documentos order by numero nulls last, titulo`,
  );

  return (
    <AdminShell titulo="Regras e Processos" descricao="Políticas, regras e processos da empresa. Aparece em Geral › Regras e Processos." ok={ok} erro={erro}>
      <Link href="/admin/regras-e-processos/novo" className="accent-button ui-label mb-6 inline-flex min-h-11 items-center gap-2 rounded-md px-5">
        <Plus className="h-4 w-4" aria-hidden />
        <span className="text-xs">Novo documento</span>
      </Link>
      <ListaRegrasAdmin itens={itens} />
    </AdminShell>
  );
}
