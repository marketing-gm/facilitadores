"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, ExternalLink, RefreshCw, Star, UserRound } from "lucide-react";
import type { CatalogItem } from "@/lib/catalog";
import type { ProdutoConcursos } from "@/lib/concursos";
import { linkComEtiqueta } from "@/lib/etiqueta";
import type { Vendedor } from "@/lib/vendedores";
import { copyText, Highlight, normalize } from "@/components/explorer-kit";
import { FilterAction, FilterPanel, FilterSearch, FilterSelect } from "@/components/filter-panel";
import { refreshCatalog } from "./actions";

// Lista dos Links Guru: busca, filtros, favoritos e cópia do link de pagamento. Os dados chegam prontos de lib/catalog.ts.
const BRANDS = ["CPPEM", "Colégio", "Unicive"] as const;
const FAVORITES_KEY = "links-cppem:favoritos";

const brl = (value: number) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

/*
 * Favoritos de cada pessoa, guardados no navegador. Ficam num store externo (e não em
 * useState + useEffect) para que servidor e cliente rendereizem o mesmo HTML na primeira
 * pintura. localStorage pode falhar (aba anônima, storage bloqueado) e a página segue funcionando.
 */
const NO_FAVORITES: string[] = [];
let favoritesCache: string[] | null = null;
const favoritesListeners = new Set<() => void>();

function getFavorites(): string[] {
  if (favoritesCache) return favoritesCache;
  try {
    const raw = window.localStorage.getItem(FAVORITES_KEY);
    favoritesCache = raw ? (JSON.parse(raw) as string[]) : NO_FAVORITES;
  } catch {
    favoritesCache = NO_FAVORITES;
  }
  return favoritesCache;
}

function saveFavorites(next: string[]) {
  favoritesCache = next;
  try {
    window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
  } catch {
    // sem localStorage o favorito vale só para esta sessão
  }
  favoritesListeners.forEach((notify) => notify());
}

function subscribeFavorites(notify: () => void) {
  favoritesListeners.add(notify);
  return () => favoritesListeners.delete(notify);
}

/*
 * Quem está vendendo nesta aba. Fica no sessionStorage de propósito: vale até
 * fechar a aba, e toda aba nova (outro PC, celular, janela anônima) pergunta de
 * novo — um clique, sem senha. A etiqueta vai no link copiado como ?src=, e é
 * por ela que o Jarvis lança a venda no Conta Azul com o vendedor certo.
 * "nenhum" = quem não vende (marketing, suporte): copia o link sem etiqueta.
 */
const SELLER_KEY = "links-cppem:vendedor";
const SELLER_NONE = "nenhum";
const SELLER_SERVER = "carregando"; // no servidor ainda não se sabe: não mostra o card
let sellerCache: string | null | undefined;
const sellerListeners = new Set<() => void>();

function getSeller(): string | null {
  if (sellerCache !== undefined) return sellerCache;
  try {
    sellerCache = window.sessionStorage.getItem(SELLER_KEY);
  } catch {
    sellerCache = null;
  }
  return sellerCache;
}

function saveSeller(next: string | null) {
  sellerCache = next;
  try {
    if (next) window.sessionStorage.setItem(SELLER_KEY, next);
    else window.sessionStorage.removeItem(SELLER_KEY);
  } catch {
    // sem sessionStorage a escolha vale até recarregar a página
  }
  sellerListeners.forEach((notify) => notify());
}

function subscribeSeller(notify: () => void) {
  sellerListeners.add(notify);
  return () => sellerListeners.delete(notify);
}

export default function LinksExplorer({
  items,
  lastChangeAt,
  vendedores,
  concursos,
}: {
  items: CatalogItem[];
  lastChangeAt: number;
  vendedores: Vendedor[];
  /** Produtos que perguntam "Qual concurso?" ao copiar (lista do Jarvis). */
  concursos: ProdutoConcursos[];
}) {
  const [query, setQuery] = useState("");
  const storedSeller = useSyncExternalStore(subscribeSeller, getSeller, () => SELLER_SERVER);
  // Etiqueta guardada que saiu da lista (vendedor desativado) conta como "não escolheu".
  const seller = vendedores.find((v) => v.etiqueta === storedSeller) ?? null;
  const askSeller = storedSeller !== SELLER_SERVER && storedSeller !== SELLER_NONE && !seller;
  // undefined = ainda não mexeu no filtro: abre na empresa de quem está vendendo.
  const [brandChoice, setBrand] = useState<string | null | undefined>(undefined);
  const brand = brandChoice === undefined ? (seller?.brand ?? null) : brandChoice;
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const favorites = useSyncExternalStore(subscribeFavorites, getFavorites, () => NO_FAVORITES);
  const [selected, setSelected] = useState(0);
  const [copied, setCopied] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const [isRefreshing, startRefresh] = useTransition();
  const searchRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  // Link de produto que muda de item conforme o concurso: espera a escolha antes de copiar/abrir.
  const [pedindo, setPedindo] = useState<{ itemId: string; acao: "copiar" | "abrir"; opcoes: ProdutoConcursos } | null>(null);
  const concursosDe = useMemo(() => new Map(concursos.map((c) => [c.produtoId, c])), [concursos]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2200);
    return () => clearTimeout(timer);
  }, [toast]);

  const haystacks = useMemo(
    () => new Map(items.map((item) => [item.id, normalize(`${item.name} ${item.product} ${item.brand}`)])),
    [items],
  );

  const terms = useMemo(() => normalize(query).split(/\s+/).filter(Boolean), [query]);

  const visible = useMemo(() => {
    const favoriteSet = new Set(favorites);
    let list = items.filter((item) => {
      if (brand && item.brand !== brand) return false;
      if (onlyFavorites && !favoriteSet.has(item.slug)) return false;
      const hay = haystacks.get(item.id) ?? "";
      return terms.every((term) => hay.includes(term));
    });

    if (terms.length) {
      const full = terms.join(" ");
      list = [...list].sort((a, b) => {
        const byPrefix =
          Number(!normalize(a.name).startsWith(full)) - Number(!normalize(b.name).startsWith(full));
        return byPrefix || Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name, "pt-BR");
      });
    }
    return list;
  }, [items, brand, onlyFavorites, favorites, terms, haystacks]);

  const starred = useMemo(() => {
    const favoriteSet = new Set(favorites);
    return visible.filter((item) => item.featured || favoriteSet.has(item.slug));
  }, [visible, favorites]);

  const archivedCount = useMemo(() => items.filter((item) => item.archived).length, [items]);
  const searching = terms.length > 0 || onlyFavorites;
  const ordered = searching ? visible : [...starred, ...visible.filter((item) => !starred.includes(item))];

  const urlOf = (item: CatalogItem, concurso: string | null = null) =>
    linkComEtiqueta(item.url, seller?.etiqueta ?? null, concurso);

  function chooseSeller(etiqueta: string) {
    saveSeller(etiqueta);
    setBrand(undefined);
    setSelected(0);
    searchRef.current?.focus();
  }

  /** Opções de concurso do produto, só quando há vendedor (o concurso viaja na etiqueta dele). */
  const opcoesDe = (item: CatalogItem) => (seller ? concursosDe.get(item.productId) : undefined);

  function copy(item: CatalogItem, concurso?: { chave: string | null; rotulo: string }) {
    if (askSeller) return; // o card está na frente: primeiro diz quem é
    const opcoes = opcoesDe(item);
    if (opcoes && !concurso) {
      setPedindo({ itemId: item.id, acao: "copiar", opcoes });
      return;
    }
    const url = urlOf(item, concurso?.chave ?? null);
    copyText(url, () => {
      setCopied(item.id);
      const quem = seller ? `de ${seller.nome.split(" ")[0]}${concurso ? ` (${concurso.rotulo})` : ""} ` : "";
      setToast(`✓ Link ${quem}copiado: ${item.name}`);
      setTimeout(() => setCopied((current) => (current === item.id ? null : current)), 1600);
    });
  }

  function chooseConcurso(chave: string | null, rotulo: string) {
    const item = pedindo && items.find((i) => i.id === pedindo.itemId);
    const acao = pedindo?.acao;
    setPedindo(null);
    if (!item) return;
    if (acao === "copiar") copy(item, { chave, rotulo });
    else window.open(urlOf(item, chave), "_blank", "noopener");
  }

  function toggleFavorite(item: CatalogItem) {
    const isFavorite = favorites.includes(item.slug);
    saveFavorites(
      isFavorite ? favorites.filter((slug) => slug !== item.slug) : [...favorites, item.slug],
    );
    setToast(isFavorite ? "Removido dos favoritos" : "⭐ Adicionado aos favoritos");
  }

  function onSearchKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setSelected((value) => Math.min(value + 1, ordered.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setSelected((value) => Math.max(value - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const item = ordered[selected];
      if (item) copy(item);
    } else if (event.key === "Escape") {
      setQuery("");
      setSelected(0);
    }
  }

  const lastChangeLabel = lastChangeAt
    ? // fuso fixo: servidor (UTC) e navegador precisam gerar o mesmo texto, senão a hidratação quebra
      new Date(lastChangeAt * 1000).toLocaleString("pt-BR", {
        dateStyle: "short",
        timeStyle: "short",
        timeZone: "America/Recife",
      })
    : "—";

  return (
    <>
      {askSeller && (
        <SellerPicker vendedores={vendedores} onChoose={chooseSeller} onSkip={() => chooseSeller(SELLER_NONE)} />
      )}

      {pedindo && (
        <ConcursoPicker
          nome={items.find((i) => i.id === pedindo.itemId)?.name ?? ""}
          opcoes={pedindo.opcoes}
          acao={pedindo.acao}
          onChoose={chooseConcurso}
          onCancel={() => setPedindo(null)}
        />
      )}

      {storedSeller !== SELLER_SERVER && !askSeller && (
        <div className="mb-4 mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <UserRound className="h-4 w-4 text-accent-light" aria-hidden />
          {seller ? (
            <span>
              Vendendo como <strong className="text-accent-pale">{seller.nome}</strong>
              <span className="text-muted"> · os links copiados levam a sua etiqueta</span>
            </span>
          ) : (
            <span className="text-soft">Copiando links sem etiqueta de vendedor</span>
          )}
          <button
            type="button"
            onClick={() => saveSeller(null)}
            className="text-accent-light underline-offset-4 transition hover:underline"
          >
            Trocar
          </button>
        </div>
      )}

      <FilterPanel
        activeCount={Number(Boolean(brand)) + Number(onlyFavorites)}
        search={
          <FilterSearch
            inputRef={searchRef}
            autoFocus
            value={query}
            onChange={(value) => {
              setQuery(value);
              setSelected(0);
            }}
            onKeyDown={onSearchKeyDown}
            placeholder="Digite o nome do produto…"
            label="Buscar produto"
          />
        }
        filters={
          <>
            <FilterSelect
              label="Empresa"
              value={brand ?? ""}
              onChange={(value) => {
                setBrand(value || null);
                setSelected(0);
              }}
              options={[{ value: "", label: "Todas as empresas" }, ...BRANDS.map((value) => ({ value, label: value }))]}
            />
            <FilterSelect
              label="Favoritos"
              value={onlyFavorites ? "favoritos" : ""}
              onChange={(value) => {
                setOnlyFavorites(value === "favoritos");
                setSelected(0);
              }}
              options={[
                { value: "", label: "Todos os links" },
                { value: "favoritos", label: "Só meus favoritos" },
              ]}
            />
          </>
        }
        actions={
          <FilterAction
            disabled={!query && !brand && !onlyFavorites}
            onClick={() => {
              setQuery("");
              setBrand(null);
              setOnlyFavorites(false);
              setSelected(0);
            }}
          >
            Limpar filtros
          </FilterAction>
        }
        extra={
          <FilterAction
            disabled={isRefreshing}
            onClick={() =>
              // updateTag() derruba o cache; o router.refresh() dentro da mesma transição
              // mantém o botão em "Atualizando…" até a página voltar com os dados novos.
              startRefresh(async () => {
                await refreshCatalog();
                router.refresh();
              })
            }
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
            <span className="max-sm:hidden">{isRefreshing ? "Atualizando… (até 2 min)" : "Atualizar agora"}</span>
            <span className="sm:hidden">{isRefreshing ? "Atualizando…" : "Atualizar"}</span>
          </FilterAction>
        }
      />

      <p className="mt-3 hidden text-xs text-muted sm:block">
        <kbd className="rounded border border-line bg-surface px-1 text-soft">↑</kbd>{" "}
        <kbd className="rounded border border-line bg-surface px-1 text-soft">↓</kbd> para escolher ·{" "}
        <kbd className="rounded border border-line bg-surface px-1 text-soft">Enter</kbd> copia o link ·{" "}
        <kbd className="rounded border border-line bg-surface px-1 text-soft">Esc</kbd> limpa a busca
      </p>

      <h2 className="eyebrow mb-3 mt-7">
        {searching
          ? `${ordered.length} resultado${ordered.length === 1 ? "" : "s"}`
          : `${ordered.length} ofertas ativas · ${starred.length} em destaque${archivedCount ? ` · ${archivedCount} arquivadas` : ""}`}
      </h2>

      <div className="overflow-hidden rounded-xl border border-line bg-surface">
        <div className="ui-label hidden grid-cols-[minmax(0,1fr)_130px_150px_110px_150px] gap-4 border-b border-line bg-surface-2 px-4 py-3 text-[11px] text-accent-light md:grid">
          <div>Produto</div>
          <div className="text-right">Valor</div>
          <div className="text-right">Parcelado</div>
          <div>Empresa</div>
          <div />
        </div>

        {ordered.length === 0 && (
          <p className="px-4 py-10 text-center text-sm text-muted">
            Nenhuma oferta encontrada{query ? ` para “${query}”` : ""}.
          </p>
        )}

        {ordered.map((item, index) => {
          const isFavorite = favorites.includes(item.slug);
          return (
            <div
              key={item.id}
              onClick={() => copy(item)}
              className={`grid cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 border-t border-line px-3 py-2.5 transition first:border-t-0 md:grid-cols-[minmax(0,1fr)_130px_150px_110px_150px] md:gap-x-4 md:gap-y-2 md:px-4 md:py-3 ${
                index === selected && searching ? "bg-accent/10" : "hover:bg-surface-2"
              } ${item.featured || isFavorite ? "row-featured" : ""}`}
            >
              <div className="col-start-1 row-start-1 min-w-0 md:col-auto md:row-auto">
                <div className="flex items-start gap-2">
                  <button
                    type="button"
                    aria-label={isFavorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}
                    onClick={(event) => {
                      event.stopPropagation();
                      toggleFavorite(item);
                    }}
                    className="-m-2.5 mt-0 p-2.5 text-muted transition hover:text-accent-light"
                  >
                    <Star className={`h-4 w-4 ${isFavorite || item.featured ? "fill-accent text-accent" : ""}`} />
                  </button>
                  <div className="min-w-0">
                    <p className="line-clamp-3 font-display text-[0.9rem] font-bold uppercase leading-snug tracking-tight md:line-clamp-none md:text-[0.95rem]">
                      <Highlight text={item.name} terms={terms} />
                    </p>
                    {!item.name.toUpperCase().includes(item.product.toUpperCase()) && (
                      <p className="hidden truncate text-xs text-muted/80 md:block">{item.product}</p>
                    )}
                    <p className="hidden truncate text-xs text-muted md:block">{urlOf(item).replace("https://", "")}</p>
                    {item.plan && (
                      <p className="text-xs text-accent-light">
                        Assinatura · cobrança por {item.plan.every}
                        {item.plan.cycles ? ` · ${item.plan.cycles} ciclos` : ""}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="col-span-2 row-start-2 flex flex-wrap items-center gap-x-3 gap-y-1 md:contents">
              <div className="font-display text-[0.95rem] font-bold tabular-nums text-accent-pale md:text-base md:text-right">
                {brl(item.value)}
              </div>

              <div className="text-xs tabular-nums text-soft md:text-sm md:text-right">
                {item.installments ? (
                  <>
                    {item.installments.count}x {brl(item.installments.value)}
                  </>
                ) : (
                  <span className="text-muted/50 md:inline">—</span>
                )}
              </div>

              <div className="ml-auto flex flex-wrap items-center gap-1.5 md:ml-0">
                <span className="ui-label rounded-full border border-line px-2.5 py-0.5 text-[10px] text-accent-light">
                  {item.brand}
                </span>
                {item.archived && (
                  <span
                    className="ui-label rounded-full border border-line px-2 py-0.5 text-[10px] text-muted"
                    title="Produto oculto no catálogo da Guru — o link funciona, mas não é mais divulgado"
                  >
                    Arquivado
                  </span>
                )}
              </div>
              </div>

              <div className="col-start-2 row-start-1 flex gap-1.5 md:col-auto md:row-auto md:justify-end md:gap-2">
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    copy(item);
                  }}
                  aria-label="Copiar link"
                className={`ui-label flex flex-none items-center justify-center gap-1.5 rounded-md px-2.5 py-2 text-xs transition md:px-3 ${
                    copied === item.id ? "bg-accent-pale text-[var(--on-accent)]" : "accent-button"
                  }`}
                >
                  {copied === item.id ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  <span className="max-md:sr-only">{copied === item.id ? "Copiado" : "Copiar"}</span>
                </button>
                <a
                  href={urlOf(item)}
                  target="_blank"
                  rel="noopener"
                  onClick={(event) => {
                    event.stopPropagation();
                    const opcoes = opcoesDe(item);
                    if (opcoes) {
                      event.preventDefault();
                      setPedindo({ itemId: item.id, acao: "abrir", opcoes });
                    }
                  }}
                  aria-label="Abrir checkout"
                  className="ghost-button flex w-9 items-center justify-center rounded-md text-muted transition hover:text-accent-pale md:w-11"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            </div>
          );
        })}
      </div>

      <footer className="mt-8 border-t border-line pt-5 text-center text-xs text-muted">
        {items.length} ofertas · última alteração na Guru em {lastChangeLabel} · a página se atualiza sozinha a cada 10 minutos
      </footer>

      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-none fixed bottom-24 left-1/2 lg:bottom-6 max-w-[calc(100%-2rem)] -translate-x-1/2 rounded-lg border border-line-active bg-surface-2 px-4 py-2.5 text-sm font-medium text-accent-pale shadow-[0_18px_45px_var(--shadow)] transition ${
          toast ? "opacity-100" : "translate-y-3 opacity-0"
        }`}
      >
        {toast}
      </div>
    </>
  );
}

/*
 * Card "Quem está vendendo agora?": aparece em toda aba nova, antes de copiar qualquer link.
 * Fica acima do tutorial do site (components/tour.tsx, z-[100]): no primeiro acesso a pessoa
 * escolhe quem é e depois segue para o tutorial.
 */
function SellerPicker({
  vendedores,
  onChoose,
  onSkip,
}: {
  vendedores: Vendedor[];
  onChoose: (etiqueta: string) => void;
  onSkip: () => void;
}) {
  const firstRef = useRef<HTMLButtonElement>(null);
  useEffect(() => firstRef.current?.focus(), []);
  const grupos = BRANDS.map((b) => ({ brand: b, lista: vendedores.filter((v) => v.brand === b) })).filter(
    (g) => g.lista.length,
  );
  const primeira = grupos[0]?.lista[0]?.etiqueta;

  return (
    <div className="fixed inset-0 z-[110] flex items-start justify-center overflow-y-auto bg-black/70 px-4 py-10 backdrop-blur-sm sm:items-center">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="seller-picker-title"
        className="w-full max-w-[640px] rounded-2xl border border-line bg-surface p-5 shadow-[0_24px_60px_var(--shadow)] sm:p-7"
      >
        <p className="eyebrow">Links de pagamento</p>
        <h2 id="seller-picker-title" className="mt-1 font-display text-xl font-bold uppercase tracking-tight sm:text-2xl">
          Quem está vendendo agora?
        </h2>
        <p className="mt-2 text-sm text-soft">
          O link que você copiar leva o seu nome até a venda, e a venda entra no Conta Azul já com você como vendedor.
        </p>

        <div className="mt-5 flex flex-col gap-5">
          {grupos.map((g) => (
            <section key={g.brand} aria-label={g.brand}>
              <h3 className="ui-label mb-2 text-[11px] text-accent-light">{g.brand}</h3>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {g.lista.map((v) => {
                  return (
                    <button
                      key={v.etiqueta}
                      ref={v.etiqueta === primeira ? firstRef : undefined}
                      type="button"
                      onClick={() => onChoose(v.etiqueta)}
                      className="rounded-lg border border-line bg-surface-2 px-3 py-3 text-left text-sm font-semibold transition hover:border-line-active hover:bg-accent/10 focus-visible:border-line-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
                    >
                      {v.nome}
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        <button
          type="button"
          onClick={onSkip}
          className="mt-6 text-sm text-muted underline-offset-4 transition hover:text-soft hover:underline"
        >
          Não sou vendedor — copiar sem etiqueta
        </button>
      </div>
    </div>
  );
}

/*
 * "Qual concurso?": aparece ao copiar (ou abrir) o link de um produto que, no Conta Azul,
 * muda de item conforme o concurso do aluno. A 1ª opção usa o item padrão e o link sai só
 * com o vendedor; as outras viram `?src=v-<vendedor>--<concurso>`. A lista vem do Jarvis.
 */
function ConcursoPicker({
  nome,
  opcoes,
  acao,
  onChoose,
  onCancel,
}: {
  nome: string;
  opcoes: ProdutoConcursos;
  acao: "copiar" | "abrir";
  onChoose: (chave: string | null, rotulo: string) => void;
  onCancel: () => void;
}) {
  const firstRef = useRef<HTMLButtonElement>(null);
  useEffect(() => firstRef.current?.focus(), []);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);
  const padrao = opcoes.padrao ?? "Padrão";
  const botao =
    "rounded-lg border border-line bg-surface-2 px-3 py-3 text-left text-sm font-semibold transition hover:border-line-active hover:bg-accent/10 focus-visible:border-line-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60";

  return (
    <div
      className="fixed inset-0 z-[110] flex items-start justify-center overflow-y-auto bg-black/70 px-4 py-10 backdrop-blur-sm sm:items-center"
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="concurso-picker-title"
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-[520px] rounded-2xl border border-line bg-surface p-5 shadow-[0_24px_60px_var(--shadow)] sm:p-7"
      >
        <p className="eyebrow line-clamp-2">{nome}</p>
        <h2 id="concurso-picker-title" className="mt-1 font-display text-xl font-bold uppercase tracking-tight sm:text-2xl">
          Qual concurso?
        </h2>
        <p className="mt-2 text-sm text-soft">
          O concurso do aluno vai junto no link, e a venda entra no Conta Azul com o item certo.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
          <button ref={firstRef} type="button" onClick={() => onChoose(null, padrao)} className={botao}>
            {padrao}
          </button>
          {opcoes.concursos.map((c) => (
            <button key={c.chave} type="button" onClick={() => onChoose(c.chave, c.rotulo)} className={botao}>
              {c.rotulo}
            </button>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm">
          <span className="text-muted">{acao === "copiar" ? "Escolha para copiar o link." : "Escolha para abrir o checkout."}</span>
          <button
            type="button"
            onClick={onCancel}
            className="min-h-10 text-muted underline-offset-4 transition hover:text-soft hover:underline"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
