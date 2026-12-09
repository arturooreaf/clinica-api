import { createHash, randomBytes } from "node:crypto";

// A refresh token is "<sessionId>.<secret>". The session id says which row to
// look at; the secret proves the token is the latest one of that session.
// Only the SHA-256 of the secret is stored. A fast hash is enough here
// (unlike passwords) because the secret is 32 random bytes: nobody can guess it.

export function generateRefreshSecret(): string {
  return randomBytes(32).toString("base64url");
}

export function hashRefreshSecret(secret: string): string {
  return createHash("sha256").update(secret).digest("hex");
}

export function buildRefreshToken(sessionId: string, secret: string): string {
  return `${sessionId}.${secret}`;
}

export function parseRefreshToken(
  refreshToken: string,
): { sessionId: string; secret: string } | undefined {
  const parts = refreshToken.split(".");
  const sessionId = parts[0];
  const secret = parts[1];
  const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
  if (
    parts.length !== 2 ||
    !sessionId ||
    !secret ||
    !uuidPattern.test(sessionId)
  ) {
    return undefined;
  }
  return { sessionId, secret };
}
