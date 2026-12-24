import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // o sync completo da Guru leva ~2 minutos (cota de 360 chamadas/min); o padrão de 60s
  // derrubaria o build
  staticPageGenerationTimeout: 300,
  // há outros package-lock.json nas pastas acima; fixa a raiz neste projeto
  turbopack: { root: path.resolve(".") },
  // imagens e dados estáticos da pasta public: o navegador guarda por 1 dia e renova em segundo plano por até 7
  // (sem isso, cada visita perguntava ao servidor se cada imagem mudou)
  async headers() {
    return [
      {
        source: "/:arquivo(.+)\\.(png|jpg|jpeg|webp|svg|gif|json)",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
  // a aba "Ferramentas" (antes "Acessos") foi removida: os endereços antigos levam à página inicial
  async redirects() {
    return [
      { source: "/acessos", destination: "/", permanent: true },
      { source: "/ferramentas", destination: "/", permanent: true },
      // a aba Parceiros leva direto ao site oficial
      { source: "/parceiros", destination: "https://cppem.com.br/parceiros", permanent: false },
    ];
  },
  // envio de vários arquivos .md de uma vez no painel da Galeria de Prompts (padrão: 1 MB)
  experimental: { serverActions: { bodySizeLimit: "5mb" } },
  // Sem cacheComponents: o catálogo usa unstable_cache (Data Cache da Vercel), que é
  // compartilhado entre instâncias e não tem o limite de 50s do 'use cache' no build.
};

export default nextConfig;
