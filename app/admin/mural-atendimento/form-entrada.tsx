"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, ImagePlus, X } from "lucide-react";
import { inputClass } from "@/components/admin/input-class";
import { BUS_MURAL, MAX_DESTAQUES, MAX_IMAGENS, NOME_CATEGORIA, urlPrint, type Categoria } from "@/config/mural-atendimento";
import { MAX_ARQUIVO } from "@/lib/regras";
import { enviarPrint, salvarEntrada } from "./actions";

export type EntradaAdmin = {
  id: string;
  categoria: Categoria;
  bu: string | null;
  vendedor: string;
  titulo: string;
  resumo: string;
  destaques: string[];
  cliente: string | null;
  imagens: string[];
  link_url: string | null;
  link_rotulo: string | null;
  ativo: boolean;
  position: number;
};

const rotulo = "mb-1.5 block text-sm font-semibold text-ink";
const botaoMini = "ghost-button grid h-9 w-9 place-items-center rounded-md disabled:opacity-40";
const kb = (b: number) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} MB`);

/** Prints de tela costumam passar de 4 MB: reduz para no máximo 1800 px e salva como JPG. Se algo falhar, envia o original. */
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

// Formulário de cadastro/edição de um atendimento do mural. Precisa de JavaScript: envio e ordem dos prints.
export default function FormEntrada({ item }: { item?: EntradaAdmin }) {
  const router = useRouter();
  const envioRef = useRef<HTMLInputElement>(null);
  const [imagens, setImagens] = useState<string[]>(item?.imagens ?? []);
  const [idCriado, setIdCriado] = useState("");
  const [andamento, setAndamento] = useState("");
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");

  function mover(de: number, para: number) {
    if (para < 0 || para >= imagens.length) return;
    const lista = [...imagens];
    [lista[de], lista[para]] = [lista[para], lista[de]];
    setImagens(lista);
  }

  async function enviar(arquivos: FileList | null) {
    if (!arquivos?.length) return;
    setErro("");
    setAviso("");
    const lista = [...arquivos];
    if (imagens.length + lista.length > MAX_IMAGENS) {
      if (envioRef.current) envioRef.current.value = "";
      return setErro(`Cada atendimento aceita até ${MAX_IMAGENS} prints. Já há ${imagens.length}.`);
    }
    const novos: string[] = [];
    try {
      for (let i = 0; i < lista.length; i++) {
        setAndamento(`Enviando print ${i + 1} de ${lista.length}…`);
        const arquivo = await reduzir(lista[i]);
        if (arquivo.size > MAX_ARQUIVO) {
          setErro(`“${lista[i].name}” tem ${kb(arquivo.size)} e o máximo é ${kb(MAX_ARQUIVO)}. Tire um print menor.`);
          continue;
        }
        const dados = new FormData();
        dados.set("arquivo", arquivo);
        const r = await enviarPrint(dados);
        if (r.erro || !r.id) {
          setErro(r.erro ?? "Não foi possível enviar a imagem.");
          continue;
        }
        novos.push(r.id);
      }
      if (novos.length) {
        setImagens((atual) => [...atual, ...novos]);
        setAviso(`${novos.length} print${novos.length > 1 ? "s" : ""} enviado${novos.length > 1 ? "s" : ""}. Falta salvar o atendimento.`);
      }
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
    dados.delete("arquivo");
    setErro("");
    setAviso("");
    setAndamento("Salvando…");
    try {
      const r = await salvarEntrada(dados);
      if (r.erro || !r.id) return setErro(r.erro ?? "Não foi possível salvar.");
      if (!item) setIdCriado(r.id);
      router.replace(`/admin/mural-atendimento?ok=${encodeURIComponent(item ? "Alterações salvas." : "Atendimento cadastrado.")}`);
      router.refresh();
    } catch {
      setErro("Falha ao salvar. Confira a conexão e tente de novo.");
    } finally {
      setAndamento("");
    }
  }

  return (
    <form onSubmit={salvar} className="space-y-5">
      <div className="grid gap-3.5 sm:grid-cols-3">
        <label className="block">
          <span className={rotulo}>Categoria <span className="text-accent-light">*</span></span>
          <select name="categoria" defaultValue={item?.categoria ?? "referencia"} className={inputClass}>
            <option value="referencia">⭐ {NOME_CATEGORIA.referencia} (exemplo a replicar)</option>
            <option value="evitar">⚠️ {NOME_CATEGORIA.evitar} (erro a evitar)</option>
          </select>
        </label>
        <label className="block">
          <span className={rotulo}>BU</span>
          <select name="bu" defaultValue={item?.bu ?? ""} className={inputClass}>
            <option value="">Sem BU</option>
            {BUS_MURAL.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        </label>
        <label className="block">
          <span className={rotulo}>Vendedor(a) <span className="text-accent-light">*</span></span>
          <input name="vendedor" required maxLength={80} defaultValue={item?.vendedor ?? ""} placeholder="Erika Magalhães" className={inputClass} />
        </label>
      </div>

      <label className="block">
        <span className={rotulo}>Título <span className="text-accent-light">*</span></span>
        <input name="titulo" required maxLength={160} defaultValue={item?.titulo ?? ""} placeholder="Ex.: Contorna a objeção de preço e fecha no mesmo dia" className={inputClass} />
      </label>

      <label className="block">
        <span className={rotulo}>Por que é um bom exemplo (ou o que deu errado)</span>
        <textarea name="resumo" rows={4} maxLength={3000} defaultValue={item?.resumo ?? ""} className={inputClass} />
        <span className="mt-1 block text-xs text-muted">Conte em poucas linhas o contexto e o resultado. Aparece no cartão.</span>
      </label>

      <label className="block">
        <span className={rotulo}>Pontos de destaque</span>
        <textarea name="destaques" rows={4} defaultValue={item?.destaques.join("\n") ?? ""} placeholder={"Um ponto por linha\nPergunta antes de apresentar o preço\nAncora no objetivo do aluno"} className={inputClass} />
        <span className="mt-1 block text-xs text-muted">Um por linha, até {MAX_DESTAQUES}. No 5 estrelas aparecem como “o que replicar”; no “Como não fazer”, como “o que evitar”.</span>
      </label>

      <div className="rounded-xl border border-line bg-surface-2 p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-semibold text-ink">Prints da conversa ({imagens.length}/{MAX_IMAGENS})</span>
          <button type="button" onClick={() => envioRef.current?.click()} disabled={Boolean(andamento) || imagens.length >= MAX_IMAGENS} className="ghost-button inline-flex min-h-10 items-center gap-2 rounded-md px-3 text-xs font-semibold disabled:opacity-50">
            <ImagePlus className="h-4 w-4" aria-hidden /> Enviar prints
          </button>
          <input ref={envioRef} type="file" name="arquivo" accept="image/png,image/jpeg,image/webp,image/gif" multiple hidden onChange={(e) => enviar(e.target.files)} />
        </div>
        <p className="mb-3 text-xs text-muted">
          Fica visível para todos que entram com a senha do site. <strong className="text-ink">Cubra nome, telefone, CPF, e-mail e endereço do cliente</strong> antes de enviar
          (comprovantes de pagamento têm tudo isso). Imagens grandes são reduzidas sozinhas. A ordem abaixo é a da exibição.
        </p>
        {imagens.length === 0 ? (
          <p className="text-sm text-muted">Nenhum print ainda.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {imagens.map((id, i) => (
              <li key={id} className="rounded-lg border border-line bg-surface p-2">
                <input type="hidden" name="imagens" value={id} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={urlPrint(id)} alt={`Print ${i + 1}`} loading="lazy" className="aspect-[3/4] w-full rounded object-cover object-top" />
                <div className="mt-2 flex items-center justify-between gap-1">
                  <button type="button" aria-label={`Mover print ${i + 1} para a esquerda`} onClick={() => mover(i, i - 1)} disabled={i === 0} className={botaoMini}><ArrowLeft className="h-4 w-4" /></button>
                  <button type="button" aria-label={`Remover print ${i + 1}`} onClick={() => setImagens(imagens.filter((x) => x !== id))} className={`${botaoMini} text-danger`}><X className="h-4 w-4" /></button>
                  <button type="button" aria-label={`Mover print ${i + 1} para a direita`} onClick={() => mover(i, i + 1)} disabled={i === imagens.length - 1} className={botaoMini}><ArrowRight className="h-4 w-4" /></button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2">
        <label className="block">
          <span className={rotulo}>Link do vídeo ou da conversa completa</span>
          <input name="link_url" type="url" maxLength={500} defaultValue={item?.link_url ?? ""} placeholder="https://…" className={inputClass} />
          <span className="mt-1 block text-xs text-muted">Vídeos não são enviados para o sistema: coloque o link (Drive, Notion, YouTube não listado…).</span>
        </label>
        <label className="block">
          <span className={rotulo}>Texto do botão do link</span>
          <input name="link_rotulo" maxLength={60} defaultValue={item?.link_rotulo ?? ""} placeholder="Ver vídeo do atendimento" className={inputClass} />
        </label>
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2">
        <label className="block">
          <span className={rotulo}>Cliente (identificação protegida)</span>
          <input name="cliente" maxLength={60} defaultValue={item?.cliente ?? ""} placeholder="final 8458" className={inputClass} />
          <span className="mt-1 block text-xs text-muted">Só o final do telefone ou um apelido. Número completo e CPF são recusados.</span>
        </label>
        <label className="block">
          <span className={rotulo}>Ordem</span>
          <input name="position" type="number" inputMode="numeric" defaultValue={item?.position ?? 0} className={inputClass} />
          <span className="mt-1 block text-xs text-muted">Menor número aparece primeiro.</span>
        </label>
      </div>

      <label className="flex min-h-10 items-center gap-2.5 text-sm text-ink">
        <input type="checkbox" name="ativo" defaultChecked={item?.ativo ?? true} className="h-5 w-5 accent-[var(--accent)]" />
        Visível para a equipe <span className="text-xs text-muted">(desmarque para guardar sem publicar)</span>
      </label>

      {erro && <p role="alert" className="rounded-lg border border-danger/40 bg-surface px-4 py-3 text-sm text-danger">{erro}</p>}
      {aviso && <p role="status" className="rounded-lg border border-line-active bg-accent/10 px-4 py-3 text-sm text-accent-pale">{aviso}</p>}

      <button type="submit" disabled={Boolean(andamento)} className="accent-button ui-label inline-flex min-h-11 items-center rounded-md px-6 disabled:opacity-60">
        <span className="text-xs">{andamento || (item ? "Salvar alterações" : "Cadastrar atendimento")}</span>
      </button>
    </form>
  );
}
