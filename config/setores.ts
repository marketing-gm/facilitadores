// Setores usados pela Galeria de Prompts (filtros e cadastro no painel).

export const SETORES = ["Comercial", "Gestão", "Marketing", "Pedagógico", "RH", "Tecnologia"] as const;
export type Setor = (typeof SETORES)[number];
