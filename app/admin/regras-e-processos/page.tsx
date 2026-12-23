import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { AdminShell } from "@/components/admin/shell";
import { SeloRestrito, SeloRisco, SeloStatus } from "@/components/regras/selos";
import { requireAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import { formatarData } from "@/lib/regras";

export const metadata: Metadata = { title: "Regras e Processos | Facilitadores Grupo Mota" };
export const dynamic = "force-dynamic";

type Linha = { id: string; numero: number | null; titulo: string; icone: string | null; areas: string[]; risco: string | null; restrito: boolean; status: string; vigencia: string | null; tem_html: boolean };

// Painel das Regras e Processos: lista com todos os documentos (inclusive rascunhos) e acesso à edição.
export default async function RegrasAdminPage({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  await requireAdmin();
  const { ok, erro } = await searchParams;
  const itens = await query<Linha>(
    `select id, numero, titulo, icone, areas, risco, restrito, status, vigencia::text as vigencia, (conteudo_html is not null and conteudo_html <> '') as tem_html
     from rp_documentos order by numero nulls last, titulo`,
  );

  return (
    <AdminShell titulo="Regras e Processos" descricao="Políticas, regras e processos da empresa. Aparece em Geral › Regras e Processos." ok={ok} erro={erro}>
      <Link href="/admin/regras-e-processos/novo" className="accent-button ui-label mb-6 inline-flex min-h-11 items-center gap-2 rounded-md px-5">
        <Plus className="h-4 w-4" aria-hidden />
        <span className="text-xs">Novo documento</span>
      </Link>
      <h2 className="eyebrow mb-3">Cadastrados ({itens.length})</h2>
      <div className="space-y-2">
        {itens.map((d) => (
          <Link
            key={d.id}
            href={`/admin/regras-e-processos/${d.id}`}
            className="flex min-h-14 items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3 transition-colors hover:border-line-active"
          >
            <span className="text-2xl" aria-hidden>{d.icone ?? "📄"}</span>
            <span className="min-w-0 flex-1">
              <span className="block break-words font-display text-sm font-bold uppercase tracking-tight text-ink sm:text-base">{d.titulo}</span>
              <span className="block truncate text-xs text-soft">
                {[d.numero ? `#${d.numero}` : null, d.areas.join(", "), `vigência ${formatarData(d.vigencia, true)}`, d.tem_html ? "com página HTML" : null].filter(Boolean).join(" · ")}
              </span>
            </span>
            <span className="hidden flex-none flex-wrap justify-end gap-1.5 sm:flex">
              {d.restrito && <SeloRestrito />}
              <SeloRisco v={d.risco} />
              <SeloStatus v={d.status} />
            </span>
            <span className="ui-label flex-none text-xs text-accent-light">Editar</span>
          </Link>
        ))}
      </div>
    </AdminShell>
  );
}
