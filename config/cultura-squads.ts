// Tipos e textos da página Cultura e Squads (Comercial). Squads, canções e arquivos ficam no banco (tabela
// cultura_itens) e são editados em /admin/cultura-squads. O ritual de acolhimento é texto fixo, aqui.

import { CAMINHO_ARQUIVO } from "@/lib/regras";

export const SECOES = ["capa", "squad", "cancao", "arquivo"] as const;
export type Secao = (typeof SECOES)[number];

export const NOME_SECAO: Record<Secao, string> = {
  capa: "Capa da página",
  squad: "Squads",
  cancao: "Canções coletivas",
  arquivo: "Arquivos da nossa cultura",
};

export const AJUDA_SECAO: Record<Secao, string> = {
  capa: "Imagem larga no topo da página. Só a primeira da lista aparece.",
  squad: "Rótulo (Squad 1), nome, tema e o escudo do squad.",
  cancao: "Título e letra. Cada linha da letra vira uma linha na tela.",
  arquivo: "Foto ou print (envie a imagem) e/ou link de vídeo. Vídeos não são enviados para o sistema: use o link.",
};

export type ItemCultura = {
  id: string;
  secao: Secao;
  rotulo: string | null;
  titulo: string;
  texto: string;
  imagem: string | null;
  /** Vídeo guardado no banco (rp_arquivos, mp4). */
  video: string | null;
  link_url: string | null;
  link_rotulo: string | null;
  position: number;
};

/** Endereço de cada imagem. Só abre com a sessão do site. */
export const urlImagem = (id: string) => `${CAMINHO_ARQUIVO}${id}`;

export const RITUAL = {
  titulo: "Ritual de acolhimento e conteúdo pós-compra",
  destaque: "Toda compra merece ser celebrada.",
  abertura:
    "Cada cliente que compra presencialmente, de uma apostila a um produto de alto valor, deve ser recebido com entusiasmo e reconhecimento. Celebramos a decisão de investir no próprio futuro, independentemente do valor da compra, para que cada pessoa se sinta acolhida, valorizada e parte da nossa comunidade.",
  passos: [
    { titulo: "Celebrar com o cliente", texto: "após a confirmação da compra, a equipe deve fazer uma comemoração de boas-vindas, com alegria genuína e respeitando o perfil e o conforto da pessoa." },
    { titulo: "Registrar o momento", texto: "convidar o cliente para tirar uma foto com a equipe, valorizando sua conquista e sua chegada à nossa comunidade." },
    { titulo: "Pedir o Instagram", texto: "solicitar o perfil do cliente e confirmar se ele autoriza a publicação da foto e a marcação." },
    { titulo: "Compartilhar a celebração", texto: "com autorização, publicar o registro tanto no CV quanto no CPM, marcando o cliente quando permitido. O conteúdo deve transmitir acolhimento, pertencimento e entusiasmo pela nova etapa, sem expor valores pagos ou dados pessoais desnecessários." },
    { titulo: "Encerrar com cuidado", texto: "agradecer pela confiança e reforçar que a equipe está presente para apoiar o cliente após a compra." },
  ],
  fecho:
    "Esse ritual faz parte da cultura dos squads e deve acontecer em todas as compras presenciais, sem distinção de ticket. O objetivo não é apenas gerar conteúdo: é transformar a compra em uma experiência positiva, fortalecer o vínculo com a empresa e fazer o cliente sair feliz e confiante no investimento realizado.",
  respeito:
    "A participação em fotos, publicações e marcações é voluntária. Se a pessoa não quiser participar, o acolhimento e a celebração continuam com o mesmo cuidado, sem insistência. Para menores de idade, obter a autorização do responsável antes de registrar e divulgar a imagem.",
} as const;
