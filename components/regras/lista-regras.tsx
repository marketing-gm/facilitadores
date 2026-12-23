"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { inputClass } from "@/components/admin/input-class";
import { SeloRisco, SeloStatus, SeloTipo } from "@/components/regras/selos";
import { formatarData, ordenarAreas, RISCOS, STATUS, TIPOS, type RegraResumo } from "@/lib/regras";

// Lista de Regras e Processos, agrupada por área. A busca no texto é feita no servidor (ids em "achados");
// os filtros de área, tipo, risco e status valem na hora, no navegador.
export default function ListaRegras({ docs, busca, achados }: { docs: RegraResumo[]; busca: string; achados: string[] | null }) {
  const [area, setArea] = useState("");
  const [tipo, setTipo] = useState("");
  const [risco, setRisco] = useState("");
  const [status, setStatus] = useState("");

  const areas = useMemo(() => ordenarAreas(docs.flatMap((d) => d.areas)), [docs]);
  const filtrados = useMemo(() => {
    const ids = achados ? new Set(achados) : null;
    return docs.filter(
      (d) =>
        (!ids || ids.has(d.id)) &&
        (!area || d.areas.includes(area)) &&
        (!tipo || d.tipos.includes(tipo)) &&
        (!risco || d.risco === risco) &&
        (!status || d.status === status),
    );
  }, [docs, achados, area, tipo, risco, status]);

  const grupos = useMemo(() => {
    const mapa = new Map<string, RegraResumo[]>();
    for (const d of filtrados) for (const a of d.areas.length ? d.areas : ["SEM ÁREA"]) mapa.set(a, [...(mapa.get(a) ?? []), d]);
    const ordem = ordenarAreas([...mapa.keys()].filter((k) => k !== "SEM ÁREA"));
    if (mapa.has("SEM ÁREA")) ordem.push("SEM ÁREA");
    return ordem.map((a) => ({ area: a, docs: mapa.get(a)! }));
  }, [filtrados]);

  const filtrando = Boolean(area || tipo || risco || status);

  return (
    <>
      <form action="/regras-e-processos" role="search" className="mb-3 flex gap-2">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Buscar no texto dos documentos</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
          <input type="search" name="q" defaultValue={busca} maxLength={80} placeholder="Buscar no texto de todos os documentos…" className={`${inputClass} pl-9`} />
        </label>
        <button type="submit" className="accent-button ui-label inline-flex min-h-11 flex-none items-center rounded-md px-4">
          <span className="text-xs">Buscar</span>
        </button>
      </form>

      <div className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Filtro rotulo="Área" valor={area} onChange={setArea} vazio="Todas as áreas" opcoes={areas} />
        <Filtro rotulo="Tipo" valor={tipo} onChange={setTipo} vazio="Todos os tipos" opcoes={TIPOS} />
        <Filtro rotulo="Risco" valor={risco} onChange={setRisco} vazio="Todos os riscos" opcoes={RISCOS} />
        <Filtro rotulo="Status" valor={status} onChange={setStatus} vazio="Todos os status" opcoes={STATUS} />
      </div>

      <p className="mb-4 flex flex-wrap items-center gap-x-3 text-sm text-soft" aria-live="polite">
        <span>
          {filtrados.length} {filtrados.length === 1 ? "documento" : "documentos"}
          {busca && <> com “{busca}”</>}
        </span>
        {filtrando && (
          <button type="button" onClick={() => { setArea(""); setTipo(""); setRisco(""); setStatus(""); }} className="-my-2 py-2 text-accent-light underline underline-offset-2">
            Limpar filtros
          </button>
        )}
        {busca && (
          <Link href="/regras-e-processos" className="-my-2 py-2 text-accent-light underline underline-offset-2">
            Limpar busca
          </Link>
        )}
      </p>

      <div className="space-y-8">
        {grupos.map((g) => (
          <section key={g.area} aria-labelledby={`area-${g.area}`}>
            <h2 id={`area-${g.area}`} className="eyebrow mb-3">
              {g.area} <span className="text-muted">· {g.docs.length}</span>
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {g.docs.map((d) => (
                <Link
                  key={`${g.area}-${d.id}`}
                  href={`/regras-e-processos/${d.id}`}
                  className="group flex min-w-0 flex-col gap-3 rounded-xl border border-line bg-surface p-4 transition-all hover:-translate-y-0.5 hover:border-line-active"
                >
                  <span className="flex items-start gap-3">
                    <span className="text-2xl leading-7" aria-hidden>{d.icone ?? "📄"}</span>
                    <span className="min-w-0 break-words font-display text-base font-bold uppercase leading-snug tracking-tight text-ink group-hover:text-accent-light">
                      {d.titulo}
                    </span>
                  </span>
                  <span className="flex flex-wrap gap-1.5">
                    {d.tipos.map((t) => <SeloTipo key={t} v={t} />)}
                    <SeloRisco v={d.risco} />
                  </span>
                  <span className="mt-auto flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                    <SeloStatus v={d.status} />
                    <span>Vigência: {formatarData(d.vigencia, true)}</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
      {filtrados.length === 0 && <p className="text-sm text-muted">Nenhum documento encontrado.</p>}
    </>
  );
}

function Filtro({ rotulo, valor, onChange, vazio, opcoes }: { rotulo: string; valor: string; onChange: (v: string) => void; vazio: string; opcoes: readonly string[] }) {
  return (
    <label className="block min-w-0">
      <span className="sr-only">{rotulo}</span>
      <select value={valor} onChange={(e) => onChange(e.target.value)} className={inputClass}>
        <option value="">{vazio}</option>
        {opcoes.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  );
}
