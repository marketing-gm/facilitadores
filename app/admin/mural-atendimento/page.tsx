import type { Metadata } from "next";
import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { AdminShell } from "@/components/admin/shell";
import { NOME_CATEGORIA, type Categoria } from "@/config/mural-atendimento";
import { requireAdmin } from "@/lib/auth";
import { query } from "@/lib/db";

export const metadata: Metadata = { title: "Mural de Atendimento | Facilitadores Grupo Mota" };
export const dynamic = "force-dynamic";

type Linha = { id: string; categoria: Categoria; bu: string | null; vendedor: string; titulo: string; ativo: boolean; prints: number };

// Painel do Mural de Atendimento: lista de todos os atendimentos (inclusive os não publicados) e acesso à edição.
export default async function MuralAdminPage({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  await requireAdmin();
  const { ok, erro } = await searchParams;
  const itens = await query<Linha>(
    `select id, categoria, bu, vendedor, titulo, ativo, cardinality(imagens) as prints
     from mural_atendimentos order by categoria, position, created_at desc`,
  );
  const grupos = (["referencia", "evitar"] as const).map((c) => ({ c, itens: itens.filter((i) => i.categoria === c) }));

  return (
    <AdminShell titulo="Mural de Atendimento" descricao="Os melhores atendimentos do time, como exemplo, e os que mostram como não fazer. Aparece em Comercial › Mural de Atendimento." ok={ok} erro={erro}>
      <Link href="/admin/mural-atendimento/novo" className="accent-button ui-label mb-6 inline-flex min-h-11 items-center gap-2 rounded-md px-5">
        <Plus className="h-4 w-4" aria-hidden />
        <span className="text-xs">Novo atendimento</span>
      </Link>

      {itens.length === 0 && <p className="text-sm text-soft">Nenhum atendimento cadastrado ainda.</p>}

      <div className="space-y-8">
        {grupos.map(({ c, itens: lista }) =>
          lista.length === 0 ? null : (
            <section key={c}>
              <h2 className="eyebrow mb-3">{NOME_CATEGORIA[c]} ({lista.length})</h2>
              <ul className="space-y-2">
                {lista.map((i) => (
                  <li key={i.id}>
                    <Link href={`/admin/mural-atendimento/${i.id}`} className="group flex items-center gap-3 rounded-xl border border-line bg-surface p-3.5 transition-colors hover:border-line-active">
                      <span className="min-w-0 flex-1">
                        <span className="block break-words text-sm font-semibold text-ink">{i.titulo}</span>
                        <span className="mt-0.5 block text-xs text-soft">
                          {i.vendedor}{i.bu ? ` · ${i.bu}` : ""} · {i.prints} print{i.prints === 1 ? "" : "s"}
                          {!i.ativo && <span className="ml-2 rounded bg-surface-3 px-1.5 py-0.5 font-semibold text-muted">Não publicado</span>}
                        </span>
                      </span>
                      <Pencil className="h-4 w-4 flex-none text-accent-light" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ),
        )}
      </div>
    </AdminShell>
  );
}
