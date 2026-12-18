"use client";

import { useState, type KeyboardEvent, type ReactNode } from "react";

/** Alterna entre as unidades. Os painéis chegam prontos do servidor; aqui só se mostra um por vez. */
export function Abas({ abas }: { abas: { slug: string; nome: string; curto: string; conteudo: ReactNode }[] }) {
  const [ativo, setAtivo] = useState(abas[0].slug);

  // setas, Home e End trocam de aba pelo teclado
  const tecla = (e: KeyboardEvent, i: number) => {
    const destino = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: abas.length - 1 }[e.key];
    if (destino === undefined) return;
    e.preventDefault();
    const slug = abas[(destino + abas.length) % abas.length].slug;
    setAtivo(slug);
    document.getElementById(`aba-${slug}`)?.focus();
  };

  return (
    <>
      <div role="tablist" aria-label="Unidades de negócio" className="mb-6 grid grid-cols-3 gap-1.5 rounded-xl border border-line bg-surface p-1.5">
        {abas.map((a, i) => (
          <button
            key={a.slug}
            type="button"
            role="tab"
            id={`aba-${a.slug}`}
            aria-selected={ativo === a.slug}
            aria-controls={`painel-${a.slug}`}
            tabIndex={ativo === a.slug ? 0 : -1}
            onClick={() => setAtivo(a.slug)}
            onKeyDown={(e) => tecla(e, i)}
            className={`ui-label min-h-11 rounded-lg px-1 py-2 text-center text-[11px] leading-tight transition-colors sm:text-xs ${
              ativo === a.slug ? "bg-accent text-canvas" : "text-ink-soft hover:text-ink"
            }`}
          >
            {/* no celular o nome curto: o completo aparece logo abaixo, no título */}
            <span className="sm:hidden">{a.curto}</span>
            <span className="max-sm:hidden">{a.nome}</span>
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
