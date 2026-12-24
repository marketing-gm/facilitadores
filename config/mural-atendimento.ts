// Tipos e constantes do Mural de Atendimento (Comercial). As entradas ficam no banco (tabela
// mural_atendimentos) e são editadas em /admin/mural-atendimento. Usado no navegador e no servidor.

import { CAMINHO_ARQUIVO } from "@/lib/regras";

export const CATEGORIAS = ["referencia", "evitar"] as const;
export type Categoria = (typeof CATEGORIAS)[number];

export const NOME_CATEGORIA: Record<Categoria, string> = {
  referencia: "5 estrelas",
  evitar: "Como não fazer",
};

export const BUS_MURAL = ["CPPEM", "Colégio", "Unicive"] as const;
export type BuMural = (typeof BUS_MURAL)[number];

/** Limites de segurança dos campos do painel. */
export const MAX_IMAGENS = 12;
export const MAX_DESTAQUES = 8;

export type EntradaMural = {
  id: string;
  categoria: Categoria;
  bu: BuMural | null;
  vendedor: string;
  titulo: string;
  resumo: string;
  destaques: string[];
  /** Identificação do cliente já protegida (ex.: "final 8458"). Nunca o número completo. */
  cliente: string | null;
  /** Ids dos prints (rp_arquivos), na ordem de exibição. */
  imagens: string[];
  link_url: string | null;
  link_rotulo: string | null;
  position: number;
};

/** Endereço de cada print. Só abre com a sessão do site. */
export const urlPrint = (id: string) => `${CAMINHO_ARQUIVO}${id}`;
