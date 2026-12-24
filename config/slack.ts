// Aba Slack (/slack, grupo Geral). Os links são encurtadores da CPPEM: se o destino mudar, troque lá, não aqui.
export const SLACK = {
  convite: "https://links.cppem.com.br/slack-invite",
};

// Lojas do app oficial do Slack (usadas pelo link inteligente /slack/app)
export const SLACK_APP = {
  ios: "https://apps.apple.com/app/slack/id618783545",
  android: "https://play.google.com/store/apps/details?id=com.Slack",
  computador: "https://slack.com/downloads",
};

// Vídeo do tutorial de notificações no celular. Fica em public/slack/; o site exige a senha para abri-lo
// (o proxy.ts só libera imagens, PDF e similares). Para trocar o vídeo, substitua o arquivo mantendo o nome.
export const TUTORIAL_NOTIFICACOES = {
  src: "/slack/tutorial-notificacoes.mp4",
  /** Proporção do vídeo (gravação de tela do celular, em pé): reserva o espaço antes de carregar */
  largura: 1080,
  altura: 2400,
};
