import type { ReactNode } from "react";
import { SlackLogo } from "@/components/slack-logo";
import {
  AtSign,
  Megaphone,
  BookMarked,
  BookOpen,
  Briefcase,
  CarFront,
  Building2,
  Bus,
  Calculator,
  HandCoins,
  CreditCard,
  Dumbbell,
  GraduationCap,
  Handshake,
  HeartPulse,
  IdCard,
  Lightbulb,
  Link2,
  MessageCircle,
  Network,
  Palette,
  Presentation,
  Route,
  Scale,
  School,
  Share2,
  UserPlus,
  Sparkles,
  Flame,
  Star,
  Store,
  Trophy,
  Users,
  UsersRound,
  Workflow,
  UtensilsCrossed,
  Wallet,
  Waypoints,
  Wifi,
} from "lucide-react";

// O Facilitadores, sistema da equipe. Cada ferramenta pertence a um GRUPO; o menu do topo (desktop),
// a barra de baixo (celular) e a página inicial se montam sozinhos a partir desta lista. Para criar
// uma aba nova: acrescente a ferramenta no grupo certo (ou crie um grupo, se for um assunto novo).
// Uma aba que serve a dois grupos é declarada uma vez e repetida nas duas listas (ver INDICACOES).

export type Tool = {
  href: string;
  /** Texto do menu */
  label: string;
  title: string;
  description: string;
  icon: ReactNode;
  /** Abre um site de fora em nova aba (o href é a URL completa) */
  externo?: boolean;
};

export type Group = {
  id: string;
  /** Nome do grupo no menu */
  label: string;
  /** Resumo, na página inicial */
  description: string;
  icon: ReactNode;
  tools: Tool[];
};

const icon = "h-6 w-6";

// Provisório: "Playbook de marketing" e "Manual das marcas" apontam para o mesmo documento do Notion.
// Quando o manual das marcas tiver página própria, troque o href do card dele.
const NOTION_PLAYBOOK_MARKETING =
  "https://app.notion.com/p/cppem/PLAYBOOK-MARKETING-432bbae8074c80069806d472c8580232";

const INDICACOES: Tool = {
  href: "/indicacoes",
  label: "Plano de Indicação",
  title: "Plano de Indicação",
  description: "Premiações, regras e mensagem pronta dos programas de indicação de cada BU",
  icon: <UserPlus className={icon} />,
};

export const GROUPS: Group[] = [
  {
    id: "geral",
    label: "Geral",
    description: "Regras e processos, organograma, estrutura organizacional, Wi-Fi, Slack, dados da empresa e prompts",
    icon: <Users className={icon} />,
    tools: [
      {
        href: "/regras-e-processos",
        label: "Regras e Processos",
        title: "Regras e Processos",
        description: "Políticas, regras e processos da empresa reunidos em um só lugar",
        icon: <Scale className={icon} />,
      },
      {
        href: "/organograma",
        label: "Organograma",
        title: "Organograma",
        description: "Cargos de cada área do Grupo Mota, da governança à operação",
        icon: <Workflow className={icon} />,
      },
      {
        href: "/estrutura-organizacional",
        label: "Estrutura Organizacional",
        title: "Estrutura Organizacional",
        description: "Quais áreas atuam em cada Unidade de Negócio (BU) do Grupo Mota",
        icon: <Network className={icon} />,
      },
      {
        href: "/wifi",
        label: "Wi-Fi",
        title: "Wi-Fi",
        description: "Wi-Fi dos dois prédios: rede para clientes e redes internas",
        icon: <Wifi className={icon} />,
      },
      {
        href: "/slack",
        label: "Slack",
        title: "Slack",
        description: "Download do app, vídeos obrigatórios de notificações e Google Agenda e convite com QR Code para quem vai entrar",
        icon: <SlackLogo className={icon} />,
      },
      {
        href: "/empresa",
        label: "Dados da empresa",
        title: "Dados da empresa",
        description: "CNPJ, chave Pix, endereços e telefones, prontos para copiar",
        icon: <Building2 className={icon} />,
      },
      {
        href: "/prompts",
        label: "Prompts",
        title: "Galeria de Prompts",
        description: "Prompts prontos de cada setor, filtrados por setor e etiqueta, com cópia em um clique",
        icon: <Sparkles className={icon} />,
      },
    ],
  },
  {
    id: "comercial",
    label: "Comercial",
    description: "Atendimento, indicações, links de pagamento e calculadoras de venda",
    icon: <Briefcase className={icon} />,
    tools: [
      {
        href: "/atendimento",
        label: "Atendimento",
        title: "Links de atendimento e suporte",
        description: "Todos os links de atendimento e suporte, por BU e por tipo (humano ou IA), prontos para copiar",
        icon: <MessageCircle className={icon} />,
      },
      {
        href: "/mural-de-atendimento",
        label: "Mural",
        title: "Mural de Atendimento",
        description: "Os melhores atendimentos do time, como exemplo do que replicar, e os que mostram como não fazer",
        icon: <Star className={icon} />,
      },
      {
        href: "/cultura-e-squads",
        label: "Cultura",
        title: "Cultura e Squads",
        description: "Os squads, as canções coletivas, o ritual de acolhimento pós-compra e os arquivos da nossa cultura",
        icon: <Flame className={icon} />,
      },
      {
        href: "/links",
        label: "Links Guru",
        title: "Links de pagamento Guru",
        description: "Busque o produto e copie o link de pagamento. As ofertas ativas da Guru aparecem sozinhas.",
        icon: <Link2 className={icon} />,
      },
      {
        href: "/calculadora",
        label: "Guru + Stone",
        title: "Calculadora Guru + Stone",
        description: "Simule juros, parcelas e o valor líquido recebido via Guru + Stone",
        icon: <Calculator className={icon} />,
      },
      {
        href: "/calculadora-ton",
        label: "TON",
        title: "Calculadora Maquineta TON",
        description: "Simule taxas da TON por plano (Super, Turbo, Max) em Pix, débito e crédito parcelado",
        icon: <CreditCard className={icon} />,
      },
      {
        href: "/comissoes",
        label: "Comissões",
        title: "Calculadora de comissões",
        description: "Comissões de CPPEM, Colégio, Suporte e Unicive, com o relatório pronto para copiar ou imprimir",
        icon: <HandCoins className={icon} />,
      },
      {
        href: "/apresentacoes",
        label: "Apresentações",
        title: "Apresentações de produtos",
        description: "Slides dos produtos para abrir pelo link ou baixar o arquivo e apresentar",
        icon: <Presentation className={icon} />,
      },
      INDICACOES,
    ],
  },
  {
    id: "marketing",
    label: "Marketing",
    description: "Jornada do cliente, playbook de marketing, manual das marcas, links para social media, redes sociais de cada BU e plano de indicação",
    icon: <Megaphone className={icon} />,
    tools: [
      {
        href: "https://jornada-cliente-cppem-wine.vercel.app",
        label: "Jornada do cliente",
        title: "Jornada do cliente",
        description: "Mapas da jornada do cliente e do ciclo de LTV (documento interno)",
        icon: <Waypoints className={icon} />,
        externo: true,
      },
      {
        href: NOTION_PLAYBOOK_MARKETING,
        label: "Playbook de marketing",
        title: "Playbook de marketing",
        description: "Como o marketing trabalha: processos, rotinas e padrões (documento no Notion)",
        icon: <BookMarked className={icon} />,
        externo: true,
      },
      {
        href: NOTION_PLAYBOOK_MARKETING,
        label: "Manual das marcas",
        title: "Manual das marcas",
        description: "Identidade, tom de voz e uso de cada marca do grupo (documento no Notion)",
        icon: <Palette className={icon} />,
        externo: true,
      },
      {
        href: "/social-media",
        label: "Links para social media",
        title: "Links para social media",
        description: "Links de atendimento, bio, comunidade e loja de cada marca, prontos para copiar",
        icon: <AtSign className={icon} />,
      },
      {
        href: "/redes-sociais",
        label: "Redes sociais",
        title: "Redes sociais",
        description: "Todas as redes de cada BU, prontas para abrir e copiar",
        icon: <Share2 className={icon} />,
      },
      INDICACOES,
    ],
  },
  {
    id: "rh",
    label: "RH",
    description: "RH GM, Livro dos Recordes, como estudar, trilhas de cursos, treinamentos internos e a biblioteca do time",
    icon: <UsersRound className={icon} />,
    tools: [
      {
        href: "https://vagas.cppem.com.br/meu/entrar",
        label: "RH GM",
        title: "RH GM",
        description: "Portal do colaborador no sistema oficial de RH da empresa: entre com a sua conta",
        icon: <IdCard className={icon} />,
        externo: true,
      },
      {
        href: "https://links.cppem.com.br/recordes-equipe",
        label: "Livro dos Recordes",
        title: "Livro dos Recordes",
        description: "Os recordes e conquistas da equipe",
        icon: <Trophy className={icon} />,
        externo: true,
      },
      {
        href: "/como-estudar",
        label: "Como estudar",
        title: "Como estudar",
        description: "A pirâmide de aprendizagem: quanto mais ativo o estudo, mais você guarda",
        icon: <Lightbulb className={icon} />,
      },
      {
        href: "/trilhas",
        label: "Trilhas G4 Skills",
        title: "Trilhas G4 Skills",
        description: "Trilhas de cursos do G4 por área, com o passo a passo e o link de cada curso",
        icon: <GraduationCap className={icon} />,
      },
      {
        href: "/trilhas-internas",
        label: "Trilhas Internas",
        title: "Trilhas Internas",
        description: "Tutoriais e treinamentos feitos pelo nosso time, por área",
        icon: <Route className={icon} />,
      },
      {
        href: "/biblioteca",
        label: "Biblioteca",
        title: "Biblioteca",
        description: "Livros de estudo do time, com capa, resumo e para quem cada um é indicado",
        icon: <BookOpen className={icon} />,
      },
    ],
  },
  {
    id: "servicos",
    label: "Serviços",
    description: "Comida, academia, saúde, transporte, finanças, educação e benefícios",
    icon: <Store className={icon} />,
    tools: [
      {
        href: "/food-service",
        label: "Food Service",
        title: "Food Service",
        description: "Restaurante parceiro, cantinas do prédio e apps de delivery",
        icon: <UtensilsCrossed className={icon} />,
      },
      {
        href: "/academia",
        label: "Academia",
        title: "Academia: Selfit",
        description: "Plano corporativo Selfit e a unidade mais perto de você",
        icon: <Dumbbell className={icon} />,
      },
      {
        href: "https://saude.cppem.com.br/login",
        label: "Saúde",
        title: "Grupo Mota Saúde",
        description: "Nosso app de saúde, bem-estar e conquistas",
        icon: <HeartPulse className={icon} />,
        externo: true,
      },
      {
        href: "/autoescola",
        label: "Autoescola",
        title: "Autoescola Dirija+",
        description: "Tire sua CNH de carro e moto com a parceria da Autoescola Dirija+",
        icon: <CarFront className={icon} />,
      },
      {
        href: "/transporte",
        label: "Transporte",
        title: "Transporte",
        description: "Cartão Leva para ônibus e apps de corrida",
        icon: <Bus className={icon} />,
      },
      {
        href: "/financas",
        label: "Finanças",
        title: "Finanças",
        description: "App Domínio Financeiro e o e-book de educação financeira",
        icon: <Wallet className={icon} />,
      },
      {
        href: "/educacao",
        label: "Educação",
        title: "Educação",
        description: "Supletivo, faculdade EAD com bolsa e colégio para os filhos",
        icon: <School className={icon} />,
      },
      {
        href: "https://cppem.com.br/parceiros",
        label: "Parceiros",
        title: "Parceiros",
        description: "Rede de parceiros com benefícios e descontos para a equipe",
        icon: <Handshake className={icon} />,
        externo: true,
      },
    ],
  },
];

/** Grupo ao qual o endereço pertence (null na página inicial). */
export function groupOf(pathname: string): Group | null {
  return GROUPS.find((group) => group.tools.some((tool) => !tool.externo && pathname.startsWith(tool.href))) ?? null;
}

/** Atributos de link: as abas externas abrem em nova aba. */
export function linkProps(tool: Tool) {
  return tool.externo ? { target: "_blank", rel: "noopener" } : {};
}
