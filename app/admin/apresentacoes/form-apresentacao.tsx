"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { inputClass } from "@/components/admin/input-class";
import { formatarTamanho, MAX_ARQUIVO, TAMANHO_PARTE } from "@/lib/apresentacoes";
import { concluirEnvio, enviarParte, salvarApresentacao } from "./actions";

export type ApresentacaoAdmin = {
  id: string;
  nome: string;
  descricao: string;
  url: string | null;
  ativo: boolean;
  position: number;
  arquivo_nome: string | null;
  arquivo_tamanho: number | null;
};

// Formulário de cadastro/edição. Precisa de JavaScript porque o arquivo é enviado em partes.
export default function FormApresentacao({ item }: { item?: ApresentacaoAdmin }) {
  const router = useRouter();
  const arquivoRef = useRef<HTMLInputElement>(null);
  // se o envio do arquivo falhar num cadastro novo, tentar de novo atualiza o mesmo item (não duplica)
  const [idCriado, setIdCriado] = useState("");
  const [andamento, setAndamento] = useState("");
  const [erro, setErro] = useState("");

  async function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const dados = new FormData(form);
    const arquivo = arquivoRef.current?.files?.[0];
    dados.delete("arquivo");
    dados.set("id", item?.id ?? idCriado);
    dados.set("temArquivo", arquivo ? "1" : "");
    setErro("");

    if (arquivo && !/\.html?$/i.test(arquivo.name)) return setErro("O arquivo precisa ser .html.");
    if (arquivo && arquivo.size === 0) return setErro("O arquivo está vazio.");
    if (arquivo && arquivo.size > MAX_ARQUIVO) {
      return setErro(`O arquivo tem ${formatarTamanho(arquivo.size)}. O máximo é ${formatarTamanho(MAX_ARQUIVO)}; para arquivos maiores, use o link.`);
    }

    setAndamento("Salvando…");
    try {
      const salvo = await salvarApresentacao(dados);
      if (salvo.erro || !salvo.id) return setErro(salvo.erro ?? "Não foi possível salvar.");
      if (!item) setIdCriado(salvo.id);

      if (arquivo) {
        const envio = crypto.randomUUID();
        const total = Math.ceil(arquivo.size / TAMANHO_PARTE);
        for (let i = 0; i < total; i++) {
          setAndamento(`Enviando arquivo… ${Math.round((i / total) * 100)}%`);
          const parte = new FormData();
          parte.set("id", salvo.id);
          parte.set("envio", envio);
          parte.set("indice", String(i));
          parte.set("parte", arquivo.slice(i * TAMANHO_PARTE, (i + 1) * TAMANHO_PARTE));
          const r = await enviarParte(parte);
          if (r.erro) return setErro(r.erro);
        }
        setAndamento("Finalizando…");
        const fim = await concluirEnvio(salvo.id, envio, total, arquivo.name);
        if (fim.erro) return setErro(fim.erro);
      }

      if (item) {
        if (arquivoRef.current) arquivoRef.current.value = "";
        const remover = form.elements.namedItem("removerArquivo");
        if (remover instanceof HTMLInputElement) remover.checked = false;
      } else {
        form.reset();
        setIdCriado("");
      }
      router.replace(`/admin/apresentacoes?ok=${encodeURIComponent(item ? "Alterações salvas." : "Apresentação cadastrada.")}`);
      router.refresh();
    } catch {
      setErro("Falha no envio. Confira a conexão e tente salvar de novo.");
    } finally {
      setAndamento("");
    }
  }

  return (
    <form onSubmit={salvar} className="space-y-4">
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-ink">Nome da apresentação <span className="text-accent-light">*</span></span>
        <input name="nome" defaultValue={item?.nome} required maxLength={120} placeholder="Ex.: Preparatório PMPE" className={inputClass} />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-ink">Descrição</span>
        <textarea name="descricao" defaultValue={item?.descricao} rows={2} maxLength={500} className={inputClass} />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-ink">Link público dos slides</span>
        <input type="url" name="url" defaultValue={item?.url ?? ""} placeholder="https://…" className={inputClass} />
        <span className="mt-1 block text-xs text-muted">Precisa abrir sem pedir login (compartilhamento público).</span>
      </label>
      <div>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-ink">Arquivo HTML para baixar</span>
          <input
            ref={arquivoRef}
            type="file"
            name="arquivo"
            accept=".html,.htm,text/html"
            className={`${inputClass} file:mr-3 file:rounded-md file:border-0 file:bg-accent/20 file:px-3 file:py-1.5 file:text-sm file:text-accent-pale`}
          />
        </label>
        <p className="mt-1 text-xs text-muted">Até {formatarTamanho(MAX_ARQUIVO)}. Preencha o link, o arquivo, ou os dois.</p>
        {item?.arquivo_nome && (
          <>
            <p className="mt-2 break-words text-sm text-soft">
              Arquivo atual: <strong className="break-all text-ink">{item.arquivo_nome}</strong> ({formatarTamanho(item.arquivo_tamanho ?? 0)}). Escolher outro substitui este.
            </p>
            <label className="flex min-h-10 items-center gap-2.5 text-sm text-ink">
              <input type="checkbox" name="removerArquivo" className="h-5 w-5 accent-[var(--accent)]" />
              Remover o arquivo atual
            </label>
          </>
        )}
      </div>
      <div className="grid gap-3.5 sm:grid-cols-2">
        <label className="flex min-h-10 items-center gap-2.5 text-sm font-semibold text-ink">
          <input type="checkbox" name="ativo" defaultChecked={item?.ativo ?? true} className="h-5 w-5 accent-[var(--accent)]" />
          Aparece no site
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-ink">Ordem</span>
          <input type="number" name="position" inputMode="numeric" step={1} defaultValue={item?.position} className={inputClass} />
          <span className="mt-1 block text-xs text-muted">Número menor aparece primeiro. Vazio: vai para o fim.</span>
        </label>
      </div>
      {erro && <p role="alert" className="text-sm text-danger">{erro}</p>}
      <button type="submit" disabled={Boolean(andamento)} className="accent-button ui-label inline-flex min-h-11 items-center rounded-md px-5 disabled:opacity-60">
        <span className="text-xs">{andamento || (item ? "Salvar alterações" : "Cadastrar apresentação")}</span>
      </button>
    </form>
  );
}
