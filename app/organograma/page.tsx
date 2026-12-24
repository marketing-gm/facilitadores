import type { Metadata } from "next";
import { OrganogramaDiagrama } from "@/components/organograma/diagrama";
import { PageHeader } from "@/components/page-header";

// Aba Organograma (/organograma, grupo Geral): o desenho ORGANOGRAMA.drawio em faixas (Governança,
// Estratégica, Áreas das BU, Tática e Operacional), com cargos, terceirizados, IA e vagas em aberto.
// Posições, cargos e conectores ficam em config/organograma.ts; o desenho, em components/organograma/diagrama.tsx.
export const metadata: Metadata = {
  title: "Organograma | Facilitadores Grupo Mota",
  description: "Organograma do Grupo Mota: cargos de cada área, da governança à operação.",
};

const LEGENDA = [
  {
    nome: "HeadCount",
    marca: "border-solid border-[var(--accent-light)] bg-[color-mix(in_srgb,var(--accent-light)_22%,var(--surface))]",
  },
  {
    nome: "Prestador de Serviço / Terceirizado / Empresa",
    marca:
      "border-dashed border-[var(--color-emerald-400)] bg-[color-mix(in_srgb,var(--color-emerald-400)_20%,var(--surface))]",
  },
  {
    nome: "IA / Automação",
    marca:
      "border-solid border-[var(--color-violet-400)] bg-[color-mix(in_srgb,var(--color-violet-400)_22%,var(--surface))]",
  },
];

export default function OrganogramaPage() {
  return (
    <main className="mx-auto w-full max-w-[1600px] px-4 pb-4 pt-8 sm:px-6 sm:pb-12">
      <PageHeader crumb="Organograma" eyebrow="Geral · Grupo Mota" title={<>Organograma <span className="text-accent-light">do Grupo Mota</span></>} />

      <section aria-labelledby="tipos" className="mb-5 rounded-2xl border border-line bg-surface p-4 sm:p-5">
        <h2 id="tipos" className="ui-label text-sm text-accent-light">Tipos</h2>
        <ul className="mt-3 grid gap-x-6 gap-y-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {LEGENDA.map((item) => (
            <li key={item.nome} className="flex items-center gap-3 text-sm text-ink">
              <span aria-hidden className={`h-7 w-12 shrink-0 rounded-md border-2 ${item.marca}`} />
              {item.nome}
            </li>
          ))}
          <li className="flex items-center gap-3 text-sm text-ink">
            <span aria-hidden className="mx-[11px] h-5 w-5 shrink-0 rotate-45 rounded-[2px] border-2 border-[var(--bg)] bg-[var(--metal-ouro)]" />
            GAP (vaga em aberto)
          </li>
        </ul>
      </section>

      <OrganogramaDiagrama />

      <p className="mt-3 text-xs text-muted">
        Arraste para mover o desenho e use os botões (ou Ctrl + roda do mouse) para aproximar. No celular, role com o dedo dentro do quadro.
      </p>
    </main>
  );
}
