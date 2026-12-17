import "server-only";

import { unstable_cache } from "next/cache";
import type { Brand } from "@/lib/catalog";

/*
 * Vendedores do card "Quem está vendendo agora?" da página de Links.
 *
 * A etiqueta vai no link copiado como `?src=v-<código>`. A Guru guarda esse valor
 * na venda (trackings.source), e o Jarvis usa a etiqueta para lançar a venda no
 * Conta Azul já com o vendedor certo. Por isso a lista vem do Jarvis, que é
 * onde etiqueta → vendedor do CA está cadastrado
 * (GET https://jarvis.cppem.com.br/api/vendedores/etiquetas).
 *
 * Se o Jarvis estiver fora do ar, vale a lista abaixo, que espelha o cadastro
 * de 17/12/2026: o vendedor nunca fica sem conseguir copiar o próprio link.
 *
 * Desde 17/12/2026 a etiqueta é um código (`v-j47q`), não o nome: com
 * `?src=v-victor` no checkout os clientes estranhavam e desconfiavam. As
 * etiquetas antigas continuam valendo no Jarvis para os links já enviados.
 */
export type Vendedor = { etiqueta: string; nome: string; brand: Brand };

const JARVIS_URL = "https://jarvis.cppem.com.br/api/vendedores/etiquetas";

const RESERVA: Vendedor[] = [
  { etiqueta: "v-7rpv", nome: "Erika Magalhães", brand: "CPPEM" },
  { etiqueta: "v-m2we", nome: "Julya Cabral", brand: "CPPEM" },
  { etiqueta: "v-sy3t", nome: "Talyta Rebeca", brand: "CPPEM" },
  { etiqueta: "v-z4zk", nome: "Giovana Mirela", brand: "Colégio" },
  { etiqueta: "v-4t27", nome: "Lilliane Limeira", brand: "Unicive" },
  { etiqueta: "v-fw5k", nome: "Luana Vitória", brand: "Unicive" },
  { etiqueta: "v-246w", nome: "Pablo Choi", brand: "Unicive" },
  { etiqueta: "v-j47q", nome: "Victor Willyans", brand: "Unicive" },
];

/** O Jarvis escreve a marca como na Guru ("Cppem"); aqui a tela usa "CPPEM". */
function brandDe(marca: string): Brand | null {
  const m = marca.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  if (m === "cppem") return "CPPEM";
  if (m === "colegio") return "Colégio";
  if (m === "unicive") return "Unicive";
  return null;
}

async function buscar(): Promise<Vendedor[]> {
  const res = await fetch(JARVIS_URL, { cache: "no-store", signal: AbortSignal.timeout(5000) });
  if (!res.ok) throw new Error(`Jarvis respondeu ${res.status}`);
  const json = (await res.json()) as { vendedores?: { etiqueta: string; nome: string; marca: string }[] };
  const lista = (json.vendedores ?? []).flatMap((v) => {
    const brand = brandDe(v.marca);
    return brand && /^v-[a-z0-9-]+$/.test(v.etiqueta) ? [{ etiqueta: v.etiqueta, nome: v.nome.trim(), brand }] : [];
  });
  // Lista vazia é mais provável ser defeito do que "ninguém vende": não grava no cache.
  if (!lista.length) throw new Error("Jarvis devolveu a lista vazia");
  return lista;
}

/** Tag do cache da lista: o botão "Atualizar agora" (app/links/actions.ts) expira junto com o catálogo. */
export const VENDEDORES_TAG = "vendedores-jarvis";
const buscarComCache = unstable_cache(buscar, ["vendedores-jarvis"], { revalidate: 300, tags: [VENDEDORES_TAG] });

export async function getVendedores(): Promise<Vendedor[]> {
  try {
    return await buscarComCache();
  } catch {
    return RESERVA;
  }
}
