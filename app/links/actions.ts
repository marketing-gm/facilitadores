"use server";

import { revalidateTag } from "next/cache";
import { CATALOG_TAG } from "@/lib/catalog";
import { VENDEDORES_TAG } from "@/lib/vendedores";

// Ação do botão "Atualizar agora" dos Links Guru: limpa o cache do catálogo (lib/catalog.ts) para buscar a Guru de novo.
/** "Atualizar agora": expira o catálogo para que esta requisição já traga dados novos da Guru. */
export async function refreshCatalog() {
  revalidateTag(CATALOG_TAG, { expire: 0 });
  // Junto: a lista de vendedores do Jarvis (Comercial › Etiquetas), para um vendedor novo aparecer na hora.
  revalidateTag(VENDEDORES_TAG, { expire: 0 });
}
