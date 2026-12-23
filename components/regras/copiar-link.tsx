"use client";

import { Check, Link2 } from "lucide-react";
import { useEffect, useState } from "react";

/** Copia o endereço do documento para a área de transferência. */
export default function CopiarLink() {
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    if (!copiado) return;
    const t = window.setTimeout(() => setCopiado(false), 2000);
    return () => window.clearTimeout(t);
  }, [copiado]);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiado(true);
    } catch {
      window.prompt("Copie o link do documento:", window.location.href);
    }
  }

  return (
    <button
      type="button"
      onClick={copiar}
      className="ghost-button ui-label inline-flex min-h-10 items-center gap-2 rounded-md px-3"
      aria-live="polite"
    >
      {copiado ? <Check className="h-4 w-4" aria-hidden /> : <Link2 className="h-4 w-4" aria-hidden />}
      <span className="text-xs">{copiado ? "Link copiado" : "Copiar link"}</span>
    </button>
  );
}
