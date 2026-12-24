"use client";

import Link from "next/link";
import { Search, X } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { SeloRestrito, SeloRisco, SeloStatus } from "@/components/regras/selos";
import { formatarData, semAcento } from "@/lib/regras";

export type LinhaRegra = {
  id: string;
  numero: number | null;
  titulo: string;
  icone: string | null;
  areas: string[];
  risco: string | null;
  restrito: boolean;
  status: string;
  vigencia: string | null;
  tem_html: boolean;
};

/**
 * Lista do painel das Regras e Processos com barra de pesquisa. Filtra na hora, sem recarregar:
 * todas as palavras digitadas precisam aparecer no título, número, área, status, risco ou vigência.
 */
export default function ListaRegrasAdmin({ itens }: { itens: LinhaRegra[] }) {
  const [texto, setTexto] = useState("");
  const campoId = useId();

  const indexados = useMemo(
    () =>
      itens.map((d) => ({
        d,
        palheiro: semAcento(
          [
            d.titulo,
            d.numero ? `#${d.numero} ${d.numero}` : "",
            d.areas.join(" "),
            d.status,
            d.risco ?? "",
            d.restrito ? "restrito" : "",
            d.tem_html ? "html" : "",
            formatarData(d.vigencia, true),
          ].join(" "),
        ),
      })),
    [itens],
  );
  const termos = semAcento(texto).split(/\s+/).filter(Boolean);
  const achados = termos.length ? indexados.filter(({ palheiro }) => termos.every((t) => palheiro.includes(t))).map(({ d }) => d) : itens;

  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="eyebrow" aria-live="polite">
          {termos.length ? `Encontrados (${achados.length} de ${itens.length})` : `Cadastrados (${itens.length})`}
        </h2>
      </div>

      <div role="search" className="relative mb-4">
        <label htmlFor={campoId} className="sr-only">Pesquisar documentos cadastrados</label>
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden />
        <input
          id={campoId}
          type="search"
          value={texto}
          maxLength={80}
          autoComplete="off"
          enterKeyHint="search"
          placeholder="Pesquisar por título, número, área ou status"
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Escape") setTexto(""); }}
          className="min-h-12 w-full rounded-lg border border-line bg-surface py-2.5 pl-11 pr-11 text-base text-ink placeholder:text-muted focus:border-transparent focus:outline-none focus:ring-2 focus:ring-accent-light sm:text-sm"
        />
        {texto && (
          <button
            type="button"
            onClick={() => setTexto("")}
            aria-label="Limpar pesquisa"
            className="absolute right-1 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-md text-muted transition-colors hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        )}
      </div>

      {achados.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line-active px-4 py-8 text-center text-sm text-soft">
          Nenhum documento encontrado para “{texto.trim()}”.
        </p>
      ) : (
        <div className="space-y-2">
          {achados.map((d) => (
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
      )}
    </>
  );
}
