import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Pencil } from "lucide-react";
import { Markdown } from "@/components/regras/markdown";
import PaginaHtml from "@/components/regras/pagina-html";
import { SeloRisco, SeloStatus, SeloTipo } from "@/components/regras/selos";
import { hasSession } from "@/lib/auth";
import { getRegra } from "@/lib/data";
import { formatarData } from "@/lib/regras";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const regra = await getRegra((await params).id);
  return { title: `${regra?.titulo ?? "Documento"} | Regras e Processos | Facilitadores Grupo Mota` };
}

function Meta({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="min-w-0">
      <dt className="ui-label text-[11px] text-accent-light">{rotulo}</dt>
      <dd className="mt-0.5 break-words text-sm text-ink">{valor}</dd>
    </div>
  );
}

// Um documento de Regras e Processos: cabeçalho com tipo, risco, vigência e redator, depois o texto e/ou a página HTML.
export default async function RegraPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [regra, admin] = await Promise.all([getRegra(id), hasSession("admin")]);
  if (!regra) notFound();
  const temTexto = regra.conteudo_md.trim().length > 0;

  return (
    <main className="mx-auto w-full max-w-4xl px-4 pb-4 pt-8 sm:px-6 sm:pb-12">
      <nav className="mb-6 flex flex-wrap items-center gap-x-2 text-sm text-soft" aria-label="Você está em">
        <Link href="/" className="-my-2.5 py-2.5 transition-colors hover:text-foreground">Início</Link>
        <span aria-hidden className="text-muted">›</span>
        <Link href="/regras-e-processos" className="-my-2.5 py-2.5 transition-colors hover:text-foreground">Regras e Processos</Link>
        <span aria-hidden className="text-muted">›</span>
        <span className="min-w-0 truncate font-medium text-foreground">{regra.titulo}</span>
      </nav>

      <header className="mb-6 rounded-xl border border-line bg-surface p-4 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="text-4xl leading-none" aria-hidden>{regra.icone ?? "📄"}</span>
          <h1 className="min-w-0 break-words font-display text-2xl font-bold uppercase leading-tight tracking-tight text-ink sm:text-3xl">{regra.titulo}</h1>
        </div>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {regra.tipos.map((t) => <SeloTipo key={t} v={t} />)}
          <SeloRisco v={regra.risco} />
          <SeloStatus v={regra.status} />
        </div>
        <dl className="mt-5 grid gap-x-6 gap-y-3 sm:grid-cols-2">
          <Meta rotulo="Vigência" valor={formatarData(regra.vigencia)} />
          <Meta rotulo="Redator(a)" valor={regra.redatores.join(", ") || "—"} />
          <Meta rotulo="Área" valor={regra.areas.join(", ") || "—"} />
          <Meta rotulo="ID" valor={regra.numero ? `#${regra.numero}` : "—"} />
        </dl>
        {regra.alteracoes_recentes && (
          <div className="mt-4 rounded-lg border border-yellow-300/40 bg-yellow-300/10 p-3 text-sm text-ink">
            <strong className="ui-label mb-0.5 block text-[11px] text-yellow-300">Alterações recentes</strong>
            {regra.alteracoes_recentes}
          </div>
        )}
        {admin && (
          <Link href={`/admin/regras-e-processos/${regra.id}`} className="ghost-button ui-label mt-4 inline-flex min-h-10 items-center gap-2 rounded-md px-3">
            <Pencil className="h-4 w-4" aria-hidden />
            <span className="text-xs">Editar este documento</span>
          </Link>
        )}
      </header>

      <article className="space-y-6">
        {!temTexto && !regra.tem_html && <p className="rounded-xl border border-line bg-surface p-4 text-sm text-muted sm:p-6">Este documento ainda não tem conteúdo.</p>}
        {temTexto && (
          <div className="rounded-xl border border-line bg-surface p-4 sm:p-8">
            <Markdown>{regra.conteudo_md}</Markdown>
          </div>
        )}
        {regra.tem_html && <PaginaHtml id={regra.id} titulo={regra.titulo} versao={regra.updated_at} />}
      </article>

      <p className="mt-4 text-right text-xs text-muted">Atualizado em {formatarData(regra.updated_at.slice(0, 10), true)}</p>
    </main>
  );
}
