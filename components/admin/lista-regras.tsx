"use client";

import Link from "next/link";
import { Search, Trash2, X } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { excluirDocumento } from "@/app/admin/regras-e-processos/actions";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { inputClass } from "@/components/admin/input-class";
import { SeloRestrito, SeloRisco, SeloStatus } from "@/components/regras/selos";
import { formatarData, ordenarAreas, RISCOS, SEM_AREA, semAcento, STATUS, TIPOS } from "@/lib/regras";

export type LinhaRegra = {
  id: string;
  numero: number | null;
  titulo: string;
  icone: string | null;
  areas: string[];
  tipos: string[];
  risco: string | null;
  restrito: boolean;
  status: string;
  vigencia: string | null;
  tem_html: boolean;
};

type Filtros = { area: string; tipo: string; status: string; risco: string; acesso: string; formato: string };
const SEM_FILTROS: Filtros = { area: "", tipo: "", status: "", risco: "", acesso: "", formato: "" };

/**
 * Lista do painel das Regras e Processos com pesquisa, filtros e exclusão. Filtra na hora, sem recarregar:
 * todas as palavras digitadas precisam aparecer no título, número, área, status, risco ou vigência,
 * e o documento ainda precisa passar por todos os filtros escolhidos. Excluir pede confirmação.
 */
export default function ListaRegrasAdmin({ itens }: { itens: LinhaRegra[] }) {
  const [texto, setTexto] = useState("");
  const [filtros, setFiltros] = useState<Filtros>(SEM_FILTROS);
  const campoId = useId();
  const mudar = (campo: keyof Filtros) => (e: React.ChangeEvent<HTMLSelectElement>) => setFiltros((f) => ({ ...f, [campo]: e.target.value }));
  const areasDisponiveis = useMemo(() => {
    const todas = ordenarAreas(itens.flatMap((d) => d.areas));
    return itens.some((d) => d.areas.length === 0) ? [...todas, SEM_AREA] : todas;
  }, [itens]);
  const filtrosAtivos = Object.values(filtros).filter(Boolean).length;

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
  const passaFiltros = (d: LinhaRegra) =>
    (!filtros.area || (filtros.area === SEM_AREA ? d.areas.length === 0 : d.areas.includes(filtros.area))) &&
    (!filtros.tipo || d.tipos.includes(filtros.tipo)) &&
    (!filtros.status || d.status === filtros.status) &&
    (!filtros.risco || (filtros.risco === "sem" ? !d.risco : d.risco === filtros.risco)) &&
    (!filtros.acesso || (filtros.acesso === "restrito" ? d.restrito : !d.restrito)) &&
    (!filtros.formato || (filtros.formato === "html" ? d.tem_html : !d.tem_html));
  const achados = indexados
    .filter(({ d, palheiro }) => passaFiltros(d) && termos.every((t) => palheiro.includes(t)))
    .map(({ d }) => d);
  const filtrando = termos.length > 0 || filtrosAtivos > 0;

  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="eyebrow" aria-live="polite">
          {filtrando ? `Encontrados (${achados.length} de ${itens.length})` : `Cadastrados (${itens.length})`}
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

      <fieldset className="mb-5 rounded-xl border border-line bg-surface p-3">
        <legend className="eyebrow px-1">Filtros</legend>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Filtro rotulo="Área" valor={filtros.area} onChange={mudar("area")} opcoes={areasDisponiveis.map((a) => [a, a])} />
          <Filtro rotulo="Tipo" valor={filtros.tipo} onChange={mudar("tipo")} opcoes={TIPOS.map((t) => [t, t])} />
          <Filtro rotulo="Status" valor={filtros.status} onChange={mudar("status")} opcoes={STATUS.map((t) => [t, t])} />
          <Filtro rotulo="Risco" valor={filtros.risco} onChange={mudar("risco")} opcoes={[...RISCOS.map((t): [string, string] => [t, t]), ["sem", "Sem risco definido"]]} />
          <Filtro rotulo="Acesso" valor={filtros.acesso} onChange={mudar("acesso")} opcoes={[["restrito", "Só restritos"], ["livre", "Sem restrição"]]} />
          <Filtro rotulo="Formato" valor={filtros.formato} onChange={mudar("formato")} opcoes={[["html", "Com página HTML"], ["texto", "Só texto"]]} />
        </div>
        {filtrosAtivos > 0 && (
          <button type="button" onClick={() => setFiltros(SEM_FILTROS)} className="ghost-button ui-label mt-3 inline-flex min-h-10 items-center gap-2 rounded-md px-3">
            <X className="h-4 w-4" aria-hidden />
            <span className="text-xs">Limpar filtros ({filtrosAtivos})</span>
          </button>
        )}
      </fieldset>

      {achados.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line-active px-4 py-8 text-center text-sm text-soft">
          {texto.trim() ? `Nenhum documento encontrado para “${texto.trim()}” com esses filtros.` : "Nenhum documento com esses filtros."}
        </p>
      ) : (
        <div className="space-y-2">
          {achados.map((d) => (
            <div key={d.id} className="flex items-stretch gap-2">
              <Link
                href={`/admin/regras-e-processos/${d.id}`}
                className="flex min-h-14 min-w-0 flex-1 items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3 transition-colors hover:border-line-active"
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
              <form className="flex-none">
                <input type="hidden" name="id" value={d.id} />
                <ConfirmButton
                  formAction={excluirDocumento}
                  message={`Excluir ${d.numero ? `#${d.numero} ` : ""}"${d.titulo}"?\n\nO documento será apagado de vez e isso não pode ser desfeito.`}
                  className="grid h-full min-h-14 w-12 place-items-center rounded-xl border border-line bg-surface text-danger transition-colors hover:border-danger"
                >
                  <Trash2 className="h-4 w-4" aria-hidden />
                  <span className="sr-only">Excluir {d.titulo}</span>
                </ConfirmButton>
              </form>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

function Filtro({ rotulo, valor, onChange, opcoes }: { rotulo: string; valor: string; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void; opcoes: [string, string][] }) {
  return (
    <label className="block">
      <span className="ui-label mb-1 block text-xs text-soft">{rotulo}</span>
      <select value={valor} onChange={onChange} className={inputClass}>
        <option value="">Todos</option>
        {opcoes.map(([v, nome]) => <option key={v} value={v}>{nome}</option>)}
      </select>
    </label>
  );
}
