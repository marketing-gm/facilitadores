import { Building2, FolderOpen, GraduationCap, Handshake, Landmark, Megaphone, Users, Wallet, type LucideProps } from "lucide-react";

const ICONES: Record<string, typeof Building2> = {
  TODAS: Building2,
  "GESTÃO": Landmark,
  COMERCIAL: Handshake,
  MARKETING: Megaphone,
  FINANCEIRO: Wallet,
  "PEDAGÓGICO": GraduationCap,
  PESSOAS: Users,
};

/** Ícone de cada área (traço simples, na cor do tema). Área nova usa a pasta. */
export function IconeArea({ area, ...props }: { area: string } & LucideProps) {
  const Icone = ICONES[area] ?? FolderOpen;
  return <Icone aria-hidden {...props} />;
}
