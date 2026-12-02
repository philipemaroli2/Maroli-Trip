import { createHash, timingSafeEqual } from "node:crypto";
import { useSession as getEncryptedSession } from "@tanstack/react-start/server";
import { gateCookieOptions } from "./gate-cookie";

export function gateSession(): Promise<
  Awaited<
    ReturnType<
      typeof getEncryptedSession<{
        unlocked?: boolean;
        expires?: number;
        attempts?: number;
        retryAt?: number;
      }>
    >
  >
> {
  const password = process.env["SESSION_SECRET"];
  if (password === undefined) {
    throw new Error("A configuração de acesso não está disponível.");
  }
  return getEncryptedSession<{
    unlocked?: boolean;
    expires?: number;
    attempts?: number;
    retryAt?: number;
  }>({
    password,
    name: "arraial-gate",
    maxAge: 60 * 60 * 24 * 30,
    cookie: gateCookieOptions(),
  });
}
export function passwordMatches(input: string, expected: string): boolean {
  return timingSafeEqual(
    createHash("sha256").update(input).digest(),
    createHash("sha256").update(expected).digest(),
  );
}
export async function requireGate(): Promise<void> {
  const session = await gateSession();
  if (session.data.unlocked !== true || (session.data.expires ?? 0) < Date.now()) {
    throw new Error("Acesso bloqueado. Digite o código novamente.");
  }
}
