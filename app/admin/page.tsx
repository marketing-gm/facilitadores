import type { Metadata } from "next";
import Link from "next/link";
import { KeyRound, Pencil } from "lucide-react";
import { AdminShell } from "@/components/admin/shell";
import { requireAdmin } from "@/lib/auth";
import { SECOES } from "@/lib/admin-schema";

export const metadata: Metadata = { title: "Painel | Facilitadores Grupo Mota" };
export const dynamic = "force-dynamic";

// Seções com tela própria (fora de lib/admin-schema.ts)
const PROPRIAS = [
  { slug: "prompts", titulo: "Galeria de Prompts", descricao: "Enviar arquivos .md de prompts e organizar por setor e etiqueta" },
  { slug: "apresentacoes", titulo: "Apresentações", descricao: "Slides de produtos, por link ou arquivo HTML" },
  { slug: "regras-e-processos", titulo: "Regras e Processos", descricao: "Políticas, regras e processos da empresa: texto, imagens, PDFs e páginas HTML" },
  { slug: "mural-atendimento", titulo: "Mural de Atendimento", descricao: "Melhores atendimentos do time (e os que mostram como não fazer), com prints da conversa" },
  { slug: "cultura-squads", titulo: "Cultura e Squads", descricao: "Squads, canções coletivas e arquivos da cultura (fotos e links de vídeo)" },
];

// Início do painel: uma entrada para cada aba editável. Food Service, Guru e calculadoras não são editadas aqui.
export default async function AdminHome({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  await requireAdmin();
  const { ok, erro } = await searchParams;
  return (
    <AdminShell titulo="Painel administrativo" descricao="Escolha o que editar. As mudanças aparecem no site na hora." ok={ok} erro={erro} voltar={false}>
      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
        {SECOES.map((s) => (
          <Link key={s.slug} href={`/admin/${s.slug}`} className="group">
            <div className="flex h-full items-start gap-3.5 rounded-xl border border-line bg-surface p-4 transition-all group-hover:-translate-y-0.5 group-hover:border-line-active">
              <span className="flex h-10 w-10 flex-none items-center justify-center rounded-lg bg-accent/10 text-accent-light">
                <Pencil className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block font-display text-base font-bold uppercase tracking-tight text-ink">{s.titulo}</span>
                <span className="block text-sm text-ink-soft">{s.descricao}</span>
              </span>
            </div>
          </Link>
        ))}
        {PROPRIAS.map((s) => (
          <Link key={s.slug} href={`/admin/${s.slug}`} className="group">
            <div className="flex h-full items-start gap-3.5 rounded-xl border border-line bg-surface p-4 transition-all group-hover:-translate-y-0.5 group-hover:border-line-active">
              <span className="flex h-10 w-10 flex-none items-center justify-center rounded-lg bg-accent/10 text-accent-light">
                <Pencil className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block font-display text-base font-bold uppercase tracking-tight text-ink">{s.titulo}</span>
                <span className="block text-sm text-ink-soft">{s.descricao}</span>
              </span>
            </div>
          </Link>
        ))}
        <Link href="/admin/seguranca" className="group">
          <div className="flex h-full items-start gap-3.5 rounded-xl border border-line bg-surface p-4 transition-all group-hover:-translate-y-0.5 group-hover:border-line-active">
            <span className="flex h-10 w-10 flex-none items-center justify-center rounded-lg bg-accent/10 text-accent-light">
              <KeyRound className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block font-display text-base font-bold uppercase tracking-tight text-ink">Senhas</span>
              <span className="block text-sm text-ink-soft">Trocar a senha do site e a do painel</span>
            </span>
          </div>
        </Link>
      </div>
    </AdminShell>
  );
}
