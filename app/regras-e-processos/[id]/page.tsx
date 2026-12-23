import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Pencil } from "lucide-react";
import { CartaoRegra } from "@/components/regras/cartao-regra";
import CopiarLink from "@/components/regras/copiar-link";
import { Markdown } from "@/components/regras/markdown";
import PaginaHtml from "@/components/regras/pagina-html";
import { SeloRestrito, SeloRisco, SeloStatus, SeloTipo } from "@/components/regras/selos";
import { hasSession } from "@/lib/auth";
import { getRegra, getRegrasLista } from "@/lib/data";
import { formatarData, nomeArea, ordenarAreas, slugArea } from "@/lib/regras";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const regra = await getRegra((await params).id);
  return { title: `${regra?.titulo ?? "Documento"} | Regras e Processos | Facilitadores Grupo Mota` };
}

function Meta({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="min-w-0">
      <dt className="ui-label text-[11px] text-muted">{rotulo}</dt>
      <dd className="mt-0.5 break-words text-sm text-ink">{valor}</dd>
    </div>
  );
}

// Um documento de Regras e Processos, no formato de artigo: trilha, cabeçalho com tipo, risco e vigência,
// o texto, a página HTML (quando houver) e os outros documentos da mesma área.
export default async function RegraPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [regra, admin, lista] = await Promise.all([getRegra(id), hasSession("admin"), getRegrasLista()]);
  if (!regra) notFound();

  const temTexto = regra.conteudo_md.trim().length > 0;
  const areas = ordenarAreas(regra.areas);
  const area = areas[0];
  const relacionados = area ? lista.filter((d) => d.id !== regra.id && d.areas.includes(area)).slice(0, 4) : [];

  return (
    <main className="mx-auto w-full max-w-4xl px-4 pb-4 pt-8 sm:px-6 sm:pb-12">
      <nav className="mb-6 flex flex-wrap items-center gap-x-2 text-sm text-soft" aria-label="Você está em">
        <Link href="/" className="-my-2.5 py-2.5 transition-colors hover:text-foreground">Início</Link>
        <span aria-hidden className="text-muted">›</span>
        <Link href="/regras-e-processos" className="-my-2.5 py-2.5 transition-colors hover:text-foreground">Regras e Processos</Link>
        {area && (
          <>
            <span aria-hidden className="text-muted">›</span>
            <Link href={`/regras-e-processos/area/${slugArea(area)}`} className="-my-2.5 py-2.5 transition-colors hover:text-foreground">{nomeArea(area)}</Link>
          </>
        )}
      </nav>

      <article className="rounded-xl border border-line bg-surface">
        <header className={`p-4 sm:p-8 ${temTexto || !regra.tem_html ? "border-b border-line" : ""}`}>
          <p className="eyebrow">{areas.map(nomeArea).join(" · ") || "Regras e processos"}</p>
          <h1 className="mt-3 flex items-start gap-3 break-words font-display text-2xl font-bold uppercase leading-tight tracking-tight text-ink sm:text-3xl">
            {regra.icone && <span className="leading-tight" aria-hidden>{regra.icone}</span>}
            <span className="min-w-0">{regra.titulo}</span>
          </h1>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {regra.restrito && <SeloRestrito />}
            {regra.tipos.map((t) => <SeloTipo key={t} v={t} />)}
            <SeloRisco v={regra.risco} />
            <SeloStatus v={regra.status} />
          </div>
          <dl className="mt-5 grid gap-x-6 gap-y-3 sm:grid-cols-3">
            <Meta rotulo="Vigência" valor={formatarData(regra.vigencia)} />
            <Meta rotulo="Redator(a)" valor={regra.redatores.join(", ") || "—"} />
            <Meta rotulo="Identificação" valor={regra.numero ? `#${regra.numero}` : "—"} />
          </dl>
          {regra.alteracoes_recentes && (
            <div className="mt-4 rounded-lg border border-yellow-300/40 bg-yellow-300/10 p-3 text-sm text-ink">
              <strong className="ui-label mb-0.5 block text-[11px] text-yellow-300">Alterações recentes</strong>
              {regra.alteracoes_recentes}
            </div>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <CopiarLink />
            {admin && (
              <Link href={`/admin/regras-e-processos/${regra.id}`} className="ghost-button ui-label inline-flex min-h-10 items-center gap-2 rounded-md px-3">
                <Pencil className="h-4 w-4" aria-hidden />
                <span className="text-xs">Editar este documento</span>
              </Link>
            )}
            <span className="ml-auto text-xs text-muted">Atualizado em {formatarData(regra.updated_at.slice(0, 10), true)}</span>
          </div>
        </header>

        {(temTexto || !regra.tem_html) && (
          <div className="p-4 sm:p-8">
            {temTexto ? <Markdown>{regra.conteudo_md}</Markdown> : <p className="text-sm text-muted">Este documento ainda não tem conteúdo.</p>}
          </div>
        )}
      </article>

      {regra.tem_html && (
        <div className="mt-6">
          <PaginaHtml id={regra.id} titulo={regra.titulo} versao={regra.updated_at} />
        </div>
      )}

      {relacionados.length > 0 && area && (
        <aside className="mt-10" aria-labelledby="relacionados-titulo">
          <h2 id="relacionados-titulo" className="eyebrow mb-3">Outros documentos em {nomeArea(area)}</h2>
          <div className="grid gap-2">
            {relacionados.map((d) => <CartaoRegra key={d.id} doc={d} />)}
          </div>
        </aside>
      )}
    </main>
  );
}
