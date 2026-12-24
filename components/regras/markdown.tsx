import { FileText } from "lucide-react";
import ReactMarkdown, { type Components } from "react-markdown";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { prepararMarkdown } from "@/lib/notion-md";
import { CAMINHO_ARQUIVO, slugTitulo } from "@/lib/regras";

// Texto dos documentos (Markdown no estilo do Notion). Usado na página e na pré-visualização do painel.
// O HTML dentro do texto passa por sanitização: sem script, sem evento, só formatação.
const schema = {
  ...defaultSchema,
  tagNames: [...(defaultSchema.tagNames ?? []), "div", "details", "summary", "span", "mark", "u"],
  attributes: { ...defaultSchema.attributes, div: ["dataCallout", "dataIcon", "dataCols"] },
};

// Cores dos destaques: transparentes, para valer nos temas escuro e claro.
const CORES: Record<string, string> = {
  red_bg: "border-red-400/40 bg-red-400/10",
  orange_bg: "border-(--metal-bronze)/45 bg-(--metal-bronze)/10",
  yellow_bg: "border-yellow-300/40 bg-yellow-300/10",
  green_bg: "border-emerald-300/40 bg-emerald-300/10",
  teal_bg: "border-emerald-300/40 bg-emerald-300/10",
  blue_bg: "border-sky-400/40 bg-sky-400/10",
  purple_bg: "border-accent-light/40 bg-accent-light/10",
  pink_bg: "border-red-400/30 bg-red-400/5",
  brown_bg: "border-(--metal-bronze)/45 bg-(--metal-bronze)/10",
  gray_bg: "border-line bg-surface-2",
  default: "border-line bg-surface-2",
};

// react-markdown passa `node` e outras props internas que não devem ir ao DOM.
function strip<T extends object>(props: T) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { node, ...rest } = props as T & { node?: unknown };
  return rest;
}

// texto puro de um título (para a âncora do índice "Nesta página")
const textoDe = (n: React.ReactNode): string =>
  typeof n === "string" || typeof n === "number" ? String(n) : Array.isArray(n) ? n.map(textoDe).join("") : n && typeof n === "object" && "props" in n ? textoDe((n.props as { children?: React.ReactNode }).children) : "";

const components: Components = {
  h1: (p) => <h2 id={slugTitulo(textoDe(p.children)) || undefined} className="mb-3 mt-8 scroll-mt-24 font-display text-2xl font-bold text-ink first:mt-0" {...strip(p)} />,
  h2: (p) => <h2 id={slugTitulo(textoDe(p.children)) || undefined} className="mb-2 mt-8 scroll-mt-24 border-t border-line pt-6 font-display text-xl font-bold text-ink first:mt-0 first:border-0 first:pt-0" {...strip(p)} />,
  h3: (p) => <h3 id={slugTitulo(textoDe(p.children)) || undefined} className="mb-2 mt-5 scroll-mt-24 font-display text-lg font-bold text-ink" {...strip(p)} />,
  h4: (p) => <h4 className="mb-1 mt-4 text-base font-bold text-ink" {...strip(p)} />,
  p: (p) => <p className="my-3 leading-relaxed text-ink-soft" {...strip(p)} />,
  ul: (p) => <ul className="my-3 ml-6 list-disc space-y-1 text-ink-soft marker:text-accent-light [&_input]:mr-2" {...strip(p)} />,
  ol: (p) => <ol className="my-3 ml-6 list-decimal space-y-1 text-ink-soft marker:text-accent-light" {...strip(p)} />,
  li: (p) => <li className="leading-relaxed [&>ol]:my-1 [&>ul]:my-1" {...strip(p)} />,
  strong: (p) => <strong className="font-bold text-ink" {...strip(p)} />,
  blockquote: (p) => <blockquote className="my-4 border-l-4 border-line-active pl-4 text-soft" {...strip(p)} />,
  hr: () => <hr className="my-6 border-line" />,
  code: (p) => <code className="rounded bg-surface-3 px-1.5 py-0.5 font-mono text-[0.85em] text-ink" {...strip(p)} />,
  pre: (p) => <pre className="my-4 overflow-x-auto rounded-lg bg-surface-3 p-4 text-sm text-ink" {...strip(p)} />,
  a: ({ href, children }) =>
    href?.startsWith(CAMINHO_ARQUIVO) ? (
      // arquivo guardado no sistema (PDF, Word...): vira um cartão para abrir ou baixar
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="my-2 flex min-h-12 items-center gap-3 rounded-lg border border-line bg-surface-2 px-4 py-2.5 font-medium text-ink no-underline transition-colors hover:border-line-active"
      >
        <FileText className="h-5 w-5 flex-none text-accent-light" aria-hidden />
        <span className="min-w-0 break-words">{children}</span>
      </a>
    ) : (
      <a href={href} target="_blank" rel="noopener noreferrer" className="break-words text-accent-light underline underline-offset-2 hover:text-ink">
        {children}
      </a>
    ),
  table: (p) => (
    <div className="my-4 overflow-x-auto rounded-lg border border-line">
      <table className="min-w-full text-sm" {...strip(p)} />
    </div>
  ),
  thead: (p) => <thead className="bg-surface-2" {...strip(p)} />,
  th: (p) => <th className="border-b border-line px-3 py-2 text-left font-bold text-ink" {...strip(p)} />,
  td: (p) => <td className="border-t border-line px-3 py-2 align-top text-ink-soft" {...strip(p)} />,
  details: (p) => <details className="my-3 rounded-lg border border-line px-4 py-2" {...strip(p)} />,
  summary: (p) => <summary className="cursor-pointer font-semibold text-ink" {...strip(p)} />,
  img: ({ src, alt }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={typeof src === "string" ? src : undefined} alt={alt ?? ""} loading="lazy" className="my-4 h-auto max-w-full rounded-lg border border-line bg-white" />
  ),
  div: (props) => {
    const p = props as Record<string, unknown>;
    const callout = p["data-callout"] as string | undefined;
    const icon = p["data-icon"] as string | undefined;
    const children = p.children as React.ReactNode;
    if (callout) {
      return (
        <div className={`my-4 flex gap-3 rounded-xl border p-4 ${CORES[callout] ?? CORES.default}`}>
          {icon ? <span className="select-none text-xl leading-6" aria-hidden>{icon}</span> : null}
          <div className="min-w-0 flex-1 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">{children}</div>
        </div>
      );
    }
    if (p["data-cols"]) return <div className="my-4 grid gap-6 md:grid-cols-2">{children}</div>;
    return <div>{children}</div>;
  },
};

export function Markdown({ children }: { children: string }) {
  return (
    <div className="text-[15px]">
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw, [rehypeSanitize, schema]]} components={components}>
        {prepararMarkdown(children)}
      </ReactMarkdown>
    </div>
  );
}
