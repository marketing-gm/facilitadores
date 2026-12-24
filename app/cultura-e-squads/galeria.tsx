"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, Play, X } from "lucide-react";
import { urlImagem } from "@/config/cultura-squads";

type Arquivo = { id: string; titulo: string; imagem: string | null; video: string | null; link_url: string | null; link_rotulo: string | null };

// Galeria dos arquivos da cultura: fotos abrem em tela cheia (setas e teclado); vídeos tocam na própria página
// (a imagem do item serve de capa); vídeos hospedados fora abrem pelo link, em outra aba.
export default function Galeria({ itens }: { itens: Arquivo[] }) {
  const fotos = itens.filter((i) => i.imagem && !i.video);
  const [aberta, setAberta] = useState<number | null>(null);

  return (
    <>
      <ul className="columns-2 gap-3 sm:columns-3 lg:columns-4 [&>li]:mb-3">
        {itens.map((a) => {
          const pos = fotos.findIndex((f) => f.id === a.id);
          return (
            <li key={a.id} className="break-inside-avoid">
              {a.video ? (
                <video
                  controls
                  playsInline
                  preload="none"
                  poster={a.imagem ? urlImagem(a.imagem) : undefined}
                  src={urlImagem(a.video)}
                  aria-label={a.titulo || "Vídeo da nossa cultura"}
                  className="w-full rounded-xl border border-line bg-black"
                />
              ) : a.imagem ? (
                <button
                  type="button"
                  onClick={() => setAberta(pos)}
                  aria-label={`Abrir foto${a.titulo ? `: ${a.titulo}` : ` ${pos + 1} de ${fotos.length}`}`}
                  className="block w-full overflow-hidden rounded-xl border border-line bg-surface-2 transition-colors hover:border-line-active focus-visible:outline-2 focus-visible:outline-accent-light"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={urlImagem(a.imagem)} alt={a.titulo} loading="lazy" decoding="async" className="w-full" />
                </button>
              ) : null}
              {a.link_url && (
                <a
                  href={a.link_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ghost-button mt-2 flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold first:mt-0"
                >
                  <Play className="h-4 w-4 flex-none" aria-hidden />
                  <span className="min-w-0 break-words">{a.link_rotulo || a.titulo || "Ver vídeo"}</span>
                  <ExternalLink className="h-4 w-4 flex-none" aria-hidden />
                </a>
              )}
            </li>
          );
        })}
      </ul>
      {aberta !== null && <Visualizador fotos={fotos} inicio={aberta} fechar={() => setAberta(null)} />}
    </>
  );
}

/** Tela cheia das fotos, com setas e teclado. Usa <dialog>: Esc fecha e o foco fica dentro. */
function Visualizador({ fotos, inicio, fechar }: { fotos: Arquivo[]; inicio: number; fechar: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [i, setI] = useState(inicio);
  const total = fotos.length;
  const anterior = () => setI((x) => (x - 1 + total) % total);
  const proximo = () => setI((x) => (x + 1) % total);

  useEffect(() => {
    const dlg = ref.current;
    dlg?.showModal();
    const antes = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = antes;
      dlg?.close();
    };
  }, []);

  const foto = fotos[i];
  return (
    <dialog
      ref={ref}
      onClose={fechar}
      onClick={(ev) => ev.target === ref.current && fechar()}
      onKeyDown={(ev) => {
        if (ev.key === "ArrowLeft") anterior();
        if (ev.key === "ArrowRight") proximo();
      }}
      aria-label="Fotos da nossa cultura"
      className="m-auto h-[100dvh] max-h-none w-screen max-w-none bg-transparent p-0 backdrop:bg-black/85"
    >
      <div className="flex h-full flex-col items-center justify-center gap-3 p-3 sm:p-6" onClick={(ev) => ev.target === ev.currentTarget && fechar()}>
        <div className="flex w-full max-w-3xl items-center justify-between gap-3 text-sm text-white">
          <span className="min-w-0 truncate font-semibold">{foto.titulo}</span>
          <span className="flex flex-none items-center gap-3">
            <span aria-live="polite">{i + 1} / {total}</span>
            <button type="button" onClick={fechar} aria-label="Fechar" className="grid h-11 w-11 place-items-center rounded-full bg-white/15 hover:bg-white/25"><X className="h-5 w-5" /></button>
          </span>
        </div>
        <div className="relative flex min-h-0 w-full max-w-3xl flex-1 items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={urlImagem(foto.imagem!)} alt={foto.titulo || `Foto ${i + 1} de ${total}`} className="max-h-full max-w-full rounded-lg bg-white object-contain" />
          {total > 1 && (
            <>
              <button type="button" onClick={anterior} aria-label="Foto anterior" className="absolute left-1 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-white hover:bg-black/80"><ChevronLeft className="h-6 w-6" /></button>
              <button type="button" onClick={proximo} aria-label="Próxima foto" className="absolute right-1 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-white hover:bg-black/80"><ChevronRight className="h-6 w-6" /></button>
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
