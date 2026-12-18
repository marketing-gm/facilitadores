"use client";

import { useState } from "react";
import { Download, ExternalLink, Search } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { normalize } from "@/components/explorer-kit";
import { formatarTamanho } from "@/lib/apresentacoes";
import type { Apresentacao } from "@/lib/data";

// Lista com busca. Quem tem link abre e copia; quem tem arquivo baixa para apresentar.
export default function ListaApresentacoes({ itens }: { itens: Apresentacao[] }) {
  const [busca, setBusca] = useState("");
  const termos = normalize(busca).split(/\s+/).filter(Boolean);
  const visiveis = itens.filter((a) => {
    const texto = normalize(`${a.nome} ${a.descricao}`);
    return termos.every((t) => texto.includes(t));
  });
  const botao = "ui-label inline-flex min-h-10 items-center justify-center gap-2 rounded-md px-4 text-xs";

  if (itens.length === 0) {
    return <p className="rounded-xl border border-line bg-surface p-5 text-sm text-soft">Ainda não há apresentações cadastradas.</p>;
  }

  return (
    <>
      <div className="relative mb-4">
        <Search aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar produto…"
          aria-label="Buscar apresentação"
          className="h-11 w-full rounded-xl border border-line bg-surface pl-10 pr-3 text-base text-ink placeholder:text-muted focus:border-transparent focus:outline-none focus:ring-2 focus:ring-accent-light sm:text-sm"
        />
      </div>

      {visiveis.length === 0 && (
        <p className="rounded-xl border border-line bg-surface p-5 text-sm text-soft">Nenhuma apresentação com esse nome.</p>
      )}

      <ul className="space-y-3">
        {visiveis.map((a) => (
          <li key={a.id} className="rounded-xl border border-line bg-surface p-4 sm:p-5">
            <h2 className="break-words font-display text-lg font-bold uppercase tracking-tight text-ink">{a.nome}</h2>
            {a.descricao && <p className="mt-1 whitespace-pre-line break-words text-sm text-soft">{a.descricao}</p>}
            <div className="mt-3 flex flex-wrap gap-2">
              {a.url && (
                <>
                  <a href={a.url} target="_blank" rel="noopener noreferrer" className={`accent-button ${botao}`}>
                    <ExternalLink className="h-4 w-4" />
                    Abrir slides
                  </a>
                  <CopyButton value={a.url} label="Copiar link" variant="ghost" />
                </>
              )}
              {a.arquivo_nome && (
                <a href={`/apresentacoes/${a.id}/baixar`} download className={`${a.url ? "ghost-button" : "accent-button"} ${botao}`}>
                  <Download className="h-4 w-4" />
                  Baixar arquivo
                  {a.arquivo_tamanho ? <span className="opacity-70">({formatarTamanho(a.arquivo_tamanho)})</span> : null}
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>

      {itens.some((a) => a.arquivo_nome) && (
        <p className="mt-4 text-sm text-muted">Baixe o arquivo antes da reunião e abra no navegador para apresentar.</p>
      )}
    </>
  );
}
