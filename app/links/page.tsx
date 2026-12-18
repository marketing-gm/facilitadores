import Link from "next/link";
import { getCatalog } from "@/lib/catalog";
import { getConcursos } from "@/lib/concursos";
import { getVendedores } from "@/lib/vendedores";
import LinksExplorer from "./links-explorer";

// A página é estática e se renova a cada 10 minutos (ISR); quem acessa nunca espera a Guru.
export const revalidate = 600;
// Um sync completo leva ~30s (até ~90s se a cota da Guru estiver no fim).
export const maxDuration = 300;

export default async function Page() {
  // Se a Guru estiver fora do ar na hora de gerar a página, a página abre mesmo assim:
  // a próxima renovação (ou o botão "Atualizar agora") busca de novo.
  let items: Awaited<ReturnType<typeof getCatalog>>["items"] = [];
  let lastChangeAt = 0;
  let falhou = false;
  const vendedoresP = getVendedores(); // nunca falha: sem o Jarvis, usa a lista de reserva
  const concursosP = getConcursos(); // nunca falha: sem o Jarvis, nenhum produto pergunta o concurso
  try {
    ({ items, lastChangeAt } = await getCatalog());
  } catch {
    falhou = true;
  }
  const [vendedores, concursos] = await Promise.all([vendedoresP, concursosP]);

  return (
    <main className="mx-auto w-full max-w-[1240px] px-4 pb-4 pt-8 sm:pb-12 sm:px-6">
      <nav className="mb-6 flex items-center gap-2 text-sm text-soft" aria-label="Você está em">
        <Link href="/" className="-my-2 py-2 transition-colors hover:text-foreground">
          Início
        </Link>
        <span aria-hidden className="text-muted">›</span>
        <span className="font-medium text-foreground">Links de Pagamento</span>
      </nav>

      <header>
        <p className="eyebrow">Uso interno · Grupo Mota</p>
        <h1 className="display-title mt-2">
          Links de <span className="text-accent-light">Pagamento</span>
        </h1>
      </header>

      <p className="mt-3 text-sm text-soft">
        Direto do checkout Guru — toda oferta ativa aparece aqui, sem cadastro manual.
      </p>

      {falhou && (
        <p className="mt-6 rounded-lg border border-danger/40 bg-surface px-4 py-3 text-sm text-danger">
          Não consegui falar com a Guru agora. Clique em <strong>Atualizar agora</strong> para tentar de novo.
        </p>
      )}

      <LinksExplorer items={items} lastChangeAt={lastChangeAt} vendedores={vendedores} concursos={concursos} />
    </main>
  );
}
