import type { Metadata } from "next";
import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { AdminShell } from "@/components/admin/shell";
import { NOME_SECAO, SECOES, type Secao } from "@/config/cultura-squads";
import { requireAdmin } from "@/lib/auth";
import { query } from "@/lib/db";

export const metadata: Metadata = { title: "Cultura e Squads | Facilitadores Grupo Mota" };
export const dynamic = "force-dynamic";

type Linha = { id: string; secao: Secao; rotulo: string | null; titulo: string; imagem: string | null; video: string | null; link_url: string | null; ativo: boolean };

// Painel de Cultura e Squads: lista de todos os itens (inclusive os não publicados), por seção, e acesso à edição.
export default async function CulturaAdminPage({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  await requireAdmin();
  const { ok, erro } = await searchParams;
  const itens = await query<Linha>("select id, secao, rotulo, titulo, imagem, video, link_url, ativo from cultura_itens order by secao, position, created_at");

  return (
    <AdminShell titulo="Cultura e Squads" descricao="Squads, canções coletivas e arquivos da cultura (fotos e links de vídeo). Aparece em Comercial › Cultura e Squads. O ritual de acolhimento é texto fixo da página." ok={ok} erro={erro}>
      <Link href="/admin/cultura-squads/novo" className="accent-button ui-label mb-6 inline-flex min-h-11 items-center gap-2 rounded-md px-5">
        <Plus className="h-4 w-4" aria-hidden />
        <span className="text-xs">Novo item</span>
      </Link>

      {itens.length === 0 && <p className="text-sm text-soft">Nenhum item cadastrado ainda.</p>}

      <div className="space-y-8">
        {SECOES.map((s) => {
          const lista = itens.filter((i) => i.secao === s);
          if (!lista.length) return null;
          return (
            <section key={s}>
              <h2 className="eyebrow mb-3">{NOME_SECAO[s]} ({lista.length})</h2>
              <ul className="space-y-2">
                {lista.map((i) => (
                  <li key={i.id}>
                    <Link href={`/admin/cultura-squads/${i.id}`} className="group flex items-center gap-3 rounded-xl border border-line bg-surface p-3 transition-colors hover:border-line-active">
                      {i.imagem ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={`/regras-e-processos/arquivo/${i.imagem}`} alt="" loading="lazy" className="h-14 w-14 flex-none rounded-md border border-line object-cover" />
                      ) : (
                        <span className="grid h-14 w-14 flex-none place-items-center rounded-md border border-line bg-surface-2 text-xs text-muted">{i.link_url ? "vídeo" : "texto"}</span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block break-words text-sm font-semibold text-ink">{[i.rotulo, i.titulo].filter(Boolean).join(" · ") || (i.video || i.link_url ? "Vídeo sem legenda" : "Foto sem legenda")}</span>
                        {!i.ativo && <span className="mt-0.5 inline-block rounded bg-surface-3 px-1.5 py-0.5 text-xs font-semibold text-muted">Não publicado</span>}
                      </span>
                      <Pencil className="h-4 w-4 flex-none text-accent-light" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </AdminShell>
  );
}
