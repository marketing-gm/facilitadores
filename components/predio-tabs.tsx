"use client";

import { useState } from "react";
import { Building2 } from "lucide-react";

/** Botões para alternar entre os prédios. Os painéis chegam prontos do servidor; aqui só se mostra um por vez. */
export function PredioTabs({ abas }: { abas: { slug: string; nome: string; conteudo: React.ReactNode }[] }) {
  const [ativo, setAtivo] = useState(abas[0]?.slug);

  return (
    <>
      <div role="tablist" aria-label="Prédio" className="mb-6 grid grid-cols-2 gap-2 rounded-xl border border-line bg-surface p-1.5">
        {abas.map((a) => (
          <button
            key={a.slug}
            type="button"
            role="tab"
            id={`aba-${a.slug}`}
            aria-selected={ativo === a.slug}
            aria-controls={`painel-${a.slug}`}
            onClick={() => setAtivo(a.slug)}
            className={`ui-label flex min-h-11 items-center justify-center gap-2 rounded-lg px-2 py-2 text-center text-xs transition-colors ${
              ativo === a.slug ? "bg-accent text-canvas" : "text-ink-soft hover:text-ink"
            }`}
          >
            <Building2 aria-hidden className="hidden h-4 w-4 flex-none min-[400px]:block" />
            <span className="text-xs">{a.nome}</span>
          </button>
        ))}
      </div>
      {abas.map((a) => (
        <div key={a.slug} role="tabpanel" id={`painel-${a.slug}`} aria-labelledby={`aba-${a.slug}`} hidden={ativo !== a.slug}>
          {a.conteudo}
        </div>
      ))}
    </>
  );
}
