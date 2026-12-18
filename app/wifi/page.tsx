import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { PredioTabs } from "@/components/predio-tabs";
import { WifiPredio } from "@/components/wifi-predio";
import { PREDIOS } from "@/config/wifi";
import { hasSession } from "@/lib/auth";
import { getWifiInternas, getWifiVisitantes } from "@/lib/data";

// Aba Wi-Fi (/wifi, grupo Geral), dividida por prédio: rede de clientes com QR Code e redes da equipe só para o administrador.
// Dados no banco (painel /admin/wifi). As senhas da equipe só saem do banco com a sessão do painel aberta.
export const metadata: Metadata = {
  title: "Wi-Fi | Facilitadores Grupo Mota",
  description: "Wi-Fi dos prédios Getúlio Vargas e Luiz Gonzaga: rede para clientes e redes da equipe.",
};

export const dynamic = "force-dynamic";

export default async function WifiPage() {
  const clientes = await getWifiVisitantes();
  const liberado = await hasSession("admin");
  const internas = liberado ? await getWifiInternas() : [];

  return (
    <main className="mx-auto w-full max-w-4xl px-4 pb-4 pt-8 sm:px-6 sm:pb-12">
      <PageHeader crumb="Wi-Fi" eyebrow="Geral · Grupo Mota" title={<>Wi-Fi <span className="text-accent-light">do Grupo Mota</span></>} />
      <PredioTabs
        abas={PREDIOS.map((predio) => ({
          slug: predio.slug,
          nome: predio.nome,
          conteudo: (
            <WifiPredio
              predio={predio}
              clientes={clientes[predio.slug]}
              equipe={internas.filter((r) => r.predio === predio.nome)}
              liberado={liberado}
            />
          ),
        }))}
      />
    </main>
  );
}
