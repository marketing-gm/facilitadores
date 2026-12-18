import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ArrowUpRight, ChevronDown, MessageCircle } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { PageHeader } from "@/components/page-header";
import { PROGRAMAS, type Nivel, type Programa } from "@/config/indicacoes";
import { getMensagensIndicacao } from "@/lib/data";
import { Abas } from "./abas";
import { Mensagem } from "./mensagem";

// Plano de Indicação (/indicacoes, grupos Comercial e Marketing). Conteúdo em config/indicacoes.ts;
// só a mensagem pronta é editada pelo painel (/admin/indicacoes).
export const metadata: Metadata = {
  title: "Plano de Indicação | Facilitadores Grupo Mota",
  description: "Premiações, regras e mensagem pronta dos programas de indicação.",
};

export const dynamic = "force-dynamic";

const METAL: Record<Nivel["nome"], string> = { Bronze: "var(--metal-bronze)", Prata: "var(--metal-prata)", Ouro: "var(--metal-ouro)" };
const painel = "rounded-xl border border-line bg-surface p-4 sm:p-5";

/** **trecho** vira negrito. */
const negrito = (texto: string) =>
  texto.split("**").map((p, i) => (i % 2 ? <strong key={i} className="font-semibold text-ink">{p}</strong> : p));

function Titulo({ children, apoio }: { children: ReactNode; apoio?: string }) {
  return (
    <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
      <h3 className="font-display text-base font-bold uppercase tracking-tight text-ink">{children}</h3>
      {apoio && <span className="text-xs text-muted">{apoio}</span>}
    </div>
  );
}

function Bloco({ programa: p, mensagem }: { programa: Programa; mensagem: string }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Programa de indicação</p>
          <h2 className="mt-1 font-display text-2xl font-bold uppercase tracking-tight text-ink">{p.nome}</h2>
          <p className="text-sm text-soft">{p.resumo}</p>
        </div>
        <div className="flex flex-col gap-2 min-[420px]:flex-row">
          <a href={`#mensagem-${p.slug}`} className="ghost-button ui-label inline-flex min-h-11 items-center justify-center min-[420px]:flex-1 gap-2 rounded-md px-4 text-xs sm:flex-none">
            <MessageCircle aria-hidden className="h-4 w-4" />
            <span className="text-xs">Mensagem pronta</span>
          </a>
          <a href={p.link} target="_blank" rel="noopener noreferrer" className="accent-button ui-label inline-flex min-h-11 items-center justify-center min-[420px]:flex-1 gap-2 rounded-md px-4 text-xs sm:flex-none">
            <span className="text-xs">Acessar programa</span>
            <ArrowUpRight aria-label="abre em nova aba" className="h-4 w-4" />
          </a>
        </div>
      </div>

      <section className={painel}>
        <Titulo apoio="Níveis de premiação">Para quem indica</Titulo>
        <ul className="grid gap-2.5 sm:grid-cols-3">
          {p.niveis.map((n) => (
            <li key={n.nome} className="rounded-lg border border-line bg-surface-2 p-3.5" style={{ borderTop: `3px solid ${METAL[n.nome]}` }}>
              <span className="ui-label text-[11px]" style={{ color: METAL[n.nome] }}>{n.nome}</span>
              <p className="mt-2 flex items-center gap-2">
                <b className="font-display text-3xl leading-none text-ink">{n.quantidade}</b>
                <span className="text-xs leading-tight text-soft">{n.legenda}</span>
              </p>
              <p className="mt-3 border-t border-line pt-3 text-sm font-semibold text-ink">{n.premio}</p>
            </li>
          ))}
        </ul>
        {p.notaNiveis && (
          <p className="mt-3 rounded-lg bg-accent/10 px-3.5 py-3 text-sm text-ink-soft">
            <strong className="font-semibold text-accent-pale">{p.notaNiveis.destaque}</strong> {p.notaNiveis.texto}
          </p>
        )}
      </section>

      <section className="rounded-xl border border-line-active bg-accent/10 p-4 sm:p-5">
        <p className="eyebrow">Benefício direto</p>
        <h3 className="mt-1 font-display text-base font-bold uppercase tracking-tight text-ink">Para quem foi indicado</h3>
        {p.indicado.map((i) => (
          <p key={i.destaque} className="mt-2 text-sm text-ink-soft">
            <strong className="text-lg font-bold text-accent-pale">{i.destaque}</strong> {i.texto}
          </p>
        ))}
      </section>

      <section className={painel}>
        <Titulo apoio="Da indicação ao benefício">Fluxo operacional</Titulo>
        <ol className="grid gap-4 min-[420px]:grid-cols-2 md:grid-cols-4">
          {p.fluxo.map((f, i) => (
            <li key={f.titulo}>
              <span className="inline-grid h-8 w-8 place-items-center rounded-md bg-accent/15 text-xs font-bold text-accent-light">{String(i + 1).padStart(2, "0")}</span>
              <h4 className="mt-2 text-sm font-semibold text-ink">{f.titulo}</h4>
              <p className="text-sm text-soft">{f.texto}</p>
            </li>
          ))}
        </ol>
      </section>

      <div className="grid items-start gap-4 md:grid-cols-2">
        <section className={painel}>
          <Titulo>Regras de elegibilidade</Titulo>
          {p.produtos && (
            <p className="mb-3 text-sm text-soft">
              <strong className="font-semibold text-ink">Produtos elegíveis:</strong> {p.produtos}
            </p>
          )}
          <ul className="list-disc space-y-2 pl-4 text-sm text-ink-soft marker:text-accent">
            {p.regras.map((r) => (
              <li key={r}>{negrito(r)}</li>
            ))}
          </ul>
        </section>

        <section className={painel}>
          <Titulo>Entrega e premiação</Titulo>
          <p className="text-sm text-ink-soft">
            {p.entrega.destaque && <strong className="font-semibold text-ink">{p.entrega.destaque} </strong>}
            {p.entrega.texto}
          </p>
          {p.entrega.observacao && <p className="mt-2 text-xs text-muted">{p.entrega.observacao}</p>}
          {p.checklist && (
            <details className="group mt-3">
              <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between gap-2 text-sm font-semibold text-accent-light [&::-webkit-details-marker]:hidden">
                {p.checklist.titulo}
                <ChevronDown aria-hidden className="h-4 w-4 flex-none transition-transform group-open:rotate-180" />
              </summary>
              {p.checklist.blocos.map((b) => (
                <div key={b.titulo} className="mt-2">
                  <h4 className="text-sm font-semibold text-ink">{b.titulo}</h4>
                  <ul className="mt-1 list-disc space-y-1 pl-4 text-sm text-ink-soft marker:text-accent">
                    {b.itens.map((i) => (
                      <li key={i}>{negrito(i)}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </details>
          )}
        </section>
      </div>

      <section id={`mensagem-${p.slug}`} className={`${painel} scroll-mt-24`}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-base font-bold uppercase tracking-tight text-ink">Mensagem pronta para WhatsApp</h3>
          <CopyButton value={mensagem} label="Copiar mensagem" />
        </div>
        <Mensagem texto={mensagem} />
      </section>
    </div>
  );
}

export default async function IndicacoesPage() {
  const mensagens = await getMensagensIndicacao();
  return (
    <main className="mx-auto w-full max-w-4xl px-4 pb-4 pt-8 sm:px-6 sm:pb-12">
      <PageHeader
        crumb="Plano de Indicação"
        eyebrow="Comercial e Marketing · Grupo Mota"
        title={<>Central <span className="text-accent-light">de indicações</span></>}
      />
      <Abas abas={PROGRAMAS.map((p) => ({ slug: p.slug, nome: p.nome, curto: p.curto, conteudo: <Bloco programa={p} mensagem={mensagens[p.slug]} /> }))} />
      <p className="mt-6 text-center text-xs text-muted">Guia de consulta da equipe · Consulta interna · Programas de indicação</p>
    </main>
  );
}
