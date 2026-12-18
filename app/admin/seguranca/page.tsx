import type { Metadata } from "next";
import { trocarSenha } from "@/app/admin/actions";
import { AdminShell } from "@/components/admin/shell";
import { inputClass } from "@/components/admin/forms";
import { MIN_PASSWORD, requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Senhas | Facilitadores Grupo Mota" };
export const dynamic = "force-dynamic";

function Campo({ name, label, autoComplete }: { name: string; label: string; autoComplete: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-ink">{label}</span>
      <input type="password" name={name} required minLength={name === "atual" ? 1 : MIN_PASSWORD} autoComplete={autoComplete} className={inputClass} />
    </label>
  );
}

// Troca das duas senhas: a do site (entrada de todo usuário) e a do painel (exige a atual).
export default async function SegurancaPage({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  await requireAdmin();
  const { ok, erro } = await searchParams;
  return (
    <AdminShell titulo="Senhas" descricao={`Mínimo de ${MIN_PASSWORD} caracteres. As senhas ficam guardadas só como hash no banco.`} ok={ok} erro={erro}>
      <div className="space-y-6">
        <form action={trocarSenha} className="space-y-3.5 rounded-xl border border-line bg-surface p-4 sm:p-5">
          <input type="hidden" name="__back" value="/admin/seguranca" />
          <input type="hidden" name="__qual" value="site" />
          <h2 className="font-display text-lg font-bold uppercase tracking-tight text-ink">Senha do site</h2>
          <p className="text-sm text-soft">É a senha comum que todo usuário digita para entrar no sistema. O acesso dura 24 horas. Ao trocar, todos precisam entrar de novo.</p>
          <Campo name="nova" label="Nova senha do site" autoComplete="new-password" />
          <Campo name="confirma" label="Repita a nova senha" autoComplete="new-password" />
          <button type="submit" className="accent-button ui-label inline-flex min-h-11 items-center rounded-md px-5">
            <span className="text-xs">Trocar senha do site</span>
          </button>
        </form>

        <form action={trocarSenha} className="space-y-3.5 rounded-xl border border-line bg-surface p-4 sm:p-5">
          <input type="hidden" name="__back" value="/admin/seguranca" />
          <input type="hidden" name="__qual" value="admin" />
          <h2 className="font-display text-lg font-bold uppercase tracking-tight text-ink">Senha do painel</h2>
          <p className="text-sm text-soft">Depois de trocar, todos precisam entrar de novo no painel.</p>
          <Campo name="atual" label="Senha atual" autoComplete="current-password" />
          <Campo name="nova" label="Nova senha" autoComplete="new-password" />
          <Campo name="confirma" label="Repita a nova senha" autoComplete="new-password" />
          <button type="submit" className="accent-button ui-label inline-flex min-h-11 items-center rounded-md px-5">
            <span className="text-xs">Trocar senha do painel</span>
          </button>
        </form>
      </div>
    </AdminShell>
  );
}
