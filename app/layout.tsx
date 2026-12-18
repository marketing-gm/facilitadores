import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";
import Navbar from "@/components/Navbar";
import { Tour } from "@/components/tour";
import "./globals.css";

// Inter no corpo; Poppins, a fonte da logo do Grupo Mota, nos títulos e rótulos.
const inter = Inter({ variable: "--font-body", subsets: ["latin"] });
const display = Poppins({ variable: "--font-display", subsets: ["latin"], weight: ["600", "700", "800"] });
const ui = Poppins({ variable: "--font-ui", subsets: ["latin"], weight: ["500", "600", "700"] });

export const metadata: Metadata = {
  title: "Facilitadores Grupo Mota",
  description: "Ferramentas e informações internas da equipe do Grupo Mota: links, calculadoras, Wi-Fi e dados da empresa.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${inter.variable} ${display.variable} ${ui.variable} h-full antialiased`}
      // o script abaixo põe o tema antes de a página aparecer, sem piscar
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: `try{if(localStorage.getItem("gm-tema")==="claro")document.documentElement.dataset.theme="claro"}catch{}` }} />
      </head>
      <body className="page-shell min-h-full flex flex-col font-sans">
        <Navbar />
        {children}
        {/* espaço para a barra de abas fixa do celular */}
        <div aria-hidden className="h-[76px] shrink-0 lg:hidden print:hidden" />
        <Tour />
      </body>
    </html>
  );
}
