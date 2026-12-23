"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** No celular a lista de áreas rola para o lado: deixa a área atual à vista. */
export default function NavAreas({ atual, children }: { atual: string; children: ReactNode }) {
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = nav.current;
    const ativo = el?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!el || !ativo || el.scrollWidth <= el.clientWidth) return;
    const caixa = el.getBoundingClientRect();
    const item = ativo.getBoundingClientRect();
    el.scrollLeft += item.left - caixa.left - (caixa.width - item.width) / 2;
  }, [atual]);

  return (
    <nav
      ref={nav}
      aria-label="Áreas"
      className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:grid lg:gap-0.5 lg:overflow-visible lg:border-t lg:border-line lg:px-0 lg:pb-0 lg:pt-3"
    >
      {children}
    </nav>
  );
}
