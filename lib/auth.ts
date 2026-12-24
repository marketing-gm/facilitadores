import "server-only";

import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getSetting, query, setSetting } from "@/lib/db";
import { sessaoConferida } from "@/lib/session-cache";

// Senhas e sessões. Duas senhas: a do SITE (entrada de todo usuário, vale 24 horas) e a do PAINEL (/admin),
// que também libera as senhas do Wi-Fi da equipe.
// Guardamos só o hash scrypt das senhas e o hash SHA-256 do token de sessão. O token fica num cookie httpOnly.
export type Kind = "admin" | "site";

export const SITE_COOKIE = "cppem_site";
const COOKIE: Record<Kind, string> = { admin: "cppem_admin", site: SITE_COOKIE };
const SETTING: Record<Kind, string> = { admin: "admin_password", site: "site_password" };
const TTL_SECONDS: Record<Kind, number> = { admin: 7 * 86400, site: 24 * 3600 };
// Senhas erradas permitidas por endereço de internet em WINDOW_MIN minutos. A senha do SITE é de todos e a equipe
// entra pela mesma internet (o escritório), então o limite dela é alto: erros de gente diferente se somam.
// O painel tem uma pessoa só e protege mais coisa, por isso o limite é baixo.
const MAX_FAILS: Record<Kind, number> = { site: 30, admin: 5 };
const WINDOW_MIN = 15;

export const MIN_PASSWORD = 8;

export function hashPassword(password: string) {
  const salt = crypto.randomBytes(16).toString("hex");
  return `scrypt:${salt}:${crypto.scryptSync(password, salt, 64).toString("hex")}`;
}

function verifyHash(password: string, stored: string) {
  const [, salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const a = crypto.scryptSync(password, salt, 64);
  const b = Buffer.from(hash, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export const sha = (token: string) => crypto.createHash("sha256").update(token).digest("hex");

async function clientIp() {
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "local").trim();
}

/** Confere a senha e, se certa, abre a sessão (cookie). Devolve null se deu certo, ou a mensagem de erro. */
export async function login(kind: Kind, password: string): Promise<string | null> {
  const ip = await clientIp();
  const [fails] = await query<{ n: string; espera: string | null }>(
    `select count(*) n, ceil(extract(epoch from (min(created_at) + interval '${WINDOW_MIN} minutes' - now())) / 60) espera
       from login_attempts where kind = $1 and ip = $2 and created_at > now() - interval '${WINDOW_MIN} minutes'`,
    [kind, ip],
  );
  if (Number(fails.n) >= MAX_FAILS[kind]) {
    // a trava termina quando a tentativa mais antiga sai da janela, não só depois de 15 minutos cheios
    const min = Math.min(Math.max(Number(fails.espera) || 1, 1), WINDOW_MIN);
    return `Muitas tentativas erradas. Tente de novo em ${min} minuto${min > 1 ? "s" : ""}.`;
  }

  const stored = await getSetting<{ hash: string }>(SETTING[kind]);
  if (!stored || !password || !verifyHash(password, stored.hash)) {
    await query("insert into login_attempts (kind, ip) values ($1, $2)", [kind, ip]);
    return "Senha incorreta.";
  }

  const token = crypto.randomBytes(32).toString("base64url");
  await query("delete from sessions where expires_at < now()");
  // entrou: as senhas erradas anteriores daquele endereço deixam de contar (e as muito antigas são limpas)
  await query("delete from login_attempts where (kind = $1 and ip = $2) or created_at < now() - interval '1 day'", [kind, ip]);
  await query("insert into sessions (token_hash, kind, expires_at) values ($1, $2, now() + ($3 || ' seconds')::interval)", [sha(token), kind, String(TTL_SECONDS[kind])]);
  (await cookies()).set(COOKIE[kind], token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: TTL_SECONDS[kind],
  });
  return null;
}

export async function hasSession(kind: Kind): Promise<boolean> {
  const token = (await cookies()).get(COOKIE[kind])?.value;
  if (!token) return false;
  const hash = sha(token);
  const consultar = async () => (await query("select 1 from sessions where token_hash = $1 and kind = $2 and expires_at > now()", [hash, kind])).length > 0;
  // sessão do SITE: conferência guardada por 60 s por instância (a mesma do proxy), em vez de uma consulta por arquivo e por página.
  // A do PAINEL protege escrita e segredos: sempre confere no banco.
  return kind === "site" ? sessaoConferida(hash, consultar) : consultar();
}

/** Barra quem não abriu a sessão do painel. Chame no começo de toda página e ação do /admin. */
export async function requireAdmin() {
  if (!(await hasSession("admin"))) redirect("/admin/login");
}

export async function logout(kind: Kind) {
  const store = await cookies();
  const token = store.get(COOKIE[kind])?.value;
  if (token) await query("delete from sessions where token_hash = $1", [sha(token)]);
  store.delete(COOKIE[kind]);
}

/** Troca a senha. Encerra todas as sessões daquele tipo (a do painel mantém quem está trocando, que entra de novo). */
export async function changePassword(kind: Kind, newPassword: string) {
  await setSetting(SETTING[kind], { hash: hashPassword(newPassword) });
  await query("delete from sessions where kind = $1", [kind]);
}

export async function checkPassword(kind: Kind, password: string) {
  const stored = await getSetting<{ hash: string }>(SETTING[kind]);
  return Boolean(stored && verifyHash(password, stored.hash));
}
