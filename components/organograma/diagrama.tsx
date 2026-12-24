"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Expand, Minimize2, Scan, ZoomIn, ZoomOut } from "lucide-react";
import { ORG_BANDS, ORG_EDGES, ORG_GAPS, ORG_NODES, ORG_SOCIETARIAS, ORG_VIEW, type OrgKind } from "@/config/organograma";

// Diagrama do Organograma: desenho em faixas (Governança, Estratégica, Áreas das BU, Tática e Operacional),
// igual ao ORGANOGRAMA.drawio, com as cores do tema. É um SVG que se aproxima e se arrasta, como o
// visualizador do draw.io: sem rolagem lateral na página, só dentro da moldura do desenho.

const ZOOM_MAX = 1.1;
const ZOOM_PASSO = 1.25;
// em tela estreita o desenho começa maior que o "ajustado", para o texto continuar legível
const ZOOM_MIN_INICIAL = 0.4;

const COR: Record<OrgKind, { fill: string; stroke: string; dash?: string }> = {
  hc: { fill: "color-mix(in srgb, var(--accent-light) 22%, var(--surface))", stroke: "var(--accent-light)" },
  ext: {
    fill: "color-mix(in srgb, var(--color-emerald-400) 20%, var(--surface))",
    stroke: "var(--color-emerald-400)",
    dash: "7 5",
  },
  ia: { fill: "color-mix(in srgb, var(--color-violet-400) 22%, var(--surface))", stroke: "var(--color-violet-400)" },
  area: { fill: "var(--surface)", stroke: "var(--border-active)" },
};

/** Quantas linhas o texto ocupa numa largura, quebrando só entre palavras (estimativa pelo número de letras). */
function linhasDoTexto(texto: string, tamanho: number, util: number) {
  let linhas = 1;
  let usado = 0;
  for (const palavra of texto.split(" ")) {
    const larg = palavra.length * tamanho * 0.56;
    const espaco = usado ? tamanho * 0.3 : 0;
    if (usado && usado + espaco + larg > util) {
      linhas++;
      usado = larg;
    } else {
      usado += espaco + larg;
    }
  }
  return linhas;
}

/** Maior tamanho de letra (até o padrão) em que todas as linhas do cargo cabem na caixa. */
function tamanhoTexto(label: string[], w: number, h: number, padrao: number) {
  const util = w - 14;
  for (let fs = padrao; fs >= 11; fs -= 0.5) {
    let alt = 0;
    label.forEach((linha, k) => {
      const t = k ? fs * 0.82 : fs;
      alt += linhasDoTexto(linha, t, util) * t * 1.2;
    });
    if (alt <= h - 6) return fs;
  }
  return 11;
}

const botao =
  "flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-sm font-medium text-ink transition-colors hover:border-line-active disabled:opacity-40 disabled:hover:border-line";

export function OrganogramaDiagrama() {
  const moldura = useRef<HTMLDivElement>(null);
  /** null = automático (ajustado à moldura; em tela estreita, no tamanho mínimo legível) · "fit" = ajustado à moldura · número = zoom */
  const [escala, setEscala] = useState<number | "fit" | null>(null);
  const [tela, setTela] = useState(false);
  /** Largura útil da moldura, medida no navegador (antes disso vale um valor de computador) */
  const [largura, setLargura] = useState(1200);
  const arrasto = useRef<{ x: number; y: number; sl: number; st: number } | null>(null);

  const fit = largura / ORG_VIEW.w;
  const atual = escala === "fit" ? fit : (escala ?? Math.max(fit, ZOOM_MIN_INICIAL));
  // "ajustado": o desenho ocupa exatamente a largura da moldura (sem rolagem lateral)
  const ajustado = escala === "fit" || (escala === null && fit >= ZOOM_MIN_INICIAL);

  useEffect(() => {
    const el = moldura.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setLargura(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const aplicar = useCallback(
    (nova: number, cx?: number, cy?: number) => {
      const el = moldura.current;
      const alvo = Math.min(ZOOM_MAX, Math.max(fit, nova));
      if (!el) return setEscala(alvo);
      // mantém o ponto sob o dedo/cursor (ou o centro) no mesmo lugar
      const px = cx ?? el.clientWidth / 2;
      const py = cy ?? el.clientHeight / 2;
      const ox = (el.scrollLeft + px) / atual;
      const oy = (el.scrollTop + py) / atual;
      setEscala(alvo <= fit + 0.001 ? "fit" : alvo);
      requestAnimationFrame(() => {
        el.scrollLeft = ox * alvo - px;
        el.scrollTop = oy * alvo - py;
      });
    },
    [atual, fit],
  );

  // Ctrl + roda (e o gesto de pinça do touchpad) aproxima
  useEffect(() => {
    const el = moldura.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      const r = el.getBoundingClientRect();
      aplicar(atual * Math.exp(-e.deltaY / 200), e.clientX - r.left, e.clientY - r.top);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [aplicar, atual]);

  // Esc fecha a tela cheia; a página de fundo não rola enquanto ela está aberta
  useEffect(() => {
    if (!tela) return;
    const antes = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setTela(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = antes;
      window.removeEventListener("keydown", onKey);
    };
  }, [tela]);

  // ao entrar ou sair da tela cheia, volta ao ajuste inicial (a largura é medida de novo sozinha)
  const alternarTela = () => {
    setTela((t) => !t);
    setEscala(null);
  };

  return (
    <div className={tela ? "fixed inset-0 z-[60] flex flex-col gap-3 bg-canvas p-3 sm:p-5" : ""}>
      <div className="mb-3 flex flex-wrap items-center gap-2" role="toolbar" aria-label="Controles do organograma">
        <button type="button" className={botao} onClick={() => aplicar(atual / ZOOM_PASSO)} disabled={atual <= fit + 0.001} aria-label="Afastar">
          <ZoomOut className="h-4 w-4" />
        </button>
        <button type="button" className={botao} onClick={() => aplicar(atual * ZOOM_PASSO)} disabled={atual >= ZOOM_MAX - 0.001} aria-label="Aproximar">
          <ZoomIn className="h-4 w-4" />
        </button>
        <button type="button" className={botao} onClick={() => setEscala("fit")} disabled={ajustado}>
          <Scan className="h-4 w-4" />
          Ajustar à tela
        </button>
        <button type="button" className={botao} onClick={alternarTela} aria-pressed={tela}>
          {tela ? <Minimize2 className="h-4 w-4" /> : <Expand className="h-4 w-4" />}
          {tela ? "Sair da tela cheia" : "Tela cheia"}
        </button>
        <span className="ml-auto text-xs text-muted" aria-live="polite">
          {Math.round(atual * 100)}%
        </span>
      </div>

      <div
        ref={moldura}
        role="region"
        aria-label="Organograma do Grupo Mota. Use as setas do teclado ou arraste para percorrer."
        tabIndex={0}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse" || e.button !== 0 || !moldura.current) return;
          arrasto.current = { x: e.clientX, y: e.clientY, sl: moldura.current.scrollLeft, st: moldura.current.scrollTop };
          moldura.current.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const a = arrasto.current;
          if (!a || !moldura.current) return;
          moldura.current.scrollLeft = a.sl - (e.clientX - a.x);
          moldura.current.scrollTop = a.st - (e.clientY - a.y);
        }}
        onPointerUp={() => (arrasto.current = null)}
        onPointerCancel={() => (arrasto.current = null)}
        className={`overflow-auto rounded-2xl border border-line bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-light)] ${
          ajustado ? "" : "cursor-grab active:cursor-grabbing"
        } ${tela ? "min-h-0 flex-1" : "max-h-[78vh]"}`}
      >
        <svg
          viewBox={`${ORG_VIEW.x} ${ORG_VIEW.y} ${ORG_VIEW.w} ${ORG_VIEW.h}`}
          width={ajustado ? "100%" : ORG_VIEW.w * atual}
          height={ajustado ? undefined : ORG_VIEW.h * atual}
          style={{ display: "block", maxWidth: ajustado ? "100%" : "none" }}
          role="group"
          aria-label="Organograma"
        >
          <defs>
            <marker id="org-seta" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="16" markerHeight="16" orient="auto">
              <path d="M0 1 L10 5 L0 9 z" fill="var(--text-muted)" />
            </marker>
          </defs>

          {/* faixas das camadas */}
          {ORG_BANDS.map((b) => (
            <g key={b.label}>
              <rect
                x={b.x}
                y={b.y}
                width={b.w}
                height={b.h}
                rx={8}
                fill="color-mix(in srgb, var(--accent-light) 14%, var(--surface))"
                stroke="var(--border)"
                strokeWidth={1.5}
              />
              <text
                x={b.x + b.w / 2}
                y={b.y + b.h / 2}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={22}
                fontWeight={700}
                letterSpacing={2}
                fill="var(--accent-light)"
              >
                {b.label}
              </text>
            </g>
          ))}

          {/* rótulo vertical das posições societárias */}
          <g transform={`rotate(-90 ${ORG_SOCIETARIAS.x + ORG_SOCIETARIAS.w / 2} ${ORG_SOCIETARIAS.y + ORG_SOCIETARIAS.h / 2})`}>
            <rect
              x={ORG_SOCIETARIAS.x + ORG_SOCIETARIAS.w / 2 - ORG_SOCIETARIAS.h / 2}
              y={ORG_SOCIETARIAS.y + ORG_SOCIETARIAS.h / 2 - ORG_SOCIETARIAS.w / 2}
              width={ORG_SOCIETARIAS.h}
              height={ORG_SOCIETARIAS.w}
              rx={8}
              fill="color-mix(in srgb, var(--accent-light) 14%, var(--surface))"
              stroke="var(--border)"
              strokeWidth={1.5}
            />
            <text
              x={ORG_SOCIETARIAS.x + ORG_SOCIETARIAS.w / 2}
              y={ORG_SOCIETARIAS.y + ORG_SOCIETARIAS.h / 2}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={21}
              fontWeight={700}
              letterSpacing={1.5}
              fill="var(--accent-light)"
            >
              {ORG_SOCIETARIAS.label}
            </text>
          </g>

          {/* conectores */}
          <g fill="none" stroke="var(--text-muted)" strokeWidth={2.2} strokeLinejoin="round">
            {ORG_EDGES.map((pts, i) => (
              <path key={i} d={pts.map(([x, y], j) => `${j ? "L" : "M"}${x} ${y}`).join(" ")} markerEnd="url(#org-seta)" />
            ))}
          </g>

          {/* cargos */}
          {ORG_NODES.map((n, i) => {
            const cor = COR[n.kind];
            const grande = n.nivel === "c" || n.kind === "area";
            const fs = tamanhoTexto(n.label, n.w, n.h, n.kind === "area" ? 21 : grande ? 21 : 17.5);
            return (
              <g key={i}>
                <rect
                  x={n.x}
                  y={n.y}
                  width={n.w}
                  height={n.h}
                  rx={10}
                  fill={cor.fill}
                  stroke={cor.stroke}
                  strokeWidth={n.kind === "area" ? 2 : 1.8}
                  strokeDasharray={cor.dash}
                />
                <foreignObject x={n.x} y={n.y} width={n.w} height={n.h}>
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: "2px 6px",
                      textAlign: "center",
                      lineHeight: 1.2,
                      textWrap: "balance",
                      color: "var(--text)",
                      fontSize: fs,
                      fontWeight: grande ? 700 : 500,
                    }}
                  >
                    {n.label.map((linha, k) => (
                      <span key={k} style={k ? { fontSize: "0.82em", fontWeight: 400, color: "var(--text-soft)" } : undefined}>
                        {linha}
                      </span>
                    ))}
                  </div>
                </foreignObject>
              </g>
            );
          })}

          {/* vagas em aberto (GAP) */}
          {ORG_GAPS.map((g, i) => (
            <polygon
              key={i}
              points={`${g.x + g.w / 2},${g.y} ${g.x + g.w},${g.y + g.h / 2} ${g.x + g.w / 2},${g.y + g.h} ${g.x},${g.y + g.h / 2}`}
              fill="var(--metal-ouro)"
              stroke="var(--bg)"
              strokeWidth={2.5}
            >
              <title>Vaga em aberto (GAP)</title>
            </polygon>
          ))}
        </svg>
      </div>
    </div>
  );
}
