"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, Check, ChevronLeft, ChevronRight, ExternalLink, Star, X } from "lucide-react";
import { BUS_MURAL, NOME_CATEGORIA, urlPrint, type Categoria, type EntradaMural } from "@/config/mural-atendimento";

const MINIATURAS = 4;

const chip = (ativo: boolean) =>
  `inline-flex min-h-10 items-center rounded-full border px-4 text-sm font-medium transition-colors ${
    ativo ? "border-accent/60 bg-accent/15 text-accent-pale" : "border-line bg-surface text-soft hover:border-line-active hover:text-foreground"
  }`;

/** Estrelas da categoria: 5 cheias no exemplo, 1 cheia (e 4 vazias) no "como não fazer". */
function Estrelas({ cheias }: { cheias: number }) {
  return (
    <span className="inline-flex gap-0.5 text-[var(--metal-ouro)]" role="img" aria-label={`${cheias} ${cheias === 1 ? "estrela" : "estrelas"} de 5`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <Star key={i} className="h-4 w-4" fill={i < cheias ? "currentColor" : "none"} aria-hidden />
      ))}
    </span>
  );
}

export default function MuralExplorer({ entradas }: { entradas: EntradaMural[] }) {
  const [categoria, setCategoria] = useState<Categoria>("referencia");
  const [bu, setBu] = useState("");
  const [vendedor, setVendedor] = useState("");
  const [aberto, setAberto] = useState<{ entrada: EntradaMural; indice: number } | null>(null);

  const daCategoria = useMemo(() => entradas.filter((e) => e.categoria === categoria), [entradas, categoria]);
  const contagem: Record<Categoria, number> = {
    referencia: entradas.filter((e) => e.categoria === "referencia").length,
    evitar: entradas.filter((e) => e.categoria === "evitar").length,
  };
  const bus = BUS_MURAL.filter((b) => daCategoria.some((e) => e.bu === b));
  const vendedores = useMemo(() => [...new Set(daCategoria.map((e) => e.vendedor))].sort((a, b) => a.localeCompare(b, "pt-BR")), [daCategoria]);
  const filtradas = daCategoria.filter((e) => (!bu || e.bu === bu) && (!vendedor || e.vendedor === vendedor));

  function trocar(c: Categoria) {
    setCategoria(c);
    setBu("");
    setVendedor("");
  }

  return (
    <>
      <section aria-label="Como usar o mural" className="mb-6 rounded-2xl border border-line bg-surface p-4 sm:p-5">
        <p className="text-sm font-semibold text-ink">Use este mural para exemplos reais.</p>
        <ul className="mt-2 space-y-1.5 text-sm text-soft">
          <li className="flex items-start gap-2"><Star className="mt-0.5 h-4 w-4 flex-none text-[var(--metal-ouro)]" fill="currentColor" aria-hidden /><span><strong className="text-ink">5 estrelas:</strong> referência do que replicar.</span></li>
          <li className="flex items-start gap-2"><AlertTriangle className="mt-0.5 h-4 w-4 flex-none text-danger" aria-hidden /><span><strong className="text-ink">Como não fazer:</strong> erros para evitar.</span></li>
        </ul>
      </section>

      <div role="tablist" aria-label="Tipo de atendimento" className="mb-4 grid grid-cols-2 gap-2 sm:inline-grid sm:grid-cols-[repeat(2,minmax(0,16rem))]">
        {(["referencia", "evitar"] as const).map((c) => (
          <button
            key={c}
            type="button"
            role="tab"
            aria-selected={categoria === c}
            onClick={() => trocar(c)}
            className={`flex min-h-12 items-center justify-center gap-2 rounded-xl border px-3 text-sm font-semibold transition-colors ${
              categoria === c ? "border-accent/60 bg-accent/15 text-accent-pale" : "border-line bg-surface text-soft hover:border-line-active hover:text-foreground"
            }`}
          >
            {c === "referencia" ? <Star className="h-4 w-4 text-[var(--metal-ouro)]" fill="currentColor" aria-hidden /> : <AlertTriangle className="h-4 w-4 text-danger" aria-hidden />}
            {NOME_CATEGORIA[c]}
            <span className="text-xs font-medium text-muted">({contagem[c]})</span>
          </button>
        ))}
      </div>

      {(bus.length > 1 || vendedores.length > 1) && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {bus.length > 1 && (
            <>
              <button type="button" onClick={() => setBu("")} aria-pressed={!bu} className={chip(!bu)}>Todas as BUs</button>
              {bus.map((b) => <button key={b} type="button" onClick={() => setBu(b)} aria-pressed={bu === b} className={chip(bu === b)}>{b}</button>)}
            </>
          )}
          {vendedores.length > 1 && (
            <select value={vendedor} onChange={(e) => setVendedor(e.target.value)} aria-label="Filtrar por vendedor" className="min-h-10 rounded-full border border-line bg-surface px-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-accent-light">
              <option value="">Todos os vendedores</option>
              {vendedores.map((v) => <option key={v} value={v}>{v}</option>)}
            </select>
          )}
        </div>
      )}

      {filtradas.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line px-4 py-10 text-center text-sm text-soft">
          {daCategoria.length === 0 ? "Nenhum atendimento cadastrado nesta categoria ainda." : "Nenhum atendimento com esses filtros."}
        </p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {filtradas.map((e) => (
            <Cartao key={e.id} entrada={e} abrir={(indice) => setAberto({ entrada: e, indice })} />
          ))}
        </div>
      )}

      {aberto && <Visualizador entrada={aberto.entrada} inicio={aberto.indice} fechar={() => setAberto(null)} />}
    </>
  );
}

function Cartao({ entrada: e, abrir }: { entrada: EntradaMural; abrir: (indice: number) => void }) {
  const evitar = e.categoria === "evitar";
  const extras = e.imagens.length - MINIATURAS;
  return (
    <article className="flex min-w-0 flex-col gap-3 rounded-2xl border border-line bg-surface p-4 sm:p-5">
      <header>
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <Estrelas cheias={evitar ? 1 : 5} />
          {e.bu && <span className="rounded-full border border-line bg-surface-2 px-2.5 py-0.5 text-xs font-semibold text-soft">{e.bu}</span>}
        </div>
        <h2 className="break-words text-base font-bold leading-snug text-ink sm:text-lg">{e.titulo}</h2>
        <p className="mt-1 text-sm text-soft">
          Atendimento de <strong className="text-ink">{e.vendedor}</strong>
          {e.cliente && <span className="text-muted"> · cliente {e.cliente}</span>}
        </p>
      </header>

      {e.resumo && <p className="whitespace-pre-line break-words text-sm leading-relaxed text-soft">{e.resumo}</p>}

      {e.destaques.length > 0 && (
        <div>
          <p className="ui-label mb-1.5 text-xs text-muted">{evitar ? "O que evitar" : "O que replicar"}</p>
          <ul className="space-y-1.5">
            {e.destaques.map((d) => (
              <li key={d} className="flex items-start gap-2 text-sm text-ink">
                {evitar ? <X className="mt-0.5 h-4 w-4 flex-none text-danger" aria-hidden /> : <Check className="mt-0.5 h-4 w-4 flex-none text-accent-light" aria-hidden />}
                <span className="min-w-0 break-words">{d}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {e.imagens.length > 0 && (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {e.imagens.slice(0, MINIATURAS).map((id, i) => (
            <button
              key={id}
              type="button"
              onClick={() => abrir(i)}
              aria-label={`Abrir print ${i + 1} de ${e.imagens.length}: ${e.titulo}`}
              className="relative aspect-[3/4] overflow-hidden rounded-lg border border-line bg-surface-2 transition-colors hover:border-line-active focus-visible:outline-2 focus-visible:outline-accent-light"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={urlPrint(id)} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover object-top" />
              {i === MINIATURAS - 1 && extras > 0 && (
                <span className="absolute inset-0 grid place-items-center bg-black/60 text-lg font-bold text-white">+{extras}</span>
              )}
            </button>
          ))}
        </div>
      )}

      {e.link_url && (
        <a href={e.link_url} target="_blank" rel="noopener noreferrer" className="ghost-button mt-auto inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold">
          {e.link_rotulo || "Ver atendimento completo"}
          <ExternalLink className="h-4 w-4" aria-hidden />
        </a>
      )}
    </article>
  );
}

/** Tela cheia dos prints, com setas e teclado. Usa <dialog>: Esc fecha e o foco fica dentro. */
function Visualizador({ entrada, inicio, fechar }: { entrada: EntradaMural; inicio: number; fechar: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [i, setI] = useState(inicio);
  const total = entrada.imagens.length;
  const anterior = () => setI((x) => (x - 1 + total) % total);
  const proximo = () => setI((x) => (x + 1) % total);

  useEffect(() => {
    const dlg = ref.current;
    dlg?.showModal();
    const antes = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = antes;
      dlg?.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={fechar}
      onClick={(ev) => ev.target === ref.current && fechar()}
      onKeyDown={(ev) => {
        if (ev.key === "ArrowLeft") anterior();
        if (ev.key === "ArrowRight") proximo();
      }}
      aria-label={`Prints: ${entrada.titulo}`}
      className="m-auto h-[100dvh] max-h-none w-screen max-w-none bg-transparent p-0 backdrop:bg-black/85"
    >
      <div className="flex h-full flex-col items-center justify-center gap-3 p-3 sm:p-6" onClick={(ev) => ev.target === ev.currentTarget && fechar()}>
        <div className="flex w-full max-w-3xl items-center justify-between gap-3 text-sm text-white">
          <span className="min-w-0 truncate font-semibold">{entrada.titulo}</span>
          <span className="flex flex-none items-center gap-3">
            <span aria-live="polite">{i + 1} / {total}</span>
            <button type="button" onClick={fechar} aria-label="Fechar" className="grid h-11 w-11 place-items-center rounded-full bg-white/15 hover:bg-white/25"><X className="h-5 w-5" /></button>
          </span>
        </div>
        <div className="relative flex min-h-0 w-full max-w-3xl flex-1 items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={urlPrint(entrada.imagens[i])} alt={`Print ${i + 1} de ${total}: ${entrada.titulo}`} className="max-h-full max-w-full rounded-lg bg-white object-contain" />
          {total > 1 && (
            <>
              <button type="button" onClick={anterior} aria-label="Print anterior" className="absolute left-1 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-white hover:bg-black/80"><ChevronLeft className="h-6 w-6" /></button>
              <button type="button" onClick={proximo} aria-label="Próximo print" className="absolute right-1 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-white hover:bg-black/80"><ChevronRight className="h-6 w-6" /></button>
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
