import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";

// Aba Organograma (/organograma, grupo Geral): cargos do Grupo Mota por área, em camadas
// (Governança, Estratégica, Tática e Operacional). Conteúdo fixo, escrito direto aqui.
// Para mudar um cargo, edite ORGANOGRAMA abaixo. Fonte: diagrama ORGANOGRAMA.drawio.
export const metadata: Metadata = {
  title: "Organograma | Facilitadores Grupo Mota",
  description: "Organograma do Grupo Mota: cargos de cada área, da governança à operação.",
};

// hc = headcount (colaborador) · ext = prestador de serviço, terceirizado ou empresa · ia = IA/automação
type Tipo = "hc" | "ext" | "ia";
type No = {
  nome: string;
  tipo?: Tipo;
  /** Vaga em aberto (GAP) */
  gap?: boolean;
  /** Quem se reporta a este cargo */
  abaixo?: No[];
};
type Area = {
  nome: string;
  /** Cargos de topo da área (camada estratégica); o que vem abaixo é tático e operacional. */
  topo: No[];
};

const CEO: No = { nome: "CEO" };

const CRO = (): No => ({ nome: "CRO / Dir. Receita", gap: true });

const ORGANOGRAMA: Area[] = [
  {
    nome: "Comercial",
    topo: [
      {
        ...CRO(),
        abaixo: [
          {
            nome: "Coord. Vendas",
            abaixo: [
              { nome: "Equipe Vendedores (Squad 1)" },
              { nome: "Equipe Vendedores (Squad 2)" },
              { nome: "Suporte Squad 1" },
              { nome: "Suporte Squad 2", gap: true },
            ],
          },
        ],
      },
    ],
  },
  {
    nome: "Marketing",
    topo: [
      {
        ...CRO(),
        abaixo: [
          {
            nome: "Coord. Mkt",
            abaixo: [
              { nome: "Gestor de Tráfego" },
              { nome: "Analista de CRM", gap: true },
              { nome: "Equipe Social Media" },
              {
                nome: "Gestor de YouTube",
                gap: true,
                abaixo: [
                  { nome: "Editor de Vídeo", tipo: "ia" },
                  { nome: "Designer", tipo: "ia" },
                ],
              },
              { nome: "Áudio Visual (terceirizado sob demanda)", tipo: "ext" },
            ],
          },
        ],
      },
    ],
  },
  {
    nome: "Operações",
    topo: [{ nome: "COO", abaixo: [{ nome: "Assistente Operacional", gap: true }] }],
  },
  {
    nome: "Tecnologia",
    topo: [
      {
        nome: "CTO",
        abaixo: [
          { nome: "Dev Full Stack" },
          { nome: "Software House (parceira terceirizada)", tipo: "ext" },
          { nome: "Técnicos de TI (parceiro terceirizado)", tipo: "ext" },
        ],
      },
    ],
  },
  {
    nome: "Financeiro",
    topo: [
      {
        nome: "Dir. / Analista Fin.",
        gap: true,
        abaixo: [
          { nome: "Contas a Pagar / Notas Fiscais" },
          { nome: "Consultoria Tributária (parceira terceirizada)", tipo: "ext" },
          { nome: "Escritório de Contabilidade (parceira terceirizada)", tipo: "ext" },
        ],
      },
    ],
  },
  {
    nome: "Pessoas",
    topo: [{ nome: "Dir. / Analista RH", gap: true }],
  },
  {
    nome: "Pedagógico",
    topo: [
      {
        nome: "Coord. Pedagógico (Colégio)",
        abaixo: [
          { nome: "Secretária" },
          {
            nome: "Aux. Pedagógico",
            abaixo: [
              { nome: "Monitor de Corredores", abaixo: [{ nome: "Xerifes de sala", tipo: "ext" }] },
              { nome: "Equipe Professores (Colégio)", tipo: "ext" },
            ],
          },
        ],
      },
      {
        nome: "Coord. Pedagógico (Concursos)",
        abaixo: [
          { nome: "Aux. Pedagógico", abaixo: [{ nome: "Monitor de Sala", tipo: "ext" }] },
          { nome: "Equipe Professores (Concursos)", tipo: "ext", gap: true },
        ],
      },
    ],
  },
];

const CAMADAS = ["Estratégica", "Tática", "Operacional"] as const;

const estiloTipo: Record<Tipo, string> = {
  hc: "border-line bg-[color-mix(in_srgb,var(--accent-light)_16%,var(--surface))]",
  ext: "border-dashed border-emerald-400/70 bg-[color-mix(in_srgb,var(--color-emerald-400)_14%,var(--surface))]",
  ia: "border-violet-400/70 bg-[color-mix(in_srgb,var(--color-violet-400)_16%,var(--surface))]",
};

function Gap() {
  return (
    <>
      <span aria-hidden title="Vaga em aberto (GAP)" className="inline-block h-3 w-3 shrink-0 rotate-45 rounded-[2px] bg-[var(--metal-ouro)]" />
      <span className="sr-only">Vaga em aberto (GAP)</span>
    </>
  );
}

function Cartao({ no, camada }: { no: No; camada: string }) {
  return (
    <div className={`min-w-0 rounded-lg border px-3 py-2 ${estiloTipo[no.tipo ?? "hc"]}`}>
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">{camada}</p>
      <p className="mt-0.5 flex items-start justify-between gap-2 break-words text-sm font-semibold leading-snug text-ink">
        <span className="min-w-0">{no.nome}</span>
        {no.gap && <Gap />}
      </p>
    </div>
  );
}

function Arvore({ nos, nivel }: { nos: No[]; nivel: number }) {
  return (
    <ul className={nivel === 0 ? "space-y-3" : "ml-3 mt-2 space-y-2 border-l border-line pl-3"}>
      {nos.map((no) => (
        <li
          key={no.nome}
          className={nivel === 0 ? "" : "relative before:absolute before:-left-3 before:top-6 before:h-px before:w-3 before:bg-line"}
        >
          <Cartao no={no} camada={CAMADAS[Math.min(nivel, CAMADAS.length - 1)]} />
          {no.abaixo && <Arvore nos={no.abaixo} nivel={nivel + 1} />}
        </li>
      ))}
    </ul>
  );
}

const LEGENDA: { rotulo: string; marca: React.ReactNode }[] = [
  { rotulo: "Colaborador (headcount)", marca: <span aria-hidden className={`h-5 w-9 rounded border ${estiloTipo.hc}`} /> },
  { rotulo: "Prestador de serviço, terceirizado ou empresa", marca: <span aria-hidden className={`h-5 w-9 rounded border ${estiloTipo.ext}`} /> },
  { rotulo: "IA / automação", marca: <span aria-hidden className={`h-5 w-9 rounded border ${estiloTipo.ia}`} /> },
  { rotulo: "Vaga em aberto (GAP)", marca: <span aria-hidden className="mx-3 h-3 w-3 rotate-45 rounded-[2px] bg-[var(--metal-ouro)]" /> },
];

export default function OrganogramaPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-4 pt-8 sm:px-6 sm:pb-12">
      <PageHeader
        crumb="Organograma"
        eyebrow="Geral · Grupo Mota"
        title={<>Organo<span className="text-accent-light">grama</span></>}
      />

      <p className="mb-5 max-w-2xl text-sm leading-relaxed text-soft sm:text-base">
        Os cargos de cada área, em camadas: <strong className="font-semibold text-ink">governança</strong>,{" "}
        <strong className="font-semibold text-ink">estratégica</strong>, <strong className="font-semibold text-ink">tática</strong> e{" "}
        <strong className="font-semibold text-ink">operacional</strong>. Quem aparece abaixo se reporta ao cargo de cima. As posições de governança e
        estratégicas são societárias.
      </p>

      <ul className="mb-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-soft" aria-label="Legenda">
        {LEGENDA.map((item) => (
          <li key={item.rotulo} className="flex items-center gap-2">
            {item.marca}
            {item.rotulo}
          </li>
        ))}
      </ul>

      <div className="mx-auto mb-2 w-full max-w-xs">
        <div className="rounded-xl border border-line-active bg-surface-2 px-4 py-3 text-center">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">Governança</p>
          <p className="mt-0.5 font-display text-xl font-bold text-ink">{CEO.nome}</p>
        </div>
        <div aria-hidden className="mx-auto h-6 w-px bg-line-active" />
      </div>

      <section aria-label="Áreas" className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {ORGANOGRAMA.map((area) => (
          <article key={area.nome} className="min-w-0 rounded-2xl border border-line bg-surface p-3 sm:p-4">
            <h2 className="mb-3 rounded-lg border border-line bg-surface-2 px-3 py-2 text-center font-display text-base font-bold uppercase tracking-tight text-ink">
              {area.nome}
            </h2>
            <Arvore nos={area.topo} nivel={0} />
          </article>
        ))}
      </section>
    </main>
  );
}
