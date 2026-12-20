"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";

const MAXIMO = 30; // limite só do simulador, não do programa
const reais = (centavos: number) => (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const botao = "ghost-button grid h-11 w-11 flex-none place-items-center rounded-md";

/** Quanto a família economiza conforme a mensalidade e o número de matrículas indicadas. */
export function Simulador({ valor }: { valor: number }) {
  const [mensalidade, setMensalidade] = useState("700");
  const [quantas, setQuantas] = useState(5);
  const mudar = (n: number) => setQuantas(Math.min(MAXIMO, Math.max(0, n)));

  // contas em centavos para não sobrar resto de arredondamento
  const credito = quantas * valor * 100;
  const parcela = Math.max(0, Math.round(Number(mensalidade) * 100) || 0);
  const gratis = parcela ? Math.floor(credito / parcela) : 0;
  const sobra = parcela ? credito % parcela : 0;

  const linhas = [
    { rotulo: "Mensalidades zeradas", resultado: parcela ? String(gratis) : "—" },
    { rotulo: "Crédito que ainda sobra", resultado: parcela ? reais(sobra) : "—" },
    { rotulo: gratis ? "Depois das zeradas, a próxima sai por" : "A próxima mensalidade sai por", resultado: parcela ? reais(parcela - sobra) : "—" },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="space-y-4">
        <label className="block">
          <span className="text-sm font-semibold text-ink">Mensalidade (R$)</span>
          <input
            type="number"
            inputMode="decimal"
            min={1}
            step="0.01"
            value={mensalidade}
            onChange={(e) => setMensalidade(e.target.value)}
            className="mt-1.5 min-h-11 w-full rounded-md border border-line bg-surface-2 px-3 text-lg font-semibold text-ink"
          />
        </label>
        <div>
          <label htmlFor="matriculas" className="text-sm font-semibold text-ink">
            Matrículas confirmadas: <span className="text-accent-light">{quantas}</span>
          </label>
          <div className="mt-1.5 flex items-center gap-2">
            <button type="button" className={botao} onClick={() => mudar(quantas - 1)} aria-label="Diminuir quantidade">
              <Minus aria-hidden className="h-4 w-4" />
            </button>
            <input
              id="matriculas"
              type="range"
              min={0}
              max={MAXIMO}
              value={quantas}
              onChange={(e) => mudar(Number(e.target.value))}
              className="h-11 min-w-0 flex-1 accent-[var(--accent-dark)]"
            />
            <button type="button" className={botao} onClick={() => mudar(quantas + 1)} aria-label="Aumentar quantidade">
              <Plus aria-hidden className="h-4 w-4" />
            </button>
          </div>
        </div>
        <p className="text-xs text-muted">Simulação ilustrativa. O limite de {MAXIMO} é só do simulador, não do programa.</p>
      </div>

      <div aria-live="polite" className="rounded-lg border border-line bg-surface-2 p-4">
        <p className="text-sm text-soft">Crédito acumulado</p>
        <p className="font-display text-3xl font-bold text-accent-light">{reais(credito)}</p>
        <dl className="mt-2">
          {linhas.map((l) => (
            <div key={l.rotulo} className="flex items-center justify-between gap-3 border-t border-line py-2.5">
              <dt className="text-sm text-ink-soft">{l.rotulo}</dt>
              <dd className="whitespace-nowrap text-base font-bold text-ink">{l.resultado}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
