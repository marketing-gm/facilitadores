"use client";

import { useEffect, useRef, useState, useTransition, type ClipboardEvent, type FormEvent } from "react";
import { inputClass } from "@/components/admin/input-class";
import { normalize } from "@/components/explorer-kit";
import { SETORES } from "@/config/ferramentas";
import { htmlParaMarkdown, tituloDe } from "@/lib/markdown";
import {
  adicionarPrompts,
  criarEtiqueta,
  excluirEtiqueta,
  excluirPrompt,
  lerPrompt,
  salvarEtiqueta,
  salvarPrompt,
  type Resposta,
} from "./actions";

export type Etiqueta = { id: string; nome: string };
export type PromptResumo = { id: string; titulo: string; ativo: boolean; position: number; setor: string; etiquetas: string[] };

const botao = "accent-button ui-label inline-flex min-h-11 items-center rounded-md px-5 disabled:opacity-60";
const botaoFantasma = "ghost-button ui-label inline-flex min-h-11 items-center rounded-md px-4 disabled:opacity-60";
const campoArquivo = `${inputClass} file:mr-3 file:rounded-md file:border-0 file:bg-accent/20 file:px-3 file:py-1.5 file:text-sm file:text-accent-pale`;
const FALHA: Resposta = { erro: "Não foi possível salvar. Confira a internet e tente de novo: o que você digitou continua aqui." };

/** Envia uma ação sem travar a tela e guarda a mensagem de retorno. */
function useAcao() {
  const [resposta, setResposta] = useState<Resposta>({});
  const [enviando, iniciar] = useTransition();
  const enviar = (acao: () => Promise<Resposta>, depois?: () => void) => {
    setResposta({});
    iniciar(async () => {
      try {
        const r = await acao();
        setResposta(r);
        if (r.ok) depois?.();
      } catch {
        setResposta(FALHA);
      }
    });
  };
  return { resposta, enviando, enviar };
}

function Aviso({ resposta }: { resposta: Resposta }) {
  if (resposta.erro) return <p role="alert" className="w-full rounded-lg border border-danger/40 bg-surface px-3 py-2 text-sm text-danger">{resposta.erro}</p>;
  if (resposta.ok) return <p role="status" className="w-full rounded-lg border border-line-active bg-accent/10 px-3 py-2 text-sm text-accent-pale">{resposta.ok}</p>;
  return null;
}

/** Texto formatado colado (Docs, Word, site) entra já em Markdown. */
function colar(e: ClipboardEvent<HTMLTextAreaElement>, definir: (v: string) => void) {
  const html = e.clipboardData.getData("text/html");
  const md = html ? htmlParaMarkdown(html) : null;
  if (!md) return;
  e.preventDefault();
  const { value, selectionStart, selectionEnd } = e.currentTarget;
  const antes = value.slice(0, selectionStart);
  // título ou lista colados no meio do texto começam em um bloco novo
  const novo = antes && !antes.endsWith("\n") && /^(#{1,6} |- |\d+\. |\||```)/.test(md) ? `\n\n${md}` : md;
  // insertText mantém o "desfazer" do navegador
  if (!document.execCommand("insertText", false, novo)) definir(antes + novo + value.slice(selectionEnd));
}

function CampoTexto({ valor, definir, linhas, obrigatorio }: { valor: string; definir: (v: string) => void; linhas: number; obrigatorio: boolean }) {
  return (
    <textarea
      name="conteudo"
      aria-label="Texto do prompt"
      value={valor}
      onChange={(e) => definir(e.target.value)}
      onPaste={(e) => colar(e, definir)}
      required={obrigatorio}
      rows={linhas}
      placeholder="Cole aqui o texto do prompt…"
      className={`${inputClass} font-mono`}
    />
  );
}

function CampoSetor({ valor, definir }: { valor: string; definir: (v: string) => void }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-ink">Setor <span className="text-accent-light">*</span></span>
      <select name="setor" required value={valor} onChange={(e) => definir(e.target.value)} className={inputClass}>
        <option value="" disabled>Escolha o setor</option>
        {SETORES.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
    </label>
  );
}

/** Marcas de etiqueta (várias por prompt). */
function Marcas({ etiquetas, marcadas, definir }: { etiquetas: Etiqueta[]; marcadas: string[]; definir: (v: string[]) => void }) {
  if (etiquetas.length === 0) return <p className="text-xs text-muted">Crie etiquetas abaixo para poder marcar.</p>;
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold text-ink">Etiquetas</legend>
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        {etiquetas.map((e) => (
          <label key={e.id} className="flex min-h-10 items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              name="etiquetas"
              value={e.id}
              checked={marcadas.includes(e.id)}
              onChange={(ev) => definir(ev.target.checked ? [...marcadas, e.id] : marcadas.filter((x) => x !== e.id))}
              className="h-5 w-5 accent-[var(--accent)]"
            />
            {e.nome}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const VAZIO = { nome: "", conteudo: "", setor: "", etiquetas: [] as string[] };

function NovoPrompt({ etiquetas, aoMudar }: { etiquetas: Etiqueta[]; aoMudar: (sujo: boolean) => void }) {
  const [modo, setModo] = useState<"texto" | "arquivo">("texto");
  const [dados, setDados] = useState(VAZIO);
  const arquivo = useRef<HTMLInputElement>(null);
  const { resposta, enviando, enviar } = useAcao();
  const mudar = (parte: Partial<typeof VAZIO>) => setDados((d) => ({ ...d, ...parte }));

  const sujo = Boolean(dados.nome || dados.conteudo);
  useEffect(() => aoMudar(sujo), [sujo, aoMudar]);

  const submeter = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (modo === "texto") fd.delete("arquivos");
    else fd.delete("conteudo");
    enviar(
      () => adicionarPrompts(fd),
      () => {
        // setor e etiquetas ficam marcados para cadastrar o próximo
        // o texto colado só é limpo quando foi ele que entrou: enviar arquivo não apaga o rascunho
        mudar(modo === "texto" ? { nome: "", conteudo: "" } : { nome: "" });
        if (arquivo.current) arquivo.current.value = "";
      },
    );
  };

  const aba = (ativa: boolean) =>
    `ui-label min-h-10 flex-1 rounded-md border px-3 text-xs transition ${ativa ? "border-accent-light bg-accent/25 text-accent-pale" : "border-accent/35 text-accent-light hover:bg-accent/15"}`;

  return (
    <form onSubmit={submeter} className="space-y-4 rounded-xl border border-line-active bg-accent/5 p-4 sm:p-5">
      <div className="flex gap-2" role="group" aria-label="Como enviar">
        <button type="button" aria-pressed={modo === "texto"} onClick={() => setModo("texto")} className={aba(modo === "texto")}>Colar texto</button>
        <button type="button" aria-pressed={modo === "arquivo"} onClick={() => setModo("arquivo")} className={aba(modo === "arquivo")}>Enviar arquivo</button>
      </div>

      <div hidden={modo !== "texto"}>
        <CampoTexto valor={dados.conteudo} definir={(v) => mudar({ conteudo: v })} linhas={10} obrigatorio={modo === "texto"} />
        <p className="mt-1 text-xs text-muted">É salvo em Markdown (.md). Ao colar de um documento ou site, títulos, listas e negrito são mantidos.</p>
      </div>
      <div hidden={modo !== "arquivo"}>
        <input ref={arquivo} type="file" name="arquivos" aria-label="Arquivos .md ou .txt" accept=".md,.markdown,.txt,text/markdown,text/plain" multiple required={modo === "arquivo"} className={campoArquivo} />
        <p className="mt-1 text-xs text-muted">Cada arquivo vira um prompt. Até 300 KB por arquivo.</p>
      </div>

      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-ink">Nome do prompt</span>
        <input
          name="nome"
          value={dados.nome}
          onChange={(e) => mudar({ nome: e.target.value })}
          maxLength={120}
          placeholder={(modo === "texto" && tituloDe(dados.conteudo)) || "Ex.: Follow-up pós-reunião"}
          className={inputClass}
        />
        <span className="mt-1 block text-xs text-muted">É o nome que a equipe vê. Vazio: usa o título ou a primeira linha do texto.</span>
      </label>
      <CampoSetor valor={dados.setor} definir={(v) => mudar({ setor: v })} />
      <Marcas etiquetas={etiquetas} marcadas={dados.etiquetas} definir={(v) => mudar({ etiquetas: v })} />
      <div className="flex flex-wrap items-center gap-2">
        <button type="submit" disabled={enviando} className={botao}><span className="text-xs">{enviando ? "Salvando…" : "Salvar na galeria"}</span></button>
        <Aviso resposta={resposta} />
      </div>
    </form>
  );
}

function Editor({ prompt, etiquetas, conteudoInicial, aoMudar }: { prompt: PromptResumo; etiquetas: Etiqueta[]; conteudoInicial: string; aoMudar: (sujo: boolean) => void }) {
  const inicial = { titulo: prompt.titulo, conteudo: conteudoInicial, setor: prompt.setor, etiquetas: prompt.etiquetas, ativo: prompt.ativo, position: String(prompt.position) };
  const [dados, setDados] = useState(inicial);
  const [salvo, setSalvo] = useState(inicial);
  const { resposta, enviando, enviar } = useAcao();
  const mudar = (parte: Partial<typeof inicial>) => setDados((d) => ({ ...d, ...parte }));

  const sujo = JSON.stringify(dados) !== JSON.stringify(salvo);
  useEffect(() => aoMudar(sujo), [sujo, aoMudar]);

  const submeter = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const enviado = dados;
    enviar(() => salvarPrompt(fd), () => setSalvo(enviado));
  };

  const excluir = () => {
    if (window.confirm(`Excluir o prompt "${prompt.titulo}"? Isso não pode ser desfeito.`)) enviar(() => excluirPrompt(prompt.id));
  };

  return (
    <form onSubmit={submeter} className="space-y-4 border-t border-line p-4 sm:p-5">
      <input type="hidden" name="id" value={prompt.id} />
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-ink">Nome do prompt <span className="text-accent-light">*</span></span>
        <input name="titulo" value={dados.titulo} onChange={(e) => mudar({ titulo: e.target.value })} required maxLength={120} className={inputClass} />
      </label>
      <div>
        <p className="mb-1.5 text-sm font-semibold text-ink">Prompt (Markdown) <span className="text-accent-light">*</span></p>
        <CampoTexto valor={dados.conteudo} definir={(v) => mudar({ conteudo: v })} linhas={12} obrigatorio />
      </div>
      <CampoSetor valor={dados.setor} definir={(v) => mudar({ setor: v })} />
      <Marcas etiquetas={etiquetas} marcadas={dados.etiquetas} definir={(v) => mudar({ etiquetas: v })} />
      <div className="grid gap-3.5 sm:grid-cols-2">
        <label className="flex min-h-10 items-center gap-2.5 text-sm font-semibold text-ink">
          <input type="checkbox" name="ativo" checked={dados.ativo} onChange={(e) => mudar({ ativo: e.target.checked })} className="h-5 w-5 accent-[var(--accent)]" />
          Aparece no site
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-ink">Ordem</span>
          <input type="number" name="position" inputMode="numeric" step={1} value={dados.position} onChange={(e) => mudar({ position: e.target.value })} className={inputClass} />
          <span className="mt-1 block text-xs text-muted">Número menor aparece primeiro.</span>
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="submit" disabled={enviando} className={botao}><span className="text-xs">{enviando ? "Salvando…" : "Salvar alterações"}</span></button>
        <button type="button" disabled={enviando} onClick={excluir} className={`${botaoFantasma} text-danger`}><span className="text-xs">Excluir</span></button>
        <Aviso resposta={sujo && resposta.ok ? {} : resposta} />
      </div>
    </form>
  );
}

/** Um prompt na lista. O texto só é buscado na primeira abertura; fechado, o editor guarda o que foi digitado. */
function ItemPrompt({ prompt, etiquetas, escondido, marcar }: { prompt: PromptResumo; etiquetas: Etiqueta[]; escondido: boolean; marcar: (id: string, sujo: boolean) => void }) {
  const [aberto, setAberto] = useState(false);
  const [conteudo, setConteudo] = useState<string | null>(null);
  const [erro, setErro] = useState("");
  const [sujo, setSujo] = useState(false);
  const carregando = useRef(false);

  // estável para o editor não redisparar o aviso a cada render
  const [aoMudar] = useState(() => (v: boolean) => {
    setSujo(v);
    marcar(prompt.id, v);
  });

  const abrir = async () => {
    setAberto((a) => !a);
    if (conteudo !== null || carregando.current) return;
    carregando.current = true;
    setErro("");
    try {
      const r = await lerPrompt(prompt.id);
      if ("erro" in r) setErro(r.erro);
      else setConteudo(r.conteudo);
    } catch {
      setErro("Não foi possível carregar. Feche e abra de novo.");
    }
    carregando.current = false;
  };

  const nomes = etiquetas.filter((e) => prompt.etiquetas.includes(e.id)).map((e) => e.nome);

  return (
    <div hidden={escondido} className="rounded-xl border border-line bg-surface">
      <button type="button" aria-expanded={aberto} onClick={abrir} className="flex min-h-14 w-full items-center justify-between gap-3 px-4 py-3 text-left sm:px-5">
        <span className="min-w-0">
          <span className="block truncate font-display text-base font-bold uppercase tracking-tight text-ink">{prompt.titulo}</span>
          <span className="block truncate text-xs text-soft">
            {sujo && <span className="font-semibold text-accent-light">Não salvo · </span>}
            {prompt.setor} · {nomes.join(", ") || "Sem etiqueta"}
            {prompt.ativo ? "" : " · oculto"}
          </span>
        </span>
        <span className="ui-label flex-none text-xs text-accent-light">{aberto ? "Fechar" : "Editar"}</span>
      </button>
      <div hidden={!aberto}>
        {conteudo !== null ? (
          <Editor prompt={prompt} etiquetas={etiquetas} conteudoInicial={conteudo} aoMudar={aoMudar} />
        ) : (
          <p role="status" className={`border-t border-line p-4 text-sm ${erro ? "text-danger" : "text-soft"}`}>{erro || "Carregando…"}</p>
        )}
      </div>
    </div>
  );
}

function LinhaEtiqueta({ etiqueta }: { etiqueta: Etiqueta }) {
  const [nome, setNome] = useState(etiqueta.nome);
  const { resposta, enviando, enviar } = useAcao();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        enviar(() => salvarEtiqueta(etiqueta.id, nome));
      }}
      className="flex flex-wrap items-center gap-2 rounded-xl border border-line bg-surface p-3"
    >
      <input value={nome} onChange={(e) => setNome(e.target.value)} required maxLength={40} aria-label={`Nome da etiqueta ${etiqueta.nome}`} className={`${inputClass} min-w-0 flex-1 basis-40`} />
      <button type="submit" disabled={enviando} className={botaoFantasma}><span className="text-xs">Renomear</span></button>
      <button
        type="button"
        disabled={enviando}
        onClick={() => {
          if (window.confirm(`Excluir a etiqueta "${etiqueta.nome}"? Os prompts continuam, só sem ela.`)) enviar(() => excluirEtiqueta(etiqueta.id));
        }}
        className={`${botaoFantasma} text-danger`}
      >
        <span className="text-xs">Excluir</span>
      </button>
      <Aviso resposta={resposta} />
    </form>
  );
}

function NovaEtiqueta() {
  const [nome, setNome] = useState("");
  const { resposta, enviando, enviar } = useAcao();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        enviar(() => criarEtiqueta(nome), () => setNome(""));
      }}
      className="flex flex-wrap items-center gap-2 rounded-xl border border-line-active bg-accent/5 p-3"
    >
      <input value={nome} onChange={(e) => setNome(e.target.value)} required maxLength={40} placeholder="Nova etiqueta" aria-label="Nome da nova etiqueta" className={`${inputClass} min-w-0 flex-1 basis-40`} />
      <button type="submit" disabled={enviando} className={botao}><span className="text-xs">{enviando ? "Criando…" : "Criar etiqueta"}</span></button>
      <Aviso resposta={resposta} />
    </form>
  );
}

export default function PainelPrompts({ etiquetas, prompts }: { etiquetas: Etiqueta[]; prompts: PromptResumo[] }) {
  const [busca, setBusca] = useState("");
  const pendentes = useRef(new Set<string>());
  const [marcar] = useState(() => (id: string, sujo: boolean) => {
    if (sujo) pendentes.current.add(id);
    else pendentes.current.delete(id);
  });
  const [marcarNovo] = useState(() => (sujo: boolean) => marcar("novo", sujo));

  // avisa antes de fechar ou recarregar a aba com algo digitado e não salvo
  useEffect(() => {
    const avisar = (e: BeforeUnloadEvent) => {
      if (pendentes.current.size) e.preventDefault();
    };
    window.addEventListener("beforeunload", avisar);
    return () => window.removeEventListener("beforeunload", avisar);
  }, []);

  // prompt excluído não conta mais como pendente
  useEffect(() => {
    const vivos = new Set(["novo", ...prompts.map((p) => p.id)]);
    pendentes.current.forEach((id) => vivos.has(id) || pendentes.current.delete(id));
  }, [prompts]);

  const nomeDe = new Map(etiquetas.map((e) => [e.id, e.nome]));
  const termos = normalize(busca).split(/\s+/).filter(Boolean);
  const combina = (p: PromptResumo) => {
    const alvo = normalize(`${p.titulo} ${p.setor} ${p.etiquetas.map((id) => nomeDe.get(id) ?? "").join(" ")}`);
    return termos.every((t) => alvo.includes(t));
  };
  const visiveis = new Set(prompts.filter(combina).map((p) => p.id));

  return (
    <div className="space-y-8">
      <section aria-labelledby="enviar">
        <h2 id="enviar" className="eyebrow mb-3">Novo prompt</h2>
        <NovoPrompt etiquetas={etiquetas} aoMudar={marcarNovo} />
      </section>

      <section aria-labelledby="lista">
        <h2 id="lista" className="eyebrow mb-3">Prompts ({prompts.length})</h2>
        <div className="space-y-3">
          {prompts.length === 0 && <p className="text-sm text-muted">Nenhum prompt ainda. Cole um texto acima.</p>}
          {prompts.length > 5 && (
            <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar por nome, setor ou etiqueta…" aria-label="Buscar prompt" className={inputClass} />
          )}
          {prompts.length > 0 && visiveis.size === 0 && <p className="text-sm text-muted">Nenhum prompt encontrado.</p>}
          {prompts.map((p) => (
            <ItemPrompt key={p.id} prompt={p} etiquetas={etiquetas} escondido={!visiveis.has(p.id)} marcar={marcar} />
          ))}
        </div>
      </section>

      <section aria-labelledby="etiquetas">
        <h2 id="etiquetas" className="eyebrow mb-3">Etiquetas</h2>
        <div className="space-y-2.5">
          {etiquetas.map((e) => (
            <LinhaEtiqueta key={e.id} etiqueta={e} />
          ))}
          <NovaEtiqueta />
        </div>
      </section>
    </div>
  );
}
