"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { inputClass } from "@/components/admin/input-class";
import { Markdown } from "@/components/regras/markdown";
import { AREAS_ORDEM, MAX_ARQUIVO, MAX_HTML, RISCOS, STATUS, TIPOS, ordenarAreas } from "@/lib/regras";
import { enviarArquivo, salvarDocumento } from "./actions";

export type DocumentoAdmin = {
  id: string;
  titulo: string;
  icone: string | null;
  tipos: string[];
  risco: string | null;
  status: string;
  vigencia: string | null;
  redatores: string[];
  areas: string[];
  alteracoes_recentes: string | null;
  restrito: boolean;
  texto_oculto: boolean;
  conteudo_md: string;
  html_tamanho: number;
};

const CHAMADAS = [
  { rotulo: "Informação", icone: "💡", cor: "blue_bg" },
  { rotulo: "Atenção", icone: "⚠️", cor: "yellow_bg" },
  { rotulo: "Importante", icone: "🚨", cor: "red_bg" },
  { rotulo: "Ok", icone: "✅", cor: "green_bg" },
];

const kb = (b: number) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} MB`);

const botao = "ghost-button inline-flex min-h-10 items-center rounded-md px-3 text-xs font-semibold";
const rotulo = "mb-1.5 block text-sm font-semibold text-ink";

// Formulário de cadastro/edição de um documento. Precisa de JavaScript: barra do texto, envio de arquivos e página HTML.
export default function FormDocumento({ item, areasExistentes }: { item?: DocumentoAdmin; areasExistentes: string[] }) {
  const router = useRouter();
  const areaTexto = useRef<HTMLTextAreaElement>(null);
  const envioRef = useRef<HTMLInputElement>(null);
  const htmlRef = useRef<HTMLInputElement>(null);
  const [md, setMd] = useState(item?.conteudo_md ?? "");
  const [preview, setPreview] = useState(false);
  const [html, setHtml] = useState<{ nome: string; texto: string } | null>(null);
  const [idCriado, setIdCriado] = useState("");
  const [andamento, setAndamento] = useState("");
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");

  const areas = ordenarAreas([...AREAS_ORDEM, ...areasExistentes]);

  function inserir(antes: string, depois = "", exemplo = "") {
    const el = areaTexto.current;
    if (!el) return;
    const ini = el.selectionStart;
    const fim = el.selectionEnd;
    const sel = md.slice(ini, fim) || exemplo;
    const novo = md.slice(0, ini) + antes + sel + depois + md.slice(fim);
    setMd(novo);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(ini + antes.length, ini + antes.length + sel.length);
    });
  }

  async function enviar(arquivo: File) {
    setErro("");
    setAviso("");
    if (arquivo.size > MAX_ARQUIVO) return setErro(`O arquivo tem ${kb(arquivo.size)}. O máximo é ${kb(MAX_ARQUIVO)}.`);
    setAndamento("Enviando arquivo…");
    try {
      const dados = new FormData();
      dados.set("arquivo", arquivo);
      const r = await enviarArquivo(dados);
      if (r.erro || !r.url) return setErro(r.erro ?? "Não foi possível enviar o arquivo.");
      inserir(r.imagem ? `\n\n![${r.nome}](${r.url})\n\n` : `\n\n[${r.nome}](${r.url})\n\n`);
      setAviso(`“${r.nome}” enviado e colocado no texto.`);
    } catch {
      setErro("Falha no envio. Confira a conexão e tente de novo.");
    } finally {
      setAndamento("");
      if (envioRef.current) envioRef.current.value = "";
    }
  }

  async function lerHtml(arquivo: File | undefined) {
    setErro("");
    if (!arquivo) return setHtml(null);
    if (!/\.html?$/i.test(arquivo.name)) {
      if (htmlRef.current) htmlRef.current.value = "";
      return setErro("A página precisa ser um arquivo .html.");
    }
    if (arquivo.size > MAX_HTML) {
      if (htmlRef.current) htmlRef.current.value = "";
      return setErro(`O arquivo tem ${kb(arquivo.size)}. O máximo é ${kb(MAX_HTML)}.`);
    }
    // alguns exportadores colocam texto antes do <!doctype>; o que vem antes é descartado
    const bruto = await arquivo.text();
    const inicio = bruto.search(/<!doctype|<html/i);
    setHtml({ nome: arquivo.name, texto: inicio > 0 ? bruto.slice(inicio) : bruto });
  }

  async function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const dados = new FormData(form);
    dados.set("id", item?.id ?? idCriado);
    dados.set("conteudo_md", md);
    dados.delete("arquivoHtml");
    if (html) dados.set("conteudo_html", html.texto);
    setErro("");
    setAviso("");
    setAndamento("Salvando…");
    try {
      const r = await salvarDocumento(dados);
      if (r.erro || !r.id) return setErro(r.erro ?? "Não foi possível salvar.");
      if (!item) setIdCriado(r.id);
      router.replace(`/admin/regras-e-processos?ok=${encodeURIComponent(item ? "Alterações salvas." : "Documento criado.")}`);
      router.refresh();
    } catch {
      setErro("Falha ao salvar. Confira a conexão e tente de novo.");
    } finally {
      setAndamento("");
    }
  }

  return (
    <form onSubmit={salvar} className="space-y-5">
      <div className="grid gap-3.5 sm:grid-cols-[5rem_1fr]">
        <label className="block">
          <span className={rotulo}>Ícone</span>
          <input name="icone" defaultValue={item?.icone ?? "📄"} maxLength={8} className={`${inputClass} text-center text-xl`} />
        </label>
        <label className="block">
          <span className={rotulo}>Título <span className="text-accent-light">*</span></span>
          <input name="titulo" defaultValue={item?.titulo} required maxLength={200} className={inputClass} />
        </label>
      </div>

      <label className="flex items-start gap-3 rounded-lg border border-line bg-surface-2 p-3.5">
        <input type="checkbox" name="restrito" defaultChecked={item?.restrito ?? false} className="mt-0.5 h-5 w-5 flex-none accent-[var(--accent)]" />
        <span className="min-w-0">
          <span className="block text-sm font-semibold text-ink">Documento restrito</span>
          <span className="block text-xs text-soft">
            Só quem entrou no painel (admin) vê, acha na busca e abre este documento. Quem entra só com a senha do site não vê nem a existência dele. Use para salários, comissões, acordos societários e similares.
          </span>
        </span>
      </label>

      <div className="grid gap-3.5 sm:grid-cols-3">
        <label className="block">
          <span className={rotulo}>Status</span>
          <select name="status" defaultValue={item?.status ?? "Vigente"} className={inputClass}>
            {STATUS.map((s) => <option key={s}>{s}</option>)}
          </select>
          <span className="mt-1 block text-xs text-muted">Rascunho não aparece para a equipe.</span>
        </label>
        <label className="block">
          <span className={rotulo}>Risco</span>
          <select name="risco" defaultValue={item?.risco ?? ""} className={inputClass}>
            <option value="">Sem risco</option>
            {RISCOS.map((r) => <option key={r}>{r}</option>)}
          </select>
        </label>
        <label className="block">
          <span className={rotulo}>Vigência</span>
          <input type="date" name="vigencia" defaultValue={item?.vigencia?.slice(0, 10) ?? ""} className={inputClass} />
        </label>
      </div>

      <fieldset>
        <legend className={rotulo}>Tipo</legend>
        <div className="flex flex-wrap gap-x-5">
          {TIPOS.map((t) => (
            <label key={t} className="flex min-h-10 items-center gap-2.5 text-sm text-ink">
              <input type="checkbox" name="tipos" value={t} defaultChecked={item?.tipos.includes(t)} className="h-5 w-5 accent-[var(--accent)]" />
              {t}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className={rotulo}>Áreas</legend>
        <div className="flex flex-wrap gap-x-5">
          {areas.map((a) => (
            <label key={a} className="flex min-h-10 items-center gap-2.5 text-sm text-ink">
              <input type="checkbox" name="areas" value={a} defaultChecked={item?.areas.includes(a)} className="h-5 w-5 accent-[var(--accent)]" />
              {a}
            </label>
          ))}
        </div>
        <input name="areaNova" placeholder="Outra área (separe várias por vírgula)" className={`${inputClass} mt-2`} />
      </fieldset>

      <label className="block">
        <span className={rotulo}>Redator(es)</span>
        <input name="redatores" defaultValue={item?.redatores.join(", ")} placeholder="Nome, outro nome" className={inputClass} />
      </label>
      <label className="block">
        <span className={rotulo}>Alterações recentes</span>
        <textarea name="alteracoes_recentes" defaultValue={item?.alteracoes_recentes ?? ""} rows={2} maxLength={1000} className={inputClass} />
        <span className="mt-1 block text-xs text-muted">Aparece em destaque no topo do documento.</span>
      </label>

      <div>
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-semibold text-ink">Texto do documento</span>
          <button type="button" onClick={() => setPreview((v) => !v)} className={botao}>{preview ? "Voltar a editar" : "Pré-visualizar"}</button>
        </div>
        {!preview && (
          <div className="mb-2 flex flex-wrap gap-1.5">
            <button type="button" onClick={() => inserir("\n\n## ", "\n\n", "Título")} className={botao}>Título</button>
            <button type="button" onClick={() => inserir("\n\n### ", "\n\n", "Subtítulo")} className={botao}>Subtítulo</button>
            <button type="button" onClick={() => inserir("**", "**", "negrito")} className={`${botao} font-extrabold`}>N</button>
            <button type="button" onClick={() => inserir("*", "*", "itálico")} className={`${botao} italic`}>I</button>
            <button type="button" onClick={() => inserir("\n\n- ", "", "item")} className={botao}>Lista</button>
            <button type="button" onClick={() => inserir("\n\n1. ", "", "item")} className={botao}>1. Lista</button>
            <button type="button" onClick={() => inserir("[", "](https://)", "texto do link")} className={botao}>Link</button>
            <button type="button" onClick={() => inserir("\n\n| Coluna 1 | Coluna 2 |\n| --- | --- |\n| ", " | |\n\n", "dado")} className={botao}>Tabela</button>
            {CHAMADAS.map((c) => (
              <button key={c.cor} type="button" onClick={() => inserir(`\n\n<callout icon="${c.icone}" color="${c.cor}">\n\t`, "\n</callout>\n\n", "Escreva aqui")} className={botao}>
                {c.icone} {c.rotulo}
              </button>
            ))}
            <button type="button" onClick={() => envioRef.current?.click()} disabled={Boolean(andamento)} className={`${botao} border-line-active`}>Enviar imagem ou arquivo</button>
            <input ref={envioRef} type="file" hidden accept=".pdf,.png,.jpg,.jpeg,.webp,.gif,.docx,.xlsx,.pptx" onChange={(e) => e.target.files?.[0] && enviar(e.target.files[0])} />
          </div>
        )}
        {preview ? (
          <div className="min-h-40 rounded-lg border border-line bg-surface p-4">
            {md.trim() ? <Markdown>{md}</Markdown> : <p className="text-sm text-muted">Nada escrito ainda.</p>}
          </div>
        ) : (
          <textarea ref={areaTexto} value={md} onChange={(e) => setMd(e.target.value)} rows={18} spellCheck className={`${inputClass} font-mono !text-[13px] leading-relaxed`} />
        )}
        <p className="mt-1 text-xs text-muted">
          Escreva em Markdown (use a barra acima). Imagens e arquivos enviados ficam no sistema e só abrem para quem fez login.
        </p>
        <label className="mt-3 flex items-start gap-3 text-sm text-soft">
          <input type="checkbox" name="texto_oculto" defaultChecked={item?.texto_oculto ?? false} className="mt-0.5 h-5 w-5 flex-none accent-[var(--accent)]" />
          <span>
            <span className="font-semibold text-ink">Esconder o texto na página</span>
            <span className="block text-xs text-muted">Use quando a página HTML já diz tudo. O texto não aparece para a equipe, mas continua valendo para a busca.</span>
          </span>
        </label>
      </div>

      <div className="rounded-xl border border-line bg-surface-2 p-4">
        <p className={rotulo}>Página HTML (visual feito à mão)</p>
        <input
          ref={htmlRef}
          type="file"
          name="arquivoHtml"
          accept=".html,.htm,text/html"
          onChange={(e) => lerHtml(e.target.files?.[0])}
          className={`${inputClass} file:mr-3 file:rounded-md file:border-0 file:bg-accent/20 file:px-3 file:py-1.5 file:text-sm file:text-accent-pale`}
        />
        <p className="mt-1 text-xs text-muted">
          Opcional, até {kb(MAX_HTML)}. Aparece abaixo do texto, num quadro isolado, do jeito que foi desenhada.
        </p>
        {html && <p className="mt-2 break-words text-sm text-soft">Pronta para salvar: <strong className="break-all text-ink">{html.nome}</strong> ({kb(html.texto.length)}). Substitui a atual.</p>}
        {item && item.html_tamanho > 0 && !html && (
          <>
            <p className="mt-2 text-sm text-soft">
              Página atual: {kb(item.html_tamanho)}.{" "}
              <a href={`/regras-e-processos/${item.id}/pagina`} target="_blank" rel="noopener" className="text-accent-light underline underline-offset-2">Ver em tela cheia</a>
            </p>
            <label className="flex min-h-10 items-center gap-2.5 text-sm text-ink">
              <input type="checkbox" name="removerHtml" className="h-5 w-5 accent-[var(--accent)]" />
              Remover a página atual
            </label>
          </>
        )}
      </div>

      {aviso && <p role="status" className="text-sm text-accent-pale">{aviso}</p>}
      {erro && <p role="alert" className="text-sm text-danger">{erro}</p>}
      <button type="submit" disabled={Boolean(andamento)} className="accent-button ui-label inline-flex min-h-11 items-center rounded-md px-5 disabled:opacity-60">
        <span className="text-xs">{andamento || (item ? "Salvar alterações" : "Criar documento")}</span>
      </button>
    </form>
  );
}
