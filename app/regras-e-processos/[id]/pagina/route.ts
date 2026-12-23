import { hasSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { UUID } from "@/lib/regras";

// Página HTML de um documento de Regras e Processos, para o quadro da página do documento.
// Só abre com a sessão do site (ou do painel). Roda isolada: CSP "sandbox" sem acesso ao sistema.
export const dynamic = "force-dynamic";

// avisa a altura do conteúdo ao quadro (que está em outra origem, por isso postMessage)
const SCRIPT = `<script>(function(){function s(){parent.postMessage({rpAltura:document.documentElement.scrollHeight},"*")}
addEventListener("load",s);if(window.ResizeObserver)new ResizeObserver(s).observe(document.documentElement);})();</script>`;

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const admin = await hasSession("admin");
  if (!admin && !(await hasSession("site"))) return new Response("Faça login para abrir.", { status: 401 });
  if (!UUID.test(id)) return new Response("Página não encontrada.", { status: 404 });

  const [doc] = await query<{ html: string | null; versao: string }>(
    `select conteudo_html as html, updated_at::text as versao from rp_documentos where id = $1 ${admin ? "" : "and status <> 'Rascunho'"}`,
    [id],
  );
  if (!doc?.html) return new Response("Página não encontrada.", { status: 404 });

  const etag = `"${Buffer.from(doc.versao).toString("base64url")}"`;
  const cabecalhos = {
    "Content-Type": "text/html; charset=utf-8",
    "Content-Security-Policy": "sandbox allow-scripts allow-popups allow-popups-to-escape-sandbox",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "Cache-Control": "private, no-cache",
    ETag: etag,
  };
  if (request.headers.get("if-none-match") === etag) return new Response(null, { status: 304, headers: cabecalhos });

  const html = /<\/body>/i.test(doc.html) ? doc.html.replace(/<\/body>/i, () => `${SCRIPT}</body>`) : doc.html + SCRIPT;
  return new Response(html, { headers: cabecalhos });
}
