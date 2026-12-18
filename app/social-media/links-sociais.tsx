"use client";

import { useState } from "react";
import { ExternalLink, Search } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { normalize } from "@/components/explorer-kit";
import type { LinkSocial } from "@/lib/data";

// Busca + filtro por marca. Os links aparecem agrupados por marca, na ordem definida no painel.
export default function LinksSociais({ links }: { links: LinkSocial[] }) {
  const [busca, setBusca] = useState("");
  const [marca, setMarca] = useState("");

  const marcas = [...new Set(links.map((l) => l.marca))];
  const termos = normalize(busca).split(/\s+/).filter(Boolean);
  const visiveis = links.filter((l) => {
    if (marca && l.marca !== marca) return false;
    const texto = normalize(`${l.marca} ${l.categoria} ${l.url}`);
    return termos.every((t) => texto.includes(t));
  });

  const chip = (ativo: boolean) =>
    `ui-label min-h-10 rounded-md border px-4 py-2 text-xs transition ${
      ativo ? "border-accent-light bg-accent/25 text-accent-pale" : "border-accent/35 bg-accent/10 text-accent-light hover:bg-accent/20"
    }`;

  return (
    <>
      <div className="relative mb-4">
        <Search aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar link…"
          aria-label="Buscar link"
          className="h-11 w-full rounded-xl border border-line bg-surface pl-10 pr-3 text-base text-ink placeholder:text-muted focus:border-transparent focus:outline-none focus:ring-2 focus:ring-accent-light sm:text-sm"
        />
      </div>

      {marcas.length > 1 && (
        <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Filtrar por marca">
          {["", ...marcas].map((nome) => (
            <button key={nome} type="button" aria-pressed={marca === nome} onClick={() => setMarca(nome)} className={chip(marca === nome)}>
              <span className="text-xs">{nome || "Todas"}</span>
            </button>
          ))}
        </div>
      )}

      {visiveis.length === 0 && (
        <p className="rounded-xl border border-line bg-surface p-5 text-sm text-soft">
          {links.length === 0 ? "Ainda não há links cadastrados." : "Nenhum link encontrado com esses filtros."}
        </p>
      )}

      <div className="space-y-6">
        {marcas
          .filter((m) => visiveis.some((l) => l.marca === m))
          .map((m) => (
            <section key={m} aria-label={m} className="rounded-2xl border border-line bg-surface p-4 sm:p-6">
              <h2 className="ui-label text-sm text-accent-light">{m}</h2>
              <ul className="mt-3 divide-y divide-line">
                {visiveis
                  .filter((l) => l.marca === m)
                  .map((l) => (
                    <li key={l.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-1 last:pb-0">
                      <div className="min-w-0 flex-1 basis-56">
                        <p className="font-display text-base font-bold text-ink">{l.categoria}</p>
                        <p className="break-all text-xs text-muted">{l.url}</p>
                      </div>
                      <div className="flex gap-2">
                        <CopyButton value={l.url} label="Copiar link" />
                        <a
                          href={l.url}
                          target="_blank"
                          rel="noopener"
                          aria-label={`Abrir ${l.categoria} de ${m}`}
                          className="ghost-button ui-label inline-flex min-h-10 items-center gap-2 rounded-md px-3 text-xs"
                        >
                          <ExternalLink aria-hidden className="h-4 w-4" />
                          <span className="text-xs">Abrir</span>
                        </a>
                      </div>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
      </div>
    </>
  );
}
