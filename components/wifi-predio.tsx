import QRCode from "qrcode";
import Link from "next/link";
import { Lock } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { SecretField } from "@/components/secret-field";
import { wifiQrPayload, type Predio, type WifiInterna, type WifiVisitantes } from "@/config/wifi";

/** Wi-Fi de um prédio: rede de clientes (senha e QR Code à vista) e redes da equipe (só para o administrador). */
export async function WifiPredio({
  predio,
  clientes,
  equipe,
  liberado,
}: {
  predio: Predio;
  clientes: WifiVisitantes;
  equipe: WifiInterna[];
  liberado: boolean;
}) {
  const qr = clientes.nome
    ? await QRCode.toString(wifiQrPayload(clientes.nome, clientes.senha), { type: "svg", margin: 0, errorCorrectionLevel: "M" })
    : "";

  return (
    <>
      <section aria-labelledby={`clientes-${predio.slug}`} className="rounded-2xl border border-line bg-surface p-4 sm:p-6">
        <h2 id={`clientes-${predio.slug}`} className="ui-label text-sm text-accent-light">
          Rede para clientes
        </h2>

        {clientes.nome ? (
          <div className="mt-4 grid gap-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <div className="space-y-4">
              <div>
                <p className="ui-label text-[11px] text-muted">Nome da rede</p>
                <p className="mt-1 break-words font-display text-xl font-bold text-ink sm:text-2xl">{clientes.nome}</p>
                <CopyButton value={clientes.nome} label="Copiar nome" className="mt-2" />
              </div>
              <div>
                <p className="ui-label text-[11px] text-muted">Senha</p>
                <p className="mt-1 break-all font-mono text-lg text-accent-pale sm:text-xl">{clientes.senha}</p>
                <CopyButton value={clientes.senha} label="Copiar senha" className="mt-2" />
              </div>
            </div>

            <figure className="mx-auto w-full max-w-[260px] sm:mx-0">
              <div
                role="img"
                aria-label={`QR Code para conectar na rede ${clientes.nome}`}
                className="rounded-xl bg-white p-4 [&>svg]:block [&>svg]:h-auto [&>svg]:w-full"
                dangerouslySetInnerHTML={{ __html: qr }}
              />
              <figcaption className="mt-2 text-center text-xs text-soft">Aponte a câmera do celular para se conectar</figcaption>
            </figure>
          </div>
        ) : (
          <p className="mt-3 text-sm text-muted">Rede de clientes ainda não cadastrada.</p>
        )}
      </section>

      <section aria-labelledby={`equipe-${predio.slug}`} className="mt-6 rounded-2xl border border-line bg-surface p-4 sm:p-6">
        <h2 id={`equipe-${predio.slug}`} className="ui-label text-sm text-accent-light">
          Redes da equipe
        </h2>
        <p className="mt-1 text-sm text-soft">Acesso restrito ao administrador. Não passe estas senhas para clientes.</p>
        {liberado ? (
          <div className="mt-4 space-y-3">
            {equipe.map((rede) => (
              <SecretField key={rede.id} label={`Wi-Fi ${rede.nome}`} value={rede.senha} />
            ))}
            {equipe.length === 0 && <p className="text-sm text-muted">Nenhuma rede da equipe cadastrada neste prédio.</p>}
          </div>
        ) : (
          <>
            <p className="mt-3 text-sm text-ink-soft">Para ver as senhas, entre como administrador e volte a esta página.</p>
            <Link href="/admin/login" prefetch={false} className="ghost-button ui-label mt-3 inline-flex min-h-11 items-center gap-2 rounded-md px-4">
              <Lock aria-hidden className="h-4 w-4" />
              <span className="text-xs">Entrar como administrador</span>
            </Link>
          </>
        )}
      </section>
    </>
  );
}
