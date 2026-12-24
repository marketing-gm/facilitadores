import Link from "next/link";

/** Trilha "Início › Regras e Processos › ...". O último item é a página atual. */
export function Trilha({ itens }: { itens: { rotulo: string; href?: string }[] }) {
  return (
    <nav className="mb-6 flex flex-wrap items-center gap-x-2 text-sm text-soft" aria-label="Você está em">
      <Link href="/" className="-my-2.5 py-2.5 transition-colors hover:text-foreground">Início</Link>
      {itens.map((i) => (
        <span key={i.rotulo} className="flex items-center gap-2">
          <span aria-hidden className="text-muted">›</span>
          {i.href ? (
            <Link href={i.href} className="-my-2.5 py-2.5 transition-colors hover:text-foreground">{i.rotulo}</Link>
          ) : (
            <span className="font-medium text-foreground">{i.rotulo}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
