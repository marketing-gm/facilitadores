import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { getLinksSocial } from "@/lib/data";
import LinksSociais from "./links-sociais";

// Links para social media (/social-media, grupo Marketing): links de divulgação por marca. Dados no banco (/admin/social-media).
export const metadata: Metadata = {
  title: "Links para social media | Facilitadores Grupo Mota",
  description: "Links de divulgação de cada marca, prontos para copiar.",
};

export const dynamic = "force-dynamic";

export default async function SocialMediaPage() {
  const links = await getLinksSocial();
  return (
    <main className="mx-auto w-full max-w-4xl px-4 pb-4 pt-8 sm:px-6 sm:pb-12">
      <PageHeader
        crumb="Links para social media"
        eyebrow="Marketing · Grupo Mota"
        title={<>Links <span className="text-accent-light">para social media</span></>}
      />
      <LinksSociais links={links} />
    </main>
  );
}
