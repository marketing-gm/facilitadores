"use client";

import { Moon, Sun } from "lucide-react";

// mesma chave do script em app/layout.tsx
const CHAVE = "gm-tema";

function alternar() {
  const raiz = document.documentElement;
  const claro = raiz.dataset.theme !== "claro";
  if (claro) raiz.dataset.theme = "claro";
  else delete raiz.dataset.theme;
  try {
    localStorage.setItem(CHAVE, claro ? "claro" : "escuro");
  } catch {
    /* navegação privada: só não lembra */
  }
}

/** Botão do topo: troca entre o tema escuro (padrão) e o claro. O ícone mostra para onde o toque leva. */
export function ThemeToggle() {
  return (
    <button
      type="button"
      onClick={alternar}
      title="Tema claro ou escuro"
      aria-label="Alternar entre tema claro e escuro"
      className="flex h-10 w-9 flex-none items-center justify-center rounded-md text-icon transition hover:bg-surface-2"
    >
      <Sun aria-hidden className="so-escuro h-[18px] w-[18px]" />
      <Moon aria-hidden className="so-claro h-[18px] w-[18px]" />
    </button>
  );
}
