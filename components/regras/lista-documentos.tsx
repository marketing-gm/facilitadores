"use client";

import { useMemo, useState } from "react";
import { inputClass } from "@/components/admin/input-class";
import { CartaoRegra, ListaCaixa } from "@/components/regras/cartao-regra";
import { RISCOS, STATUS, TIPOS, type RegraResumo } from "@/lib/regras";

/** Lista de documentos com filtros de tipo, risco e status (valem na hora, no navegador). */
export default function ListaDocumentos({ docs, mostrarArea = false }: { docs: RegraResumo[]; mostrarArea?: boolean }) {
  const [tipo, setTipo] = useState("");
  const [risco, setRisco] = useState("");
  const [status, setStatus] = useState("");

  const tipos = useMemo(() => TIPOS.filter((t) => docs.some((d) => d.tipos.includes(t))), [docs]);
  const riscos = useMemo(() => RISCOS.filter((r) => docs.some((d) => d.risco === r)), [docs]);
  const situacoes = useMemo(() => STATUS.filter((s) => docs.some((d) => d.status === s)), [docs]);

  const filtrados = useMemo(
    () => docs.filter((d) => (!tipo || d.tipos.includes(tipo)) && (!risco || d.risco === risco) && (!status || d.status === status)),
    [docs, tipo, risco, status],
  );
  const filtrando = Boolean(tipo || risco || status);
  // com poucos documentos, filtrar só atrapalha
  const comFiltros = docs.length > 5;

  return (
    <>
      {comFiltros && (
        <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
          <Filtro rotulo="Tipo" valor={tipo} onChange={setTipo} vazio="Todos os tipos" opcoes={tipos} />
          <Filtro rotulo="Risco" valor={risco} onChange={setRisco} vazio="Todos os riscos" opcoes={riscos} />
          <Filtro rotulo="Status" valor={status} onChange={setStatus} vazio="Todos os status" opcoes={situacoes} />
        </div>
      )}
      <p className="mb-3 flex flex-wrap items-center gap-x-3 text-sm text-soft" aria-live="polite">
        <span>
          {filtrados.length} {filtrados.length === 1 ? "documento" : "documentos"}
        </span>
        {filtrando && (
          <button type="button" onClick={() => { setTipo(""); setRisco(""); setStatus(""); }} className="-my-2 py-2 text-accent-light underline underline-offset-2">
            Limpar filtros
          </button>
        )}
      </p>
      {filtrados.length > 0 && (
        <ListaCaixa>
          {filtrados.map((d) => <CartaoRegra key={d.id} doc={d} mostrarArea={mostrarArea} />)}
        </ListaCaixa>
      )}
      {filtrados.length === 0 && <p className="rounded-lg border border-dashed border-line-active p-6 text-center text-sm text-muted">Nenhum documento encontrado.</p>}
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
