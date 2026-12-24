import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, EyeOff, Pencil } from "lucide-react";
import CopiarLink from "@/components/regras/copiar-link";
import IndicePagina from "@/components/regras/indice-pagina";
import { Markdown } from "@/components/regras/markdown";
import { Navegacao } from "@/components/regras/navegacao";
import PaginaHtml from "@/components/regras/pagina-html";
import { SeloRestrito, SeloRisco, SeloStatus, SeloTipo } from "@/components/regras/selos";
import { Trilha } from "@/components/regras/trilha";
import { hasSession } from "@/lib/auth";
import { getRegra, getRegrasLista } from "@/lib/data";
import { agruparPorArea, extrairTitulos, formatarData, nomeArea, ordenarAreas, slugArea } from "@/lib/regras";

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

// Um documento de Regras e Processos: menu lateral, cabeçalho com tipo, risco e vigência, a página HTML (quando houver),
// o texto com o índice "Nesta página" e a navegação para o documento anterior e o próximo da área.
export default async function RegraPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [regra, admin, lista] = await Promise.all([getRegra(id), hasSession("admin"), getRegrasLista()]);
  if (!regra) notFound();

  const areas = ordenarAreas(regra.areas);
  const area = areas[0];
  const grupos = agruparPorArea(lista);
  const itens = lista.map((d) => ({ id: d.id, titulo: d.titulo, areas: d.areas, icone: d.icone }));
  const daArea = area ? [...(grupos.find((g) => g.area === area)?.docs ?? [])].sort((a, b) => a.titulo.localeCompare(b.titulo, "pt-BR")) : [];
  const pos = daArea.findIndex((d) => d.id === regra.id);
  const anterior = pos > 0 ? daArea[pos - 1] : null;
  const proximo = pos >= 0 && pos < daArea.length - 1 ? daArea[pos + 1] : null;

  const temTexto = regra.conteudo_md.trim().length > 0;
  const mostrarTexto = temTexto && !regra.texto_oculto;
  const titulos = mostrarTexto && !regra.tem_html ? extrairTitulos(regra.conteudo_md) : [];
  const comIndice = titulos.length >= 3;
  const vazio = !mostrarTexto && !regra.tem_html;

  const conteudo = (
    <div className="min-w-0 space-y-6">
      {admin && temTexto && regra.texto_oculto && (
        <p className="flex items-start gap-2 rounded-lg border border-line bg-surface-2 p-3 text-xs text-soft">
          <EyeOff className="mt-0.5 h-4 w-4 flex-none" aria-hidden />
          O texto deste documento está escondido da equipe (serve só para a busca). Para mostrá-lo, desmarque “Esconder o texto” na edição.
        </p>
      )}
      {mostrarTexto && (
        <div className="rounded-xl border border-line bg-surface p-4 sm:p-8">
          <div className="max-w-3xl">
            <Markdown>{regra.conteudo_md}</Markdown>
          </div>
        </div>
      )}
      {regra.tem_html && <PaginaHtml id={regra.id} titulo={regra.titulo} versao={regra.updated_at} />}
      {vazio && <p className="rounded-xl border border-dashed border-line-active p-8 text-center text-sm text-muted">Este documento ainda não tem conteúdo.</p>}
    </div>
  );

  return (
    <main className="mx-auto w-full max-w-7xl px-4 pb-6 pt-6 sm:pb-12 sm:pt-8">
      <Trilha
        itens={[
          { rotulo: "Regras e Processos", href: "/regras-e-processos" },
          ...(area ? [{ rotulo: nomeArea(area), href: `/regras-e-processos/area/${slugArea(area)}` }] : []),
          { rotulo: regra.titulo },
        ]}
      />
      <div className="grid gap-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-10">
        <Navegacao grupos={grupos} itens={itens} area={area} docId={regra.id} />

        <div className="min-w-0">
          <header className="mb-6 border-b border-line pb-6">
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
            <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
              <Meta rotulo="Vigência" valor={formatarData(regra.vigencia)} />
              <Meta rotulo="Redator(a)" valor={regra.redatores.join(", ") || "—"} />
              <Meta rotulo="Identificação" valor={regra.numero ? `#${regra.numero}` : "—"} />
              <Meta rotulo="Atualizado em" valor={formatarData(regra.updated_at.slice(0, 10))} />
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
            </div>
          </header>

          {comIndice ? (
            <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_13.5rem]">
              {conteudo}
              <aside className="hidden xl:block">
                <div className="sticky top-24">
                  <IndicePagina titulos={titulos} />
                </div>
              </aside>
            </div>
          ) : (
            conteudo
          )}

          {(anterior || proximo) && (
            <nav aria-label="Outros documentos da área" className="mt-10 grid gap-3 border-t border-line pt-6 sm:grid-cols-2">
              {anterior ? (
                <Link href={`/regras-e-processos/${anterior.id}`} className="group flex min-w-0 flex-col gap-1 rounded-xl border border-line bg-surface p-4 transition-colors hover:border-line-active hover:bg-surface-2">
                  <span className="ui-label inline-flex items-center gap-1.5 text-[11px] text-muted"><ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Anterior</span>
                  <span className="break-words text-sm font-semibold text-ink group-hover:text-accent-light">{anterior.titulo}</span>
                </Link>
              ) : <span className="hidden sm:block" />}
              {proximo && (
                <Link href={`/regras-e-processos/${proximo.id}`} className="group flex min-w-0 flex-col gap-1 rounded-xl border border-line bg-surface p-4 text-left transition-colors hover:border-line-active hover:bg-surface-2 sm:items-end sm:text-right">
                  <span className="ui-label inline-flex items-center gap-1.5 text-[11px] text-muted">Próximo <ArrowRight className="h-3.5 w-3.5" aria-hidden /></span>
                  <span className="break-words text-sm font-semibold text-ink group-hover:text-accent-light">{proximo.titulo}</span>
                </Link>
              )}
            </nav>
          )}
        </div>
      </div>
    </main>
  );
}
