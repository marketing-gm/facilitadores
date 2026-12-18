/** Mostra a mensagem como o WhatsApp: *negrito*, _itálico_ e links clicáveis. O texto copiado mantém as marcas. */
export function Mensagem({ texto }: { texto: string }) {
  const partes = texto.split(/(https?:\/\/\S+|(?<![\w*])\*[^*\n]+\*(?![\w*])|(?<![\w_])_[^_\n]+_(?![\w_]))/g);
  return (
    <div className="whitespace-pre-wrap break-words rounded-lg border border-line bg-surface-2 p-3.5 text-sm leading-relaxed text-ink-soft">
      {partes.map((p, i) => {
        if (i % 2 === 0) return p;
        if (p.startsWith("http"))
          return (
            <a key={i} href={p} target="_blank" rel="noopener noreferrer" className="text-accent-light underline underline-offset-2">
              {p}
            </a>
          );
        return p.startsWith("*") ? (
          <strong key={i} className="font-semibold text-ink">{p.slice(1, -1)}</strong>
        ) : (
          <em key={i}>{p.slice(1, -1)}</em>
        );
      })}
    </div>
  );
}
