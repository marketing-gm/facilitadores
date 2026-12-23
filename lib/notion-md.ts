// Converte o markdown "estilo Notion" guardado no banco em markdown/HTML que o renderizador entende.

const decodificar = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};
const attr = (attrs: string, nome: string) => attrs.match(new RegExp(`${nome}="([^"]*)"`))?.[1] ?? "";
const entidades = (s: string) => s.replace(/&amp;/g, "&");

export function prepararMarkdown(src: string): string {
  let s = src;

  // Callouts: viram <div data-callout> (os filhos no Notion vêm indentados com tab, o que viraria bloco de código).
  s = s.replace(/<callout([^>]*)>([\s\S]*?)<\/callout>/g, (_m, attrs: string, corpo: string) => {
    const icon = attr(attrs, "icon");
    const color = attr(attrs, "color") || "default";
    const limpo = corpo.replace(/^\t/gm, "").trim();
    return `\n\n<div data-callout="${color}" data-icon="${icon}">\n\n${limpo}\n\n</div>\n\n`;
  });

  // Colunas (o conteúdo vem indentado com tabs, o que viraria bloco de código)
  s = s.replace(/<columns>([\s\S]*?)<\/columns>/g, (_m, corpo: string) => {
    const limpo = corpo.replace(/^\t+/gm, "");
    return `\n\n<div data-cols="1">\n\n${limpo.replace(/<column[^>]*>/g, "\n\n<div>\n\n").replace(/<\/column>/g, "\n\n</div>\n\n")}\n\n</div>\n\n`;
  });

  // Arquivos anexados no Notion (não acessíveis fora dele): mostra um aviso com o nome do arquivo.
  s = s.replace(
    /<(embed|image|pdf|file|audio|video)\b[^>]*?source="notion-file-block:\/\/[^"]*?name=([^"&]*)[^"]*"[^>]*?(?:\/>|>(?:[^<]*<\/\1>)?)/g,
    (_m, _tag: string, nome: string) => `\n\n> 📎 **Arquivo do Notion sem cópia no sistema:** ${decodificar(nome)}\n\n`
  );

  // Embeds e bookmarks externos viram link.
  s = s.replace(/<embed\b[^>]*?source="(https?:[^"]+)"[^>]*?\/?>/g, (_m, url: string) => `\n\n[🔗 Abrir conteúdo incorporado](${entidades(url)})\n\n`);
  s = s.replace(/<bookmark\b[^>]*?source="(https?:[^"]+)"[^>]*?\/?>/g, (_m, url: string) => `\n\n[🔗 ${entidades(url)}](${entidades(url)})\n\n`);

  // Menções a outras páginas do Notion: mantém só o texto.
  s = s.replace(/<mention\b[^>]*?(?:\/>|>([^<]*)<\/mention>)/g, (_m, texto?: string) => (texto ? `**${texto}**` : ""));

  // Lixo do exportador do Notion
  s = s.replace(/<unknown\b[^>]*\/>/g, "");
  s = s.replace(/<p\s*\/>/g, "");
  s = s.replace(/<\/?(colgroup)[^>]*>/g, "").replace(/<col\b[^>]*\/?>/g, "");

  return s;
}
