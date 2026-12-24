"use client";

import Link from "next/link";
import { ChevronRight, Search } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { nomeArea, ordenarAreas, semAcento } from "@/lib/regras";

export type ItemBusca = { id: string; titulo: string; areas: string[]; icone: string | null };

const MAX = 8;

/**
 * Campo de busca da página inicial: enquanto se digita, sugere documentos pelo título e pela área.
 * Enter (ou o botão) pesquisa no texto de todos os documentos, no servidor.
 */
export default function BuscaRegras({ itens, busca, variante = "grande" }: { itens: ItemBusca[]; busca: string; variante?: "grande" | "compacta" }) {
  const compacta = variante === "compacta";
  const [texto, setTexto] = useState(busca);
  const [digitou, setDigitou] = useState(false);
  const listaId = useId();

  const indexados = useMemo(() => itens.map((i) => ({ i, palheiro: semAcento(`${i.titulo} ${i.areas.join(" ")}`) })), [itens]);
  const termos = semAcento(texto).split(/\s+/).filter(Boolean);
  const abertos = digitou && termos.length > 0;
  const achados = abertos ? indexados.filter(({ palheiro }) => termos.every((t) => palheiro.includes(t))).map(({ i }) => i) : [];

  return (
    <form action="/regras-e-processos" role="search" className="relative">
      <div className={`flex gap-2 ${compacta ? "" : "flex-col sm:flex-row"}`}>
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Pesquisar documentos</span>
          <Search className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted ${compacta ? "left-3 h-4 w-4" : "left-3.5 h-5 w-5"}`} aria-hidden />
          <input
            type="search"
            name="q"
            value={texto}
            maxLength={80}
            autoComplete="off"
            enterKeyHint="search"
            placeholder={compacta ? "Pesquisar documentos" : "Pesquise por documento, assunto ou palavra do texto"}
            aria-controls={listaId}
            onChange={(e) => { setTexto(e.target.value); setDigitou(true); }}
            onKeyDown={(e) => { if (e.key === "Escape") { setTexto(""); setDigitou(false); } }}
            className={`w-full rounded-lg border border-line bg-surface text-ink placeholder:text-muted focus:border-transparent focus:outline-none focus:ring-2 focus:ring-accent-light ${compacta ? "min-h-11 py-2 pl-9 pr-3 text-base sm:text-sm" : "min-h-12 py-2.5 pl-11 pr-3 text-base font-medium sm:text-sm"}`}
          />
        </label>
        <button type="submit" className={`accent-button ui-label inline-flex min-h-12 flex-none items-center justify-center rounded-lg px-5 ${compacta ? "sr-only" : ""}`}>
          <span className="text-xs">Buscar</span>
        </button>
      </div>

      {abertos && (
        <div id={listaId} aria-live="polite" className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-lg border border-line-active bg-surface shadow-2xl shadow-black/30">
          {achados.length > 0 && (
            <ul className="max-h-[min(24rem,60vh)] overflow-y-auto p-1.5">
              {achados.slice(0, MAX).map((d) => (
                <li key={d.id}>
                  <Link
                    href={`/regras-e-processos/${d.id}`}
                    className="flex items-center justify-between gap-3 rounded-md px-3 py-2.5 text-soft transition-colors hover:bg-surface-2 hover:text-ink focus-visible:bg-surface-2"
                  >
                    <span className="min-w-0">
                      <span className="ui-label block truncate text-[11px] text-muted">{ordenarAreas(d.areas).map(nomeArea).join(" · ") || "Sem área"}</span>
                      <span className="block break-words text-sm font-semibold text-ink">{d.titulo}</span>
                    </span>
                    <ChevronRight className="h-4 w-4 flex-none text-muted" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {achados.length === 0 && <p className="px-4 py-3 text-sm text-muted">Nenhum título encontrado para “{texto.trim()}”.</p>}
          <button type="submit" className="flex w-full items-center gap-2 border-t border-line px-4 py-3 text-left text-sm text-accent-light transition-colors hover:bg-surface-2">
            <Search className="h-4 w-4 flex-none" aria-hidden />
            <span className="min-w-0 break-words">Pesquisar “{texto.trim()}” no texto de todos os documentos</span>
          </button>
        </div>
      )}
    </form>
  );
}
