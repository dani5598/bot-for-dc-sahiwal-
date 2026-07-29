/**
 * Role-based access control and audit logging for the administration console.
 *
 * Role capabilities:
 *   SUPER_ADMIN — everything, including user management and settings
 *   ADMIN       — everything except changing SUPER_ADMIN accounts
 *   EDITOR      — content: knowledge base, services, departments, announcements,
 *                 forms, emergency contacts, AI training uploads
 *   OPERATOR    — read-only content plus conversations, complaints and tickets
 *   CITIZEN     — no console access
 */
import { cookies, headers } from "next/headers";
import type { Role } from "@prisma/client";
import { prisma } from "@/lib/db";
import { SESSION_COOKIE, verifySession, type SessionPayload } from "@/lib/auth";

export type Permission =
  | "content.read"
  | "content.write"
  | "conversations.read"
  | "complaints.manage"
  | "training.upload"
  | "training.approve"
  | "analytics.read"
  | "users.manage"
  | "settings.manage"
  | "audit.read";

const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  CITIZEN: [],
  OPERATOR: ["content.read", "conversations.read", "complaints.manage", "analytics.read"],
  EDITOR: [
    "content.read",
    "content.write",
    "conversations.read",
    "training.upload",
    "analytics.read",
  ],
  ADMIN: [
    "content.read",
    "content.write",
    "conversations.read",
    "complaints.manage",
    "training.upload",
    "training.approve",
    "analytics.read",
    "users.manage",
    "settings.manage",
    "audit.read",
  ],
  SUPER_ADMIN: [
    "content.read",
    "content.write",
    "conversations.read",
    "complaints.manage",
    "training.upload",
    "training.approve",
    "analytics.read",
    "users.manage",
    "settings.manage",
    "audit.read",
  ],
};

export function permissionsFor(role: Role): Permission[] {
  return ROLE_PERMISSIONS[role] ?? [];
}

export function can(role: Role, permission: Permission): boolean {
  return permissionsFor(role).includes(permission);
}

/** Read the signed session from the request cookie, or null when signed out. */
export async function getSession(): Promise<SessionPayload | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySession(token);
}

export class AuthorizationError extends Error {
  constructor(
    message: string,
    readonly status: 401 | 403
  ) {
    super(message);
    this.name = "AuthorizationError";
  }
}

/**
 * Assert that the caller holds a permission. Throws `AuthorizationError`, which
 * `withPermission` converts into the right HTTP response.
 */
export async function requirePermission(permission: Permission): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) throw new AuthorizationError("Sign in to continue.", 401);
  if (!can(session.role, permission)) {
    throw new AuthorizationError("You do not have permission to perform this action.", 403);
  }
  return session;
}

/**
 * Wrap a route handler with a permission check and uniform error handling.
 *
 *   export const GET = withPermission("content.read", async (req, session) => …)
 */
export function withPermission<Args extends unknown[]>(
  permission: Permission,
  handler: (req: Request, session: SessionPayload, ...args: Args) => Promise<Response>
) {
  return async (req: Request, ...args: Args): Promise<Response> => {
    try {
      const session = await requirePermission(permission);
      return await handler(req, session, ...args);
    } catch (err) {
      if (err instanceof AuthorizationError) {
        return Response.json({ error: err.message }, { status: err.status });
      }
      console.error("[admin-api] unhandled error:", err);
      return Response.json(
        { error: "The request could not be completed. Please try again." },
        { status: 500 }
      );
    }
  };
}

/**
 * Record an administrative action. Failures are swallowed: an audit write must
 * never break the operation a member of staff just performed, but it is logged
 * to the server console so the gap is visible in operations monitoring.
 */
export async function audit(entry: {
  action: string;
  entity?: string;
  entityId?: string;
  metadata?: Record<string, unknown>;
  userId?: string;
}): Promise<void> {
  try {
    const h = await headers();
    const ipAddress =
      h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? h.get("x-real-ip") ?? undefined;

    await prisma.auditLog.create({
      data: {
        action: entry.action,
        entity: entry.entity,
        entityId: entry.entityId,
        metadata: (entry.metadata ?? undefined) as never,
        ipAddress,
        userId: entry.userId,
      },
    });
  } catch (e) {
    console.warn("[audit] write failed:", (e as Error)?.message ?? e);
  }
}
