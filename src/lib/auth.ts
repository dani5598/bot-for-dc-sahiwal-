/**
 * Session helpers — JWT signing and verification via `jose`.
 *
 * Everything here must stay Edge-safe: `src/middleware.ts` imports it. Password
 * hashing lives in `lib/password.ts` because bcrypt is Node-only.
 */
// Imported from jose's subpaths rather than its barrel: the barrel pulls in the
// JWE encrypt/decrypt code, whose deflate helpers trip Edge-runtime warnings we
// would never actually execute — we only ever sign and verify a JWS.
import { SignJWT } from "jose/jwt/sign";
import { jwtVerify } from "jose/jwt/verify";
import { config } from "./config";
import type { Role } from "@prisma/client";

const ISSUER = "dc-sahiwal-ai-assistant";
const secret = new TextEncoder().encode(config.jwt.secret);

export interface SessionPayload {
  sub: string;
  role: Role;
  name: string;
  [key: string]: unknown;
}

export async function signSession(payload: SessionPayload): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(config.jwt.expiresIn)
    .setIssuer(ISSUER)
    .sign(secret);
}

export async function verifySession(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secret, { issuer: ISSUER });
    return payload as SessionPayload;
  } catch {
    return null;
  }
}

export const SESSION_COOKIE = "dcs_session";

const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

/** Build the Set-Cookie header value for a freshly issued session. */
export function sessionCookie(token: string): string {
  const parts = [
    `${SESSION_COOKIE}=${token}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${SESSION_MAX_AGE}`,
  ];
  if (config.isProd) parts.push("Secure");
  return parts.join("; ");
}

/** Build the Set-Cookie header value that clears the session. */
export function clearSessionCookie(): string {
  const parts = [`${SESSION_COOKIE}=`, "Path=/", "HttpOnly", "SameSite=Lax", "Max-Age=0"];
  if (config.isProd) parts.push("Secure");
  return parts.join("; ");
}

export const ADMIN_ROLES: Role[] = ["EDITOR", "OPERATOR", "ADMIN", "SUPER_ADMIN"];

export function isAdminRole(role: Role): boolean {
  return ADMIN_ROLES.includes(role);
}

export function getPostLoginPath(role: Role): string {
  return isAdminRole(role) ? "/admin" : "/chat";
}
