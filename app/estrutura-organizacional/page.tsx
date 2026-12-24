import type { Metadata } from "next";
import { ArrowDown, Check } from "lucide-react";
import { PageHeader } from "@/components/page-header";

// Aba Estrutura Organizacional (/estrutura-organizacional, grupo Geral): matriz de Unidades de Negócio x Áreas.
// Conteúdo fixo, escrito direto aqui. Para mudar quem atua em qual BU, edite BUS e AREAS abaixo.
export const metadata: Metadata = {
  title: "Estrutura Organizacional | Facilitadores Grupo Mota",
  description: "Quais áreas atuam em cada Unidade de Negócio (BU) do Grupo Mota.",
};

const BUS = ["Unicv Caruaru", "Colégio Cppem", "Cppem Concursos"] as const;

// Cada área lista, na ordem de BUS, se atua (true) ou não (false) na BU.
const AREAS: { nome: string; atua: [boolean, boolean, boolean] }[] = [
  { nome: "Comercial", atua: [true, true, true] },
  { nome: "Marketing", atua: [true, true, true] },
  { nome: "Pedagógico (Serviços Educacionais)", atua: [false, true, false] },
  { nome: "Administrativo & Financeiro", atua: [true, true, true] },
  { nome: "Pedagógico (Produtos Educacionais)", atua: [false, false, true] },
  { nome: "Tecnologia", atua: [false, true, true] },
];

// Esqueleto do Grupo Mota: cada BU com seu resumo e a sequência de ofertas, em ordem.
const ECOSSISTEMA: { nome: string; resumo: string; cor: string; itens: string[] }[] = [
  {
    nome: "Colégio Cppem",
    resumo: "Escola particular focada em concursos e empreendedorismo.",
    cor: "border-sky-400",
    itens: ["Turmas ensino fundamental", "Turmas ensino médio"],
  },
  {
    nome: "Cppem Concursos",
    resumo: "Curso preparatório para carreiras policiais.",
    cor: "border-emerald-400",
    itens: ["Turmas presenciais e Eventos", "Mentorias", "Materiais digitais e Cursos Online", "Materiais Físicos"],
  },
  {
    nome: "Unicv Caruaru",
    resumo: "Polo EAD da faculdade Unicv de Maringá.",
    cor: "border-[var(--metal-bronze)]",
    itens: ["Tecnólogos", "Pós-Graduações", "Bacharelado"],
  },
];

const celula = "h-16 rounded-md sm:h-20";

export default function EstruturaOrganizacionalPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 pb-4 pt-8 sm:px-6 sm:pb-12">
      <PageHeader
        crumb="Estrutura Organizacional"
        eyebrow="Geral · Grupo Mota"
        title={<>Estrutura <span className="text-accent-light">organizacional</span></>}
      />

      <p className="mb-5 max-w-2xl text-sm leading-relaxed text-soft sm:text-base">
        As Unidades de Negócio (BUs) geram a receita e dizem <strong className="font-semibold text-ink">o que</strong> deve ser feito. As áreas
        sustentam as BUs e dizem <strong className="font-semibold text-ink">como</strong> deve ser feito. A matriz mostra onde cada área atua.
      </p>

      <section aria-labelledby="titulo-ecossistema" className="mb-10">
        <h2 id="titulo-ecossistema" className="mb-4 font-display text-lg font-bold text-ink sm:text-xl">
          O ecossistema Grupo Mota
        </h2>

        <div className="mx-auto max-w-xs rounded-xl border border-line-active bg-surface-2 px-4 py-3 text-center">
          <p className="font-display text-base font-bold uppercase tracking-tight text-ink sm:text-lg">Grupo Mota</p>
          <p className="mt-0.5 text-xs text-soft sm:text-sm">Nome simbólico do ecossistema.</p>
        </div>

        <div className="relative">
          <div aria-hidden className="mx-auto h-6 w-px bg-line-active" />
          <div aria-hidden className="absolute left-[calc((100%-2rem)/6)] right-[calc((100%-2rem)/6)] top-6 hidden border-t border-line-active md:block" />
          <ul className="grid gap-6 md:grid-cols-3 md:gap-4">
            {ECOSSISTEMA.map((bu) => (
              <li key={bu.nome} className="relative flex flex-col items-center">
                <div aria-hidden className="hidden h-6 w-px bg-line-active md:block" />
                <div className={`w-full rounded-xl border-2 bg-surface px-3 py-3 text-center ${bu.cor}`}>
                  <h3 className="font-display text-base font-bold text-ink">{bu.nome}</h3>
                  <p className="mt-1 text-xs leading-snug text-soft sm:text-sm">{bu.resumo}</p>
                </div>
                <ol className="mt-1 flex w-full flex-col items-center">
                  {bu.itens.map((item) => (
                    <li key={item} className="flex w-full flex-col items-center">
                      <ArrowDown aria-hidden className="my-1 h-4 w-4 text-muted" />
                      <span className="w-full rounded-lg border border-line bg-surface-2 px-3 py-2 text-center text-sm font-medium text-ink">
                        {item}
                      </span>
                    </li>
                  ))}
                </ol>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <h2 className="mb-3 font-display text-lg font-bold text-ink sm:text-xl">BUs e áreas</h2>

      <ul className="mb-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-soft" aria-label="Legenda">
        <li className="flex items-center gap-2">
          <span aria-hidden className="grid h-5 w-9 place-items-center rounded bg-[color-mix(in_srgb,var(--accent-light)_32%,transparent)] text-ink">
            <Check className="h-3.5 w-3.5" />
          </span>
          Atua na BU
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden className="h-5 w-9 rounded border border-dashed border-line-active" />
          Não atua na BU
        </li>
      </ul>

      <div className="rounded-2xl border border-line bg-surface p-1.5 sm:p-3">
        <table className="w-full table-fixed border-separate border-spacing-1 text-center sm:border-spacing-1.5">
          <caption className="sr-only">Matriz de áreas por Unidade de Negócio</caption>
          <colgroup>
            <col className="hidden w-14 sm:table-column" />
            <col className="w-[34%] sm:w-[28%]" />
            <col />
            <col />
            <col />
          </colgroup>
          <thead>
            <tr>
              <td className="hidden border-0 p-0 sm:table-cell" />
              <td className="border-0 p-0" />
              <th
                colSpan={3}
                scope="colgroup"
                className="rounded-md border border-line bg-surface-2 px-2 py-3 font-normal sm:py-4"
              >
                <span className="block font-display text-sm font-bold uppercase tracking-tight text-ink sm:text-xl">Business Unit (BU)</span>
                <span className="mt-0.5 block text-[11px] leading-snug text-soft sm:text-sm">Gera receita e dita “o que” deve ser feito</span>
              </th>
            </tr>
            <tr>
              <td className="hidden border-0 p-0 sm:table-cell" />
              <td className="border-0 p-0" />
              {BUS.map((bu) => (
                <th
                  key={bu}
                  scope="col"
                  className="rounded-md border border-line bg-surface px-0.5 py-2.5 font-display text-[10px] font-bold leading-tight text-ink sm:px-2 sm:py-4 sm:text-base"
                >
                  {bu}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {AREAS.map((area, i) => (
              <tr key={area.nome}>
                {i === 0 && (
                  <th
                    rowSpan={AREAS.length}
                    scope="rowgroup"
                    className="hidden rounded-md border border-line bg-surface-2 p-1 font-normal sm:table-cell"
                  >
                    <span className="mx-auto flex h-full flex-col items-center justify-center gap-1 [writing-mode:vertical-rl] rotate-180">
                      <span className="font-display text-sm font-bold uppercase tracking-tight text-ink sm:text-lg">Áreas</span>
                      <span className="text-[10px] leading-tight text-soft sm:text-sm">Sustenta as BUs e dita “como” deve ser feito</span>
                    </span>
                  </th>
                )}
                <th
                  scope="row"
                  className="break-words rounded-md border border-line bg-surface px-1 py-2 text-[10px] font-bold leading-tight text-ink sm:px-3 sm:text-base"
                >
                  {area.nome}
                </th>
                {area.atua.map((atua, j) => (
                  <td
                    key={BUS[j]}
                    className={
                      atua
                        ? `${celula} bg-[color-mix(in_srgb,var(--accent-light)_32%,transparent)] p-0`
                        : `${celula} border border-dashed border-line-active p-0`
                    }
                  >
                    {atua ? (
                      <>
                        <Check className="mx-auto h-5 w-5 text-ink" aria-hidden />
                        <span className="sr-only">Atua</span>
                      </>
                    ) : (
                      <span className="sr-only">Não atua</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
