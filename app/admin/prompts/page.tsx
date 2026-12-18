import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/shell";
import { requireAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import PainelPrompts, { type Etiqueta, type PromptResumo } from "./painel-prompts";

export const metadata: Metadata = { title: "Galeria de Prompts | Facilitadores Grupo Mota" };
export const dynamic = "force-dynamic";

// Painel da Galeria de Prompts. A lista vem sem o texto dos prompts (ele é buscado ao abrir a edição).
export default async function PromptsAdminPage() {
  await requireAdmin();

  const [etiquetas, prompts] = await Promise.all([
    query<Etiqueta>("select id, nome from etiquetas order by position, nome"),
    query<PromptResumo>(
      `select p.id, p.titulo, p.ativo, p.position,
              coalesce((select to_jsonb(x) ->> 'setor' from prompts x where x.id = p.id), 'Comercial') as setor,
              coalesce(array_agg(pe.etiqueta_id::text) filter (where pe.etiqueta_id is not null), '{}') as etiquetas
         from prompts p left join prompt_etiquetas pe on pe.prompt_id = p.id
        group by p.id order by p.position, p.created_at desc`,
    ),
  ]);

  return (
    <AdminShell titulo="Galeria de Prompts" descricao="Cole o texto de um prompt (ou envie um .md) e organize por setor e etiqueta. Aparece em Geral › Prompts.">
      <PainelPrompts etiquetas={etiquetas} prompts={prompts} />
    </AdminShell>
  );
}
