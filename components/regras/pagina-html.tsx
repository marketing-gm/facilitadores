"use client";

import { useEffect, useRef, useState } from "react";

// Mostra a página HTML de um documento isolada num quadro: sem acesso ao sistema, aos cookies ou à sessão.
// A página avisa a própria altura (script colocado pela rota) para o quadro não ter barra de rolagem dupla.
export default function PaginaHtml({ id, titulo, versao }: { id: string; titulo: string; versao: string }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [altura, setAltura] = useState(640);

  useEffect(() => {
    function aoReceber(e: MessageEvent) {
      if (e.source !== ref.current?.contentWindow) return;
      const h = (e.data as { rpAltura?: number } | null)?.rpAltura;
      if (typeof h === "number" && h > 0) setAltura(Math.min(Math.max(Math.ceil(h) + 4, 240), 30000));
    }
    window.addEventListener("message", aoReceber);
    return () => window.removeEventListener("message", aoReceber);
  }, []);

  return (
    <iframe
      ref={ref}
      title={titulo}
      src={`/regras-e-processos/${id}/pagina?v=${encodeURIComponent(versao)}`}
      sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
      loading="lazy"
      style={{ height: altura }}
      className="w-full rounded-xl border border-line bg-white"
    />
  );
}
