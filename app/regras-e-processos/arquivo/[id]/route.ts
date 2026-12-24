import { hasSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { TIPOS_ARQUIVO, TIPOS_VIDEO, UUID } from "@/lib/regras";

/** Cada resposta de vídeo leva no máximo este tanto (a Vercel limita o corpo de uma resposta a 4,5 MB); o navegador pede o resto. */
const TRECHO_VIDEO = 3 * 1024 * 1024;

// Imagens e arquivos (PDF, Word...) dos documentos de Regras e Processos. Só abre com a sessão do site
// (ou do painel): ficam no banco, não na pasta pública. O tipo servido vem da extensão aceita no envio.
export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const admin = await hasSession("admin");
  if (!admin && !(await hasSession("site"))) return new Response("Faça login para abrir.", { status: 401 });
  if (!UUID.test(id)) return new Response("Arquivo não encontrado.", { status: 404 });

  // uma consulta só: dados do arquivo e, fora do painel, se ele aparece num documento restrito
  // (o id não é adivinhável, mas o link pode ser repassado)
  const [arq] = await query<{ nome: string; tipo: string; tamanho: number; restrito: boolean }>(
    `select nome, tipo, tamanho,
            (not $2::boolean and exists (select 1 from rp_documentos where restrito and conteudo_md like '%' || $3::text || '%')) as restrito
       from rp_arquivos where id = $1`,
    [id, admin, id],
  );
  if (arq?.restrito) return new Response("Arquivo não encontrado.", { status: 404 });
  const video = arq ? TIPOS_VIDEO[arq.tipo] : undefined;
  const tipo = arq && (TIPOS_ARQUIVO[arq.tipo] ?? video);
  if (!arq || !tipo) return new Response("Arquivo não encontrado.", { status: 404 });

  // os arquivos nunca mudam (cada envio tem id novo): o navegador guarda por um ano e nem volta a perguntar
  const etag = `"${id}"`;
  const cabecalhos: Record<string, string> = {
    "Content-Type": tipo.mime,
    "Content-Disposition": `${tipo.abre ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(arq.nome)}`,
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "private, max-age=31536000, immutable",
    ETag: etag,
  };

  // vídeo: o navegador pede por trechos (Range) para tocar e pular; sem Range, entrega o primeiro trecho
  if (video) {
    const total = Number(arq.tamanho);
    const pedido = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") ?? "");
    let inicio = 0;
    let fim = total - 1;
    if (pedido && (pedido[1] || pedido[2])) {
      if (pedido[1]) {
        inicio = Number(pedido[1]);
        if (pedido[2]) fim = Math.min(fim, Number(pedido[2]));
      } else {
        inicio = Math.max(0, total - Number(pedido[2]));
      }
    }
    if (inicio > fim || inicio >= total) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${total}` } });
    fim = Math.min(fim, inicio + TRECHO_VIDEO - 1);
    const [parte] = await query<{ dados: Buffer }>("select substring(dados from $2::int for $3::int) as dados from rp_arquivos where id = $1", [id, inicio + 1, fim - inicio + 1]);
    const inteiro = inicio === 0 && fim === total - 1;
    return new Response(new Uint8Array(parte.dados), {
      status: inteiro ? 200 : 206,
      headers: { ...cabecalhos, "Accept-Ranges": "bytes", "Content-Length": String(fim - inicio + 1), ...(inteiro ? {} : { "Content-Range": `bytes ${inicio}-${fim}/${total}` }) },
    });
  }

  if (request.headers.get("if-none-match") === etag) return new Response(null, { status: 304, headers: cabecalhos });
  const [arquivo] = await query<{ dados: Buffer }>("select dados from rp_arquivos where id = $1", [id]);
  return new Response(new Uint8Array(arquivo.dados), { headers: { ...cabecalhos, "Content-Length": String(arquivo.dados.length) } });
}
