// Dados do Organograma (/organograma): posições, cargos e conectores do diagrama ORGANOGRAMA.drawio.
// As coordenadas são as do desenho original (cada caixa mantém o lugar e o tamanho). Para mudar um cargo,
// edite o "label" do nó; para mover, mude x/y. Os conectores (ORG_EDGES) são listas de pontos em ordem.

/** hc = colaborador (headcount) · ext = prestador de serviço, terceirizado ou empresa · ia = IA/automação · area = área da BU */
export type OrgKind = "hc" | "ext" | "ia" | "area";

export type OrgNode = {
  kind: OrgKind;
  /** Uma linha por item; a primeira é o cargo e as seguintes (observações, entre parênteses) saem menores */
  label: string[];
  x: number;
  y: number;
  w: number;
  h: number;
  /** c = cargo de diretoria (maior); n = demais */
  nivel?: "c" | "n";
};

export type OrgRect = { x: number; y: number; w: number; h: number };

export const ORG_VIEW = { x: 826, y: 293, w: 3136.5, h: 1133.5 };

export const ORG_SOCIETARIAS = { x: 865, y: 325, w: 48, h: 358, label: "POSIÇÕES SOCIETÁRIAS" };

/** Faixas horizontais: as camadas do organograma */
export const ORG_BANDS: (OrgRect & { label: string })[] = [
  { label: "ESTRATÉGICA", x: 930, y: 460, w: 2990, h: 40 },
  { label: "ÁREAS DAS BU", x: 920, y: 640, w: 3010, h: 40 },
  { label: "TÁTICA", x: 900, y: 816, w: 3020, h: 40 },
  { label: "OPERACIONAL", x: 890, y: 1030, w: 3030, h: 40 },
  { label: "GOVERNANÇA", x: 2026, y: 317, w: 470, h: 40 },
];

export const ORG_NODES: OrgNode[] = [
  { kind: "hc", label: ["CEO"], nivel: "c", x: 2150, y: 380, w: 200, h: 60 },
  { kind: "hc", label: ["Coord. Pedagógico", "(Concursos)"], x: 2143, y: 538, w: 180, h: 50 },
  { kind: "hc", label: ["CRO / Dir. Receita"], nivel: "c", x: 1252, y: 540, w: 200, h: 60 },
  { kind: "hc", label: ["Coord. Pedagógico", "(Colégio)"], x: 1933, y: 541, w: 180, h: 50 },
  { kind: "hc", label: ["CTO"], nivel: "c", x: 2887, y: 550, w: 200, h: 60 },
  { kind: "hc", label: ["COO"], nivel: "c", x: 2492, y: 551, w: 200, h: 60 },
  { kind: "hc", label: ["DIR. / Analista RH"], nivel: "c", x: 3698.5, y: 557, w: 200, h: 60 },
  { kind: "hc", label: ["DIR / Analista Fin."], nivel: "c", x: 3337, y: 559, w: 200, h: 60 },
  { kind: "area", label: ["COMERCIAL"], x: 1456.5, y: 726, w: 291, h: 60 },
  { kind: "area", label: ["TECNOLOGIA"], x: 2840, y: 728, w: 294, h: 60 },
  { kind: "area", label: ["PEDAGÓGICO"], x: 1938.5, y: 729, w: 291, h: 60 },
  { kind: "area", label: ["MARKETING"], x: 933.5, y: 730, w: 271, h: 60 },
  { kind: "area", label: ["OPERAÇÕES"], x: 2447.2, y: 730, w: 289.5, h: 60 },
  { kind: "area", label: ["PESSOAS"], x: 3659, y: 737, w: 279.5, h: 60 },
  { kind: "area", label: ["FINANCEIRO"], x: 3294, y: 739, w: 286, h: 60 },
  { kind: "hc", label: ["Aux. Pedagógico"], x: 1930, y: 920, w: 180, h: 50 },
  { kind: "hc", label: ["Coord. Mkt"], x: 979, y: 923, w: 180, h: 50 },
  { kind: "hc", label: ["Coord. Vendas"], x: 1512, y: 923, w: 180, h: 50 },
  { kind: "hc", label: ["Aux. Pedagógico"], x: 2143, y: 923, w: 180, h: 50 },
  { kind: "hc", label: ["Dev Full Stack"], x: 2790, y: 923, w: 180, h: 50 },
  { kind: "hc", label: ["Assistente Operacional"], x: 2502, y: 926, w: 180, h: 50 },
  { kind: "hc", label: ["Contas a Pagar/Notas Fiscais"], x: 3240, y: 948, w: 180, h: 50 },
  { kind: "ext", label: ["Consultoria Tributária", "(Parceira Terceirizada)"], x: 3465, y: 948, w: 170, h: 50 },
  { kind: "hc", label: ["Secretária"], x: 1933, y: 1102, w: 180, h: 50 },
  { kind: "ext", label: ["Monitor de Sala"], x: 2148, y: 1104, w: 170, h: 50 },
  { kind: "ext", label: ["Técnicos de TI", "(Parceiro Terceirizado)"], x: 2795, y: 1119, w: 170, h: 50 },
  { kind: "ext", label: ["Escritório de Contabilidade", "(Parceira Terceirizada)"], x: 3452, y: 1119, w: 196, h: 50 },
  { kind: "hc", label: ["Gestor de Tráfego"], x: 870, y: 1129, w: 180, h: 50 },
  { kind: "hc", label: ["Equipe Social Media"], x: 1112, y: 1129, w: 180, h: 50 },
  { kind: "hc", label: ["Equipe Vendedores", "(Squad 1)"], x: 1402, y: 1129, w: 180, h: 50 },
  { kind: "hc", label: ["Suporte Squad 1"], x: 1625, y: 1129, w: 180, h: 50 },
  { kind: "ext", label: ["Equipe Professores", "(Concursos)"], x: 2148, y: 1175, w: 170, h: 50 },
  { kind: "hc", label: ["Monitor de Corredores"], x: 1933, y: 1180, w: 180, h: 50 },
  { kind: "ext", label: ["Software House", "(Parceira Terceirizada)"], x: 2795, y: 1180, w: 170, h: 50 },
  { kind: "hc", label: ["Equipe Vendedores", "(Squad 2)"], x: 1401, y: 1199, w: 180, h: 50 },
  { kind: "hc", label: ["Suporte Squad 2"], x: 1625, y: 1199, w: 180, h: 50 },
  { kind: "hc", label: ["Analista de CRM"], x: 870, y: 1200, w: 180, h: 60 },
  { kind: "hc", label: ["Gestor de Youtube"], x: 1112, y: 1210, w: 178, h: 50 },
  { kind: "ext", label: ["Xerifes de sala"], x: 1933, y: 1250, w: 180, h: 50 },
  { kind: "ext", label: ["Áudio Visual", "(Terceirizado Sob Demanda)"], x: 874, y: 1272.5, w: 172, h: 80 },
  { kind: "ia", label: ["Editor de Vídeo"], x: 1111, y: 1287.5, w: 180, h: 50 },
  { kind: "ext", label: ["Equipe Professores", "(Colégio)"], x: 1935, y: 1320, w: 170, h: 50 },
  { kind: "ia", label: ["Designer"], x: 1112, y: 1352.5, w: 180, h: 50 },
];

/** Vagas em aberto (GAP), o losango amarelo */
export const ORG_GAPS: OrgRect[] = [
  { x: 1420, y: 504, w: 58, h: 55 },
  { x: 3510, y: 528, w: 58, h: 55 },
  { x: 3872, y: 528, w: 58, h: 55 },
  { x: 2660, y: 893, w: 58, h: 55 },
  { x: 2085, y: 1164, w: 58, h: 55 },
  { x: 1020, y: 1185, w: 58, h: 55 },
  { x: 1252, y: 1185, w: 58, h: 55 },
  { x: 1780, y: 1185, w: 40, h: 40 },
];

/** Conectores: cada um é uma lista de pontos [x, y]; a seta fica no último */
export const ORG_EDGES: [number, number][][] = [
  [[1352, 600], [1352, 663], [1602, 663], [1602, 726]],
  [[3437, 799], [3437, 1089], [3550, 1089], [3550, 1119]],
  [[2987, 788], [2987, 1144], [2965, 1144]],
  [[1069, 973], [1069, 1051], [1202, 1051], [1202, 1129]],
  [[1159, 948], [1310, 948], [1310, 1235], [1290, 1235]],
  [[979, 948], [850, 948], [850, 1230], [870, 1230]],
  [[979, 948], [850, 948], [850, 1313], [874, 1312.5]],
  [[1069, 973], [1069, 1051], [960, 1051], [960, 1129]],
  [[1602, 973], [1602, 1224], [1581, 1224]],
  [[1602, 973], [1602, 1051], [1715, 1051], [1715, 1129]],
  [[1602, 973], [1602, 1224], [1625, 1224]],
  [[2250, 440], [2250, 490], [1352, 490], [1352, 540]],
  [[2250, 440], [2250, 499.5], [3437, 499.5], [3437, 559]],
  [[2250, 440], [2250, 495.5], [2592, 495.5], [2592, 551]],
  [[2250, 440], [2250, 495], [2987, 495], [2987, 550]],
  [[2250, 440], [2250, 498.5], [3798.5, 498.5], [3798.5, 557]],
  [[1352, 600], [1352, 665], [1069, 665], [1069, 730]],
  [[3437, 619], [3437, 739]],
  [[2592, 611], [2592, 730]],
  [[2987, 610], [2987, 728]],
  [[3798.5, 617], [3798.8, 737]],
  [[1069, 790], [1069, 923]],
  [[3437, 799], [3437, 873.5], [3330, 873.5], [3330, 948]],
  [[3437, 799], [3437, 873.5], [3550, 873.5], [3550, 948]],
  [[2592, 790], [2592, 926]],
  [[1602, 786], [1602, 923]],
  [[2987, 788], [2987, 870], [2880, 870], [2880, 923]],
  [[2987, 788], [2987, 870], [3100, 870], [3100, 1205], [2965, 1205]],
  [[1602, 973], [1602, 1132.2], [1484.6, 1132.2]],
  [[2023, 591], [2023, 1102]],
  [[1930, 945], [1913, 945], [1913, 1205], [1933, 1205]],
  [[2110, 945], [2130, 945], [2130, 1345], [2105, 1345]],
  [[2233, 973], [2233, 1104]],
  [[2233, 588], [2233, 923]],
  [[2323, 563], [2343, 563], [2343, 1200], [2318, 1200]],
  [[2023, 1230], [2023, 1250]],
  [[1201, 1260], [1201, 1287.5]],
  [[1112, 1235], [1092, 1235], [1092, 1380], [1112.5, 1380.1]],
];
