import type { Metadata } from "next";
import QRCode from "qrcode";
import { Download, ExternalLink } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { PageHeader } from "@/components/page-header";
import { SlackLogo } from "@/components/slack-logo";
import { SLACK, TUTORIAL_AGENDA as AGENDA, TUTORIAL_NOTIFICACOES as TUTORIAL } from "@/config/slack";

// Aba Slack (/slack, grupo Geral), nesta ordem: vídeo de notificações, vídeo do Google Agenda, baixar o app e convite (link + QR Code). Links em config/slack.ts.
export const metadata: Metadata = {
  title: "Slack | Facilitadores Grupo Mota",
  description: "Vídeos de notificações e do Google Agenda, download do app e convite para entrar no Slack do Grupo Mota.",
};

const botao = "ui-label inline-flex min-h-10 items-center justify-center gap-2 rounded-md px-4 text-xs";

export default async function SlackPage() {
  // gerado no build: a página é estática
  const qr = await QRCode.toString(SLACK.convite, { type: "svg", margin: 0, errorCorrectionLevel: "M" });

  return (
    <main className="mx-auto w-full max-w-4xl px-4 pb-4 pt-8 sm:px-6 sm:pb-12">
      <PageHeader crumb="Slack" eyebrow="Geral · Grupo Mota" title={<>Slack <span className="text-accent-light">do Grupo Mota</span></>} />

      <section aria-labelledby="notificacoes" className="rounded-2xl border border-line bg-surface p-4 sm:p-6">
        <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          <div>
            <h2 id="notificacoes" className="ui-label text-sm text-accent-light">Notificações no celular</h2>
            <p className="mt-2 text-sm text-ink-soft">
              Vídeo curto, de menos de 1 minuto, mostrando como deixar as notificações do Slack no celular do jeito certo.
              Cada pessoa escolhe como quer ser avisada.
            </p>
          </div>

          <figure className="mx-auto w-full max-w-[260px] sm:mx-0">
            {/* #t=0.1 faz o iPhone mostrar um quadro do vídeo antes de tocar */}
            <video
              src={`${TUTORIAL.src}#t=0.1`}
              controls
              playsInline
              preload="metadata"
              aria-label="Tutorial: como configurar as notificações do Slack no celular"
              style={{ aspectRatio: `${TUTORIAL.largura} / ${TUTORIAL.altura}` }}
              className="w-full rounded-xl border border-line bg-black object-contain"
            />
            <figcaption className="mt-2 text-center text-xs text-soft">Toque para assistir</figcaption>
          </figure>
        </div>
      </section>

      <section aria-labelledby="agenda" className="mt-6 rounded-2xl border border-line bg-surface p-4 sm:p-6">
        <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          <div>
            <h2 id="agenda" className="ui-label text-sm text-accent-light">Google Agenda no Slack</h2>
            <p className="mt-2 text-sm text-ink-soft">
              Vídeo de cerca de 2 minutos: como conectar o app Google Calendar ao Slack para ser avisado das reuniões,
              ajustar os avisos (agenda do dia e status automático) e criar eventos pelo comando <code className="font-mono text-accent-pale">/gcal</code>.
            </p>
          </div>

          <figure className="mx-auto w-full max-w-[340px] sm:mx-0">
            <video
              src={`${AGENDA.src}#t=0.1`}
              controls
              playsInline
              preload="metadata"
              aria-label="Tutorial: como configurar o Google Agenda no Slack para ser avisado das reuniões"
              style={{ aspectRatio: `${AGENDA.largura} / ${AGENDA.altura}` }}
              className="w-full rounded-xl border border-line bg-black object-contain"
            />
            <figcaption className="mt-2 text-center text-xs text-soft">Toque para assistir</figcaption>
          </figure>
        </div>
      </section>

      <section aria-labelledby="app" className="mt-6 rounded-2xl border border-line bg-surface p-4 sm:p-6">
        <div className="flex items-center gap-4">
          <span className="flex h-16 w-16 flex-none items-center justify-center rounded-2xl bg-white p-3 sm:h-20 sm:w-20">
            <SlackLogo className="h-full w-full" />
          </span>
          <div className="min-w-0">
            <h2 id="app" className="font-display text-xl font-bold uppercase tracking-tight text-ink sm:text-2xl">Baixar o app</h2>
            <p className="mt-1 text-sm text-soft">
              Um link só: no iPhone abre a App Store, no Android abre a Google Play e no computador abre o download do Slack.
            </p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <a href="/slack/app" target="_blank" rel="noopener noreferrer" className={`accent-button ${botao}`}>
            <Download className="h-4 w-4" />
            Baixar o Slack
          </a>
        </div>
      </section>

      <section aria-labelledby="convite" className="mt-6 rounded-2xl border border-line bg-surface p-4 sm:p-6">
        <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          <div>
            <h2 id="convite" className="ui-label text-sm text-accent-light">Convite para o workspace</h2>
            <p className="mt-2 text-sm text-ink-soft">
              Para quem ainda não está no Slack. Envie o link ou mostre o QR Code para a pessoa entrar.
            </p>
            <p className="mt-4 break-all font-mono text-sm text-accent-pale">{SLACK.convite}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <CopyButton value={SLACK.convite} label="Copiar convite" />
              <a href={SLACK.convite} target="_blank" rel="noopener noreferrer" className={`ghost-button ${botao}`}>
                <ExternalLink className="h-4 w-4" />
                Abrir convite
              </a>
            </div>
          </div>

          <figure className="mx-auto w-full max-w-[240px] sm:mx-0">
            <div
              role="img"
              aria-label="QR Code do convite para o Slack do Grupo Mota"
              className="rounded-xl bg-white p-4 [&>svg]:block [&>svg]:h-auto [&>svg]:w-full"
              dangerouslySetInnerHTML={{ __html: qr }}
            />
            <figcaption className="mt-2 text-center text-xs text-soft">Aponte a câmera do celular para entrar</figcaption>
          </figure>
        </div>
      </section>

    </main>
  );
}
