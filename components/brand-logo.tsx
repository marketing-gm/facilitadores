import Image from "next/image";

// Logos do Grupo Mota em vetor (public/logos): nítidas em qualquer tela. Branca no tema escuro, azul no claro.
const LOGOS = {
  completa: { nome: "grupo-mota", width: 873, height: 225 },
  compacta: { nome: "grupo-mota-compacta", width: 873, height: 225 },
  simbolo: { nome: "grupo-mota-simbolo", width: 3000, height: 3000 },
};

/** completa: com "educação, tecnologia, inovação"; compacta: sem a frase, para o menu; simbolo: só o ícone. */
export function BrandLogo({ variante = "completa", className = "" }: { variante?: keyof typeof LOGOS; className?: string }) {
  const { nome, width, height } = LOGOS[variante];
  const props = { width, height, unoptimized: true, loading: "eager" as const };
  return (
    <>
      <Image {...props} alt="Grupo Mota" src={`/logos/${nome}.svg`} className={`so-escuro ${className}`} />
      <Image {...props} alt="Grupo Mota" src={`/logos/${nome}-azul.svg`} className={`so-claro ${className}`} />
    </>
  );
}
