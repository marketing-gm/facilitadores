// Plano de Indicação (/indicacoes, nos grupos Comercial e Marketing).
// Todo o conteúdo mora aqui, menos a mensagem pronta de WhatsApp, que o administrador edita em
// /admin/indicacoes (as de baixo são o texto inicial, usado enquanto nada foi salvo no painel).

export type Nivel = { nome: "Bronze" | "Prata" | "Ouro"; quantidade: string; legenda: string; premio: string };
export type Passo = { titulo: string; texto: string };

type Base = {
  slug: "colegio" | "concursos" | "unicive";
  nome: string;
  /** Nome na aba, no celular */
  curto: string;
  resumo: string;
  link: string;
  mensagem: string;
};

/** Programa com premiação por níveis (Concursos e UNICIVE). */
export type ProgramaNiveis = Base & {
  niveis: Nivel[];
  /** Observação abaixo dos níveis (o trecho antes dos dois-pontos fica em destaque) */
  notaNiveis?: { destaque: string; texto: string };
  /** Benefício de quem foi indicado (uma linha por item) */
  indicado: { destaque: string; texto: string }[];
  fluxo: Passo[];
  /** Linha acima das regras */
  produtos?: string;
  regras: string[];
  entrega: { texto: string; destaque?: string; observacao?: string };
};

/** Programa de crédito por indicação (Colégio): um valor fixo de desconto a cada matrícula. */
export type ProgramaCredito = Base & {
  credito: {
    /** Reais de desconto por matrícula efetivada */
    valor: number;
    chamada: string;
    pontos: { titulo: string; texto: string }[];
    /** Benefício de quem foi indicado */
    indicado: { destaque: string; texto: string }[];
    passos: Passo[];
    perguntas: { pergunta: string; resposta: string }[];
    aviso: string;
  };
};

export type Programa = ProgramaNiveis | ProgramaCredito;

export const PROGRAMAS: Programa[] = [
  {
    slug: "colegio",
    nome: "Colégio CPPEM",
    curto: "Colégio",
    resumo: "Programa Indique e Ganhe 2027.",
    link: "https://links.cppem.com.br/colegio-indique",
    credito: {
      valor: 300,
      chamada: "A cada novo aluno que efetivar a matrícula por meio da indicação, quem indicou ganha R$ 300 em créditos para descontar das mensalidades.",
      pontos: [
        { titulo: "Quem pode participar", texto: "Pais e responsáveis, mesmo que ainda não tenham filhos matriculados no Colégio CPPEM." },
        { titulo: "Quando o crédito vale", texto: "Só quando o novo aluno efetiva a matrícula e o pagamento é confirmado." },
        { titulo: "Como é usado", texto: "Só como desconto nas mensalidades. Não é dinheiro, PIX nem saque. Os créditos acumulam." },
      ],
      indicado: [{ destaque: "Bolsa exclusiva de 40%", texto: "para a família que chega por indicação." }],
      passos: [
        { titulo: "Registrar a indicação", texto: "Pelo canal oficial do programa. A família interessada autoriza o contato ou cadastra os próprios dados." },
        { titulo: "Conferência", texto: "A equipe comercial verifica o cadastro e possíveis duplicidades e dá continuidade ao atendimento." },
        { titulo: "Matrícula efetivada", texto: "A secretaria confirma a matrícula e o financeiro confirma o pagamento. Antes disso, nenhum crédito é liberado." },
        { titulo: "Confirmação", texto: "Quem indicou é avisado pelo WhatsApp quando o crédito de R$ 300 estiver disponível." },
        { titulo: "Uso do desconto", texto: "O crédito entra no saldo e abate as mensalidades. Quem ainda não está matriculado usa depois da própria matrícula." },
      ],
      perguntas: [
        { pergunta: "Recebo R$ 300 em dinheiro?", resposta: "Não. O benefício é um crédito educacional, usado só como desconto nas mensalidades." },
        { pergunta: "Indiquei alguém. Já tenho direito ao crédito?", resposta: "Não. A matrícula do aluno indicado precisa ser realizada e o pagamento confirmado." },
        { pergunta: "E a família indicada, ganha o quê?", resposta: "Uma bolsa exclusiva de 40%." },
        { pergunta: "Posso indicar sem ter filho matriculado?", resposta: "Sim. Os créditos ficam acumulados para usar depois que a própria matrícula for efetivada." },
        { pergunta: "Posso acumular várias indicações?", resposta: "Sim. Cinco matrículas confirmadas, por exemplo, geram R$ 1.500 em créditos educacionais." },
        { pergunta: "Como saberei que a indicação deu certo?", resposta: "O colégio envia uma confirmação pelo WhatsApp depois de validar a matrícula e liberar o crédito." },
        { pergunta: "E se o crédito for maior que a mensalidade?", resposta: "O saldo pode ser usado nas mensalidades seguintes, conforme o regulamento do programa." },
      ],
      aviso: "As condições complementares serão divulgadas após a aprovação do regulamento.",
    },
    mensagem: `_Notícia boa!_

Você pode indicar famílias para o *Colégio CPPEM* e ganhar *R$ 300 de desconto* nas suas mensalidades a cada nova matrícula efetivada pela sua indicação. E a família indicada ganha uma *bolsa exclusiva de 40%*.

Faça sua indicação por aqui:

https://links.cppem.com.br/colegio-indique`,
  },
  {
    slug: "concursos",
    nome: "CPPEM Concursos",
    curto: "Concursos",
    resumo: "Indicações para produtos elegíveis do preparatório.",
    link: "https://links.cppem.com.br/cppem-indique",
    niveis: [
      { nome: "Bronze", quantidade: "1", legenda: "compra confirmada", premio: "Material Digital + R$ 50 em Créditos CPPEM" },
      { nome: "Prata", quantidade: "2", legenda: "compras confirmadas", premio: "R$ 100 em Créditos CPPEM" },
      { nome: "Ouro", quantidade: "3", legenda: "compras confirmadas", premio: "15% OFF qualquer produto + Descontão em cursos de nível superior" },
    ],
    notaNiveis: { destaque: "Créditos CPPEM", texto: "é o valor que a pessoa tem para utilizar de desconto em nossos produtos." },
    indicado: [{ destaque: "10% OFF", texto: "na primeira compra de qualquer produto." }],
    fluxo: [
      { titulo: "Receber indicação", texto: "Envio pelo link do programa." },
      { titulo: "Validar o lead", texto: "Liderança verifica os sistemas do CPPEM." },
      { titulo: "Confirmar compra", texto: "Somente compra confirmada entra no placar." },
      { titulo: "Conceder benefício", texto: "Conferir o nível e os benefícios da campanha." },
    ],
    produtos: "Turma Presencial · Curso Online · Mentorias",
    regras: [
      "Se o indicado **já estiver em algum formulário, sistema, CRM ou WhatsApp do CPPEM**, o indicador não é apto ao prêmio (evita falsas indicações).",
      "A verificação deve ser feita por um coordenador ou liderança (Tecnologia, CRM ou Vendas).",
      "Somente a compra confirmada entra no placar. Os benefícios podem variar conforme campanha vigente.",
    ],
    entrega: {
      texto: "Conferir o nível após a compra confirmada e os benefícios da campanha vigente.",
      observacao: "O documento original não especifica o responsável nem o procedimento de liberação dos créditos e demais benefícios.",
    },
    mensagem: `_Notícia boa!_

Você pode participar do programa de indicação do CPPEM e alguns prêmios e benefícios para você e pra quem indicar.

Clique nesse link e veja como funciona:

https://links.cppem.com.br/cppem-indique`,
  },
  {
    slug: "unicive",
    nome: "UNICIVE",
    curto: "UNICIVE",
    resumo: "Indicações para matrícula em cursos elegíveis.",
    link: "https://links.cppem.com.br/unicv-indique",
    niveis: [
      { nome: "Bronze", quantidade: "1", legenda: "matrícula confirmada", premio: "R$ 50,00" },
      { nome: "Prata", quantidade: "2", legenda: "matrículas confirmadas", premio: "R$ 100,00" },
      { nome: "Ouro", quantidade: "3", legenda: "matrículas confirmadas", premio: "R$ 150,00" },
    ],
    indicado: [
      { destaque: "60% de desconto na matrícula:", texto: "de R$ 250 por R$ 99,90." },
      { destaque: "73% de desconto na mensalidade:", texto: "de R$ 649,90 por R$ 149,90." },
    ],
    fluxo: [
      { titulo: "Receber indicação", texto: "Envio dos contatos pelo link do programa." },
      { titulo: "Validar e atender", texto: "Liderança verifica elegibilidade; equipe atende." },
      { titulo: "Confirmar matrícula", texto: "Somente matrícula confirmada entra no placar." },
      { titulo: "Pagar o prêmio", texto: "Encaminhar a chave Pix ao gestor financeiro." },
    ],
    regras: [
      "O indicado precisa se matricular em algum curso com **matrícula acima de R$ 99**.",
      "Se o indicado **já estiver em algum formulário, sistema, CRM ou WhatsApp**, o indicador não é apto ao prêmio (evita falsas indicações).",
      "A verificação deve ser feita por um coordenador ou liderança (Tecnologia, CRM ou Vendas).",
      "A premiação é por quantidade de matrículas confirmadas (1ª, 2ª, 3ª).",
    ],
    entrega: {
      destaque: "Como pagamos o prêmio:",
      texto: "enviar a chave Pix do indicador para o gestor financeiro. O gestor financeiro realiza o pagamento.",
    },
    mensagem: `_Notícia boa!_

Você pode participar do programa de indicação da *Unicive Caruaru* e alguns prêmios e benefícios para você e pra quem indicar.

Clique nesse link e veja como funciona:

https://links.cppem.com.br/unicv-indique`,
  },
];

/** Chave da tabela settings com as mensagens editadas: { colegio, concursos, unicive }. */
export const CHAVE_MENSAGENS = "indicacao_mensagens";
