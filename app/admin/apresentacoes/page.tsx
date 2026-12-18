import type { Metadata } from "next";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { AdminShell } from "@/components/admin/shell";
import { formatarTamanho } from "@/lib/apresentacoes";
import { requireAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import { excluirApresentacao } from "./actions";
import FormApresentacao, { type ApresentacaoAdmin } from "./form-apresentacao";

export const metadata: Metadata = { title: "Apresentações | Facilitadores Grupo Mota" };
export const dynamic = "force-dynamic";

// Painel das Apresentações de produtos: cadastro por link e/ou arquivo HTML.
export default async function ApresentacoesAdminPage({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  await requireAdmin();
  const { ok, erro } = await searchParams;
  const itens = await query<ApresentacaoAdmin>(
    "select id, nome, descricao, url, ativo, position, arquivo_nome, arquivo_tamanho from apresentacoes order by position, nome",
  );

  const resumo = (a: ApresentacaoAdmin) =>
    [
      a.url && "Link",
      a.arquivo_nome && `Arquivo (${formatarTamanho(a.arquivo_tamanho ?? 0)})`,
      !a.url && !a.arquivo_nome && "Sem link nem arquivo: não aparece no site",
      !a.ativo && "oculto",
    ]
      .filter(Boolean)
      .join(" · ");

  return (
    <AdminShell titulo="Apresentações" descricao="Slides de produtos, por link público ou arquivo HTML. Aparece em Comercial › Apresentações." ok={ok} erro={erro}>
      <div className="space-y-8">
        <section aria-labelledby="nova">
          <h2 id="nova" className="eyebrow mb-3">Nova apresentação</h2>
          <div className="rounded-xl border border-line-active bg-accent/5 p-4 sm:p-5">
            <FormApresentacao />
          </div>
        </section>

        <section aria-labelledby="lista">
          <h2 id="lista" className="eyebrow mb-3">Cadastradas ({itens.length})</h2>
          <div className="space-y-3">
            {itens.length === 0 && <p className="text-sm text-muted">Nada cadastrado ainda.</p>}
            {itens.map((a) => (
              <details key={a.id} className="group rounded-xl border border-line bg-surface">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 sm:px-5 [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0">
                    <span className="block truncate font-display text-base font-bold uppercase tracking-tight text-ink">{a.nome}</span>
                    <span className="block truncate text-xs text-soft">{resumo(a)}</span>
                  </span>
                  <span className="ui-label flex-none text-xs text-accent-light group-open:hidden">Editar</span>
                  <span className="ui-label hidden flex-none text-xs text-accent-light group-open:inline">Fechar</span>
                </summary>
                <div className="space-y-4 border-t border-line p-4 sm:p-5">
                  <FormApresentacao item={a} />
                  <form action={excluirApresentacao} className="border-t border-line pt-4">
                    <input type="hidden" name="id" value={a.id} />
                    <ConfirmButton
                      formAction={excluirApresentacao}
                      message={`Excluir "${a.nome}" e o arquivo dela? Isso não pode ser desfeito.`}
                      className="ghost-button ui-label inline-flex min-h-11 items-center rounded-md px-4 text-danger"
                    >
                      <span className="text-xs">Excluir apresentação</span>
                    </ConfirmButton>
                  </form>
                </div>
              </details>
            ))}
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
