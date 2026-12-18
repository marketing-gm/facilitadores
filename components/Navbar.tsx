"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown, Ellipsis } from "lucide-react";
import { GROUPS, groupOf, linkProps } from "@/config/tools";
import { AiLinks } from "@/components/ai-links";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { TourButton } from "@/components/tour";

// No celular (abaixo de 640px) seis botões ficam espremidos: estes grupos vão juntos para o botão "Mais".
const NO_MAIS = ["servicos", "ferramentas"];

// Menu do sistema: topo com os grupos (a partir de 1024px), barra de baixo no celular/tablet e atalhos de IA.
// Os grupos e abas vêm de config/tools.tsx; os data-tour marcam os alvos do tutorial (components/tour.tsx).
export default function Navbar() {
  const pathname = usePathname();
  // O menu aberto vale só para a página em que foi aberto: ao navegar, fecha sozinho.
  const [menu, setMenu] = useState<{ id: string | null; path: string }>({ id: null, path: pathname });
  const open = menu.path === pathname ? menu.id : null;
  const setOpen = (id: string | null) => setMenu({ id, path: pathname });
  const root = useRef<HTMLDivElement>(null);

  const active = groupOf(pathname);
  const onHome = pathname === "/";
  const toolActive = (href: string) => pathname.startsWith(href);

  const abertos = GROUPS.filter((g) => (open === "mais" ? NO_MAIS.includes(g.id) : g.id === open));
  const maisAtivo = open === "mais" || (active !== null && NO_MAIS.includes(active.id));
  const botaoBarra = (ativo: boolean) =>
    `flex min-h-[54px] w-full min-w-10 flex-col items-center justify-center gap-0.5 rounded-xl border px-0 transition-colors [&_svg]:h-5 [&_svg]:w-5 ${
      ativo ? current : "border-transparent text-ink"
    }`;
  const rotuloBarra = "max-w-full text-[11px] font-semibold leading-tight tracking-tight min-[390px]:tracking-normal";

  // Fecha ao tocar fora e com Esc.
  useEffect(() => {
    if (!open) return;
    const close = () => setMenu({ id: null, path: pathname });
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, pathname]);

  const idle = "border-accent/35 bg-accent/10 text-ink hover:bg-accent/20";
  const current = "border-accent-light bg-accent/25 text-accent-pale";

  return (
    <div ref={root} className="print:hidden">
      {/* Topo: marca (leva ao início) + um botão por grupo, que abre a lista das páginas dele, + atalhos de IA. */}
      <nav className="sticky top-0 z-50 border-b border-line bg-canvas/95" aria-label="Principal">
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex h-12 items-center justify-between gap-2 sm:h-16 sm:gap-4 lg:gap-2 xl:gap-4">
            <Link
              href="/"
              aria-current={onHome ? "page" : undefined}
              aria-label="Grupo Mota: início"
              className="flex min-h-10 flex-none items-center"
            >
              {/* só o símbolo onde falta largura; com o nome nas demais */}
              <BrandLogo variante="simbolo" className="h-8 w-8 min-[480px]:hidden lg:max-xl:block sm:h-9 sm:w-9" />
              <BrandLogo variante="compacta" className="hidden h-9 w-auto min-[480px]:block lg:max-xl:hidden sm:h-11" />
            </Link>

            <div data-tour="menu" className="ml-auto hidden items-center gap-1.5 lg:flex">

              {GROUPS.map((group) => {
                const isOpen = open === group.id;
                const isActive = active?.id === group.id;
                return (
                  <div key={group.id} className="relative">
                    <button
                      type="button"
                      data-tour={`grupo-${group.id}`}
                      aria-expanded={isOpen}
                      aria-haspopup="true"
                      onClick={() => setOpen(isOpen ? null : group.id)}
                      className={`flex items-center gap-1 rounded-md border px-2 py-1.5 transition-colors xl:px-2.5 ${
                        isActive || isOpen ? current : idle
                      }`}
                    >
                      <span className="font-ui text-[13px] font-bold uppercase xl:tracking-wide">{group.label}</span>
                      <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                    </button>

                    {isOpen && (
                      <ul className="absolute right-0 top-full z-50 mt-2 w-72 overflow-hidden rounded-xl border border-line-active bg-surface shadow-[0_18px_45px_var(--shadow)]">
                        {group.tools.map((tool) => (
                          <li key={tool.href} className="border-t border-line first:border-t-0">
                            <Link
                              href={tool.href}
                              {...linkProps(tool)}
                              aria-current={toolActive(tool.href) ? "page" : undefined}
                              className={`flex items-center gap-3 px-4 py-3 transition-colors hover:bg-surface-2 ${
                                toolActive(tool.href) ? "bg-accent/10 text-accent-pale" : "text-ink"
                              }`}
                            >
                              <span className="text-accent-light [&_svg]:h-5 [&_svg]:w-5">{tool.icon}</span>
                              <span className="font-ui text-sm font-bold uppercase tracking-wider">{tool.label}</span>
                              {tool.externo && <ArrowUpRight aria-label="abre em nova aba" className="ml-auto h-4 w-4 text-muted" />}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
            <AiLinks className="shrink-0 border-l border-line pl-1.5 lg:pl-2" />
            <div className="flex flex-none items-center">
              <ThemeToggle />
              <TourButton />
            </div>
          </div>
        </div>
      </nav>

      {/* Celular e tablet: barra fixa embaixo com os grupos. Tocar num grupo abre a lista dele acima da barra. */}
      {open && <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" aria-hidden />}
      {open && (
        <div className="fixed inset-x-3 bottom-[calc(76px+env(safe-area-inset-bottom))] z-50 max-h-[calc(100dvh-150px-env(safe-area-inset-bottom))] overflow-y-auto overscroll-contain rounded-2xl border border-line-active bg-surface shadow-[0_18px_45px_var(--shadow)] lg:hidden">
          {abertos.map((group) => (
            <div key={group.id} className="border-t border-line first:border-t-0">
              {abertos.length > 1 && <p className="ui-label px-4 pb-1 pt-3 text-[11px] text-muted">{group.label}</p>}
              <ul>
                {group.tools.map((tool) => (
                  <li key={tool.href} className="border-t border-line first:border-t-0">
                    <Link
                      href={tool.href}
                      {...linkProps(tool)}
                      aria-current={toolActive(tool.href) ? "page" : undefined}
                      className={`flex min-h-[52px] items-center gap-3 px-4 py-2 ${
                        toolActive(tool.href) ? "bg-accent/10 text-accent-pale" : "text-ink"
                      }`}
                    >
                      <span className="text-accent-light [&_svg]:h-5 [&_svg]:w-5">{tool.icon}</span>
                      <span className="font-ui text-base font-bold uppercase tracking-wider">{tool.label}</span>
                      {tool.externo && <ArrowUpRight aria-label="abre em nova aba" className="ml-auto h-4 w-4 text-muted" />}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      <nav
        data-tour="menu"
        aria-label="Abas"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-line-active bg-canvas/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg lg:hidden"
      >
        <ul className="flex gap-0.5 px-1 pb-1.5 pt-1.5 min-[390px]:gap-1 min-[390px]:px-2">
          {GROUPS.map((group) => {
            const isActive = active?.id === group.id || open === group.id;
            return (
              <li key={group.id} className={`flex-1 ${NO_MAIS.includes(group.id) ? "max-sm:hidden" : ""}`}>
                <button
                  type="button"
                  data-tour={`grupo-${group.id}`}
                  aria-expanded={open === group.id}
                  onClick={() => setOpen(open === group.id ? null : group.id)}
                  className={botaoBarra(isActive)}
                >
                  {group.icon}
                  <span className={rotuloBarra}>{group.label}</span>
                </button>
              </li>
            );
          })}
          <li className="flex-1 sm:hidden">
            <button
              type="button"
              data-tour={NO_MAIS.map((id) => `grupo-${id}`).join(" ")}
              aria-expanded={open === "mais"}
              onClick={() => setOpen(open === "mais" ? null : "mais")}
              className={botaoBarra(maisAtivo)}
            >
              <Ellipsis aria-hidden />
              <span className={rotuloBarra}>Mais</span>
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
}
