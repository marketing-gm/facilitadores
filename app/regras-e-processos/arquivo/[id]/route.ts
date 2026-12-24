import { hasSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { TIPOS_ARQUIVO, UUID } from "@/lib/regras";

// Imagens e arquivos (PDF, Word...) dos documentos de Regras e Processos. Só abre com a sessão do site
// (ou do painel): ficam no banco, não na pasta pública. O tipo servido vem da extensão aceita no envio.
export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await hasSession("site")) && !(await hasSession("admin"))) return new Response("Faça login para abrir.", { status: 401 });
  if (!UUID.test(id)) return new Response("Arquivo não encontrado.", { status: 404 });

  // arquivo usado num documento restrito só abre para o painel (o id não é adivinhável, mas o link pode ser repassado)
  if (!(await hasSession("admin"))) {
    const [restrito] = await query("select 1 from rp_documentos where restrito and conteudo_md like '%' || $1 || '%' limit 1", [id]);
    if (restrito) return new Response("Arquivo não encontrado.", { status: 404 });
  }

  const [arq] = await query<{ nome: string; tipo: string; dados: Buffer }>("select nome, tipo, dados from rp_arquivos where id = $1", [id]);
  const tipo = arq && TIPOS_ARQUIVO[arq.tipo];
  if (!arq || !tipo) return new Response("Arquivo não encontrado.", { status: 404 });

  // os arquivos nunca mudam (cada envio tem id novo): o navegador pode guardar
  const etag = `"${id}"`;
  const cabecalhos: Record<string, string> = {
    "Content-Type": tipo.mime,
    "Content-Disposition": `${tipo.abre ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(arq.nome)}`,
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "private, max-age=86400",
    ETag: etag,
  };
  if (request.headers.get("if-none-match") === etag) return new Response(null, { status: 304, headers: cabecalhos });
  return new Response(new Uint8Array(arq.dados), { headers: { ...cabecalhos, "Content-Length": String(arq.dados.length) } });
}
