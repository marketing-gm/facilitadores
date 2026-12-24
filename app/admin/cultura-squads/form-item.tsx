"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, X } from "lucide-react";
import { inputClass } from "@/components/admin/input-class";
import { AJUDA_SECAO, NOME_SECAO, SECOES, urlImagem, type Secao } from "@/config/cultura-squads";
import { MAX_ARQUIVO } from "@/lib/regras";
import { enviarImagem, salvarItem } from "./actions";

export type ItemAdmin = {
  id: string;
  secao: Secao;
  rotulo: string | null;
  titulo: string;
  texto: string;
  imagem: string | null;
  video: string | null;
  link_url: string | null;
  link_rotulo: string | null;
  ativo: boolean;
  position: number;
};

const rotuloClass = "mb-1.5 block text-sm font-semibold text-ink";
const kb = (b: number) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} MB`);

/** Fotos passam fácil de 4 MB: reduz para no máximo 1800 px e salva como JPG. Se algo falhar, envia o original. */
async function reduzir(arquivo: File): Promise<File> {
  if (!/^image\/(png|jpeg|webp)$/.test(arquivo.type) || arquivo.size < 900 * 1024) return arquivo;
  try {
    const bmp = await createImageBitmap(arquivo);
    const escala = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * escala);
    canvas.height = Math.round(bmp.height * escala);
    const ctx = canvas.getContext("2d");
    if (!ctx) return arquivo;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/jpeg", 0.85));
    if (!blob || blob.size >= arquivo.size) return arquivo;
    return new File([blob], arquivo.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return arquivo;
  }
}

// Formulário de cadastro/edição de um item da página Cultura e Squads. Precisa de JavaScript: envio da imagem.
export default function FormItem({ item, secaoInicial }: { item?: ItemAdmin; secaoInicial?: Secao }) {
  const router = useRouter();
  const envioRef = useRef<HTMLInputElement>(null);
  const [secao, setSecao] = useState<Secao>(item?.secao ?? secaoInicial ?? "arquivo");
  const [imagem, setImagem] = useState<string>(item?.imagem ?? "");
  const [video, setVideo] = useState<string>(item?.video ?? "");
  const [idCriado, setIdCriado] = useState("");
  const [andamento, setAndamento] = useState("");
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");

  async function enviar(arquivos: FileList | null) {
    const original = arquivos?.[0];
    if (!original) return;
    setErro("");
    setAviso("");
    try {
      setAndamento("Enviando imagem…");
      const arquivo = await reduzir(original);
      if (arquivo.size > MAX_ARQUIVO) return setErro(`“${original.name}” tem ${kb(arquivo.size)} e o máximo é ${kb(MAX_ARQUIVO)}. Use uma imagem menor.`);
      const dados = new FormData();
      dados.set("arquivo", arquivo);
      const r = await enviarImagem(dados);
      if (r.erro || !r.id) return setErro(r.erro ?? "Não foi possível enviar a imagem.");
      setImagem(r.id);
      setAviso("Imagem enviada. Falta salvar o item.");
    } catch {
      setErro("Falha no envio. Confira a conexão e tente de novo.");
    } finally {
      setAndamento("");
      if (envioRef.current) envioRef.current.value = "";
    }
  }

  async function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const dados = new FormData(event.currentTarget);
    dados.set("id", item?.id ?? idCriado);
    dados.set("imagem", imagem);
    dados.set("video", video);
    dados.delete("arquivo");
    setErro("");
    setAviso("");
    setAndamento("Salvando…");
    try {
      const r = await salvarItem(dados);
      if (r.erro || !r.id) return setErro(r.erro ?? "Não foi possível salvar.");
      if (!item) setIdCriado(r.id);
      router.replace(`/admin/cultura-squads?ok=${encodeURIComponent(item ? "Alterações salvas." : "Item cadastrado.")}`);
      router.refresh();
    } catch {
      setErro("Falha ao salvar. Confira a conexão e tente de novo.");
    } finally {
      setAndamento("");
    }
  }

  return (
    <form onSubmit={salvar} className="space-y-5">
      <label className="block">
        <span className={rotuloClass}>Seção <span className="text-accent-light">*</span></span>
        <select name="secao" value={secao} onChange={(e) => setSecao(e.target.value as Secao)} className={inputClass}>
          {SECOES.map((s) => <option key={s} value={s}>{NOME_SECAO[s]}</option>)}
        </select>
        <span className="mt-1 block text-xs text-muted">{AJUDA_SECAO[secao]}</span>
      </label>

      {secao === "squad" && (
        <label className="block">
          <span className={rotuloClass}>Rótulo</span>
          <input name="rotulo" maxLength={60} defaultValue={item?.rotulo ?? ""} placeholder="Squad 1" className={inputClass} />
        </label>
      )}

      {secao !== "capa" && (
        <label className="block">
          <span className={rotuloClass}>{secao === "squad" ? "Nome do squad" : secao === "cancao" ? "Título da canção" : "Legenda (opcional)"} {secao !== "arquivo" && <span className="text-accent-light">*</span>}</span>
          <input name="titulo" maxLength={160} defaultValue={item?.titulo ?? ""} placeholder={secao === "squad" ? "Psiclosers" : secao === "cancao" ? "Venda ou será vendido" : "Comemoração da meta de março"} className={inputClass} />
        </label>
      )}

      {secao === "squad" && (
        <label className="block">
          <span className={rotuloClass}>Tema</span>
          <input name="texto" maxLength={300} defaultValue={item?.texto ?? ""} placeholder="Quem vende CPPEM" className={inputClass} />
        </label>
      )}

      {secao === "cancao" && (
        <label className="block">
          <span className={rotuloClass}>Letra <span className="text-accent-light">*</span></span>
          <textarea name="texto" rows={9} maxLength={4000} defaultValue={item?.texto ?? ""} className={inputClass} />
          <span className="mt-1 block text-xs text-muted">Cada linha vira uma linha na tela; deixe uma linha em branco entre as estrofes.</span>
        </label>
      )}

      {secao !== "cancao" && secao !== "squad" && <input type="hidden" name="texto" value="" />}

      {secao !== "cancao" && (
        <div className="rounded-xl border border-line bg-surface-2 p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold text-ink">{secao === "squad" ? "Escudo" : secao === "capa" ? "Imagem da capa" : video ? "Capa do vídeo" : "Foto"}{secao === "arquivo" && !video ? " (ou só o link do vídeo)" : ""}</span>
            <button type="button" onClick={() => envioRef.current?.click()} disabled={Boolean(andamento)} className="ghost-button inline-flex min-h-10 items-center gap-2 rounded-md px-3 text-xs font-semibold disabled:opacity-50">
              <ImagePlus className="h-4 w-4" aria-hidden /> {imagem ? "Trocar imagem" : "Enviar imagem"}
            </button>
            <input ref={envioRef} type="file" name="arquivo" accept="image/png,image/jpeg,image/webp,image/gif" hidden onChange={(e) => enviar(e.target.files)} />
          </div>
          <p className="mb-3 text-xs text-muted">
            Fica visível para todos que entram com a senha do site. Confira se não aparece <strong className="text-ink">dado pessoal de cliente</strong> (nome, telefone, CPF, e-mail,
            endereço) e se as pessoas fotografadas autorizaram. Imagens grandes são reduzidas sozinhas.
          </p>
          {imagem ? (
            <div className="relative inline-block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={urlImagem(imagem)} alt="Imagem enviada" className="max-h-60 rounded-lg border border-line" />
              <button type="button" aria-label="Remover imagem" onClick={() => setImagem("")} className="absolute right-1.5 top-1.5 grid h-9 w-9 place-items-center rounded-full bg-black/70 text-white hover:bg-black/90"><X className="h-4 w-4" /></button>
            </div>
          ) : (
            <p className="text-sm text-muted">Nenhuma imagem.</p>
          )}
        </div>
      )}

      {secao === "arquivo" && video && (
        <div className="rounded-xl border border-line bg-surface-2 p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold text-ink">Vídeo guardado no sistema</span>
            <button type="button" onClick={() => setVideo("")} className="ghost-button inline-flex min-h-10 items-center gap-2 rounded-md px-3 text-xs font-semibold text-danger">
              <X className="h-4 w-4" aria-hidden /> Remover vídeo
            </button>
          </div>
          <video controls playsInline preload="none" poster={imagem ? urlImagem(imagem) : undefined} src={urlImagem(video)} className="max-h-72 rounded-lg border border-line bg-black" />
          <p className="mt-2 text-xs text-muted">Novos vídeos não são enviados por aqui (são pesados): coloque o link abaixo ou peça a importação.</p>
        </div>
      )}

      {secao === "arquivo" && (
        <div className="grid gap-3.5 sm:grid-cols-2">
          <label className="block">
            <span className={rotuloClass}>Link do vídeo</span>
            <input name="link_url" type="url" maxLength={500} defaultValue={item?.link_url ?? ""} placeholder="https://…" className={inputClass} />
            <span className="mt-1 block text-xs text-muted">Vídeos não são enviados para o sistema: coloque o link (Drive, YouTube não listado, Notion…).</span>
          </label>
          <label className="block">
            <span className={rotuloClass}>Texto do botão do link</span>
            <input name="link_rotulo" maxLength={60} defaultValue={item?.link_rotulo ?? ""} placeholder="Ver vídeo" className={inputClass} />
          </label>
        </div>
      )}

      <label className="block sm:max-w-xs">
        <span className={rotuloClass}>Ordem</span>
        <input name="position" type="number" inputMode="numeric" defaultValue={item?.position ?? 0} className={inputClass} />
        <span className="mt-1 block text-xs text-muted">Menor número aparece primeiro, dentro da seção.</span>
      </label>

      <label className="flex min-h-10 items-center gap-2.5 text-sm text-ink">
        <input type="checkbox" name="ativo" defaultChecked={item?.ativo ?? true} className="h-5 w-5 accent-[var(--accent)]" />
        Visível para a equipe <span className="text-xs text-muted">(desmarque para guardar sem publicar)</span>
      </label>

      {erro && <p role="alert" className="rounded-lg border border-danger/40 bg-surface px-4 py-3 text-sm text-danger">{erro}</p>}
      {aviso && <p role="status" className="rounded-lg border border-line-active bg-accent/10 px-4 py-3 text-sm text-accent-pale">{aviso}</p>}

      <button type="submit" disabled={Boolean(andamento)} className="accent-button ui-label inline-flex min-h-11 items-center rounded-md px-6 disabled:opacity-60">
        <span className="text-xs">{andamento || (item ? "Salvar alterações" : "Cadastrar item")}</span>
      </button>
    </form>
  );
}
