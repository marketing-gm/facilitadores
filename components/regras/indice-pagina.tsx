"use client";

import { useEffect, useState } from "react";
import type { TituloTexto } from "@/lib/regras";

/** "Nesta página": links para os títulos do texto; o título que está na tela fica em destaque. */
export default function IndicePagina({ titulos }: { titulos: TituloTexto[] }) {
  const [ativo, setAtivo] = useState(titulos[0]?.id ?? "");

  useEffect(() => {
    const els = titulos.map((t) => document.getElementById(t.id)).filter((e): e is HTMLElement => Boolean(e));
    if (!els.length) return;
    const obs = new IntersectionObserver(
      (entradas) => {
        const visiveis = entradas.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visiveis[0]) setAtivo(visiveis[0].target.id);
      },
      { rootMargin: "-96px 0px -65% 0px" },
    );
    els.forEach((e) => obs.observe(e));
    return () => obs.disconnect();
  }, [titulos]);

  return (
    <nav aria-label="Nesta página" className="text-sm">
      <p className="eyebrow mb-3">Nesta página</p>
      <ul className="grid gap-0.5 border-l border-line">
        {titulos.map((t) => (
          <li key={t.id}>
            <a
              href={`#${t.id}`}
              aria-current={ativo === t.id ? "location" : undefined}
              className={`-ml-px block border-l-2 py-1.5 pr-1 leading-snug transition-colors ${t.nivel === 3 ? "pl-6 text-[13px]" : "pl-3"} ${
                ativo === t.id ? "border-accent-light font-semibold text-accent-light" : "border-transparent text-soft hover:text-ink"
              }`}
            >
              {t.texto}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
