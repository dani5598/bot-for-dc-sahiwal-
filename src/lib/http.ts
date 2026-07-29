/**
 * Small helpers shared by the route handlers.
 */
import { z } from "zod";

/** Best-effort client IP for rate limiting and audit logs. */
export function clientIp(headers: Headers): string {
  return (
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    headers.get("x-real-ip") ??
    "anonymous"
  );
}

export function ok<T>(data: T, init?: ResponseInit): Response {
  return Response.json(data, init);
}

export function created<T>(data: T): Response {
  return Response.json(data, { status: 201 });
}

export function badRequest(error: string, details?: unknown): Response {
  return Response.json({ error, details }, { status: 400 });
}

export function notFound(error = "Not found."): Response {
  return Response.json({ error }, { status: 404 });
}

/**
 * Parse a JSON body against a Zod schema, returning either the data or a ready
 * 400 response describing which fields failed.
 */
export async function parseBody<S extends z.ZodTypeAny>(
  req: Request,
  schema: S
): Promise<{ data: z.infer<S>; error: null } | { data: null; error: Response }> {
  const json = await req.json().catch(() => null);
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return {
      data: null,
      error: badRequest(
        "Some fields are invalid.",
        parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message }))
      ),
    };
  }
  return { data: parsed.data, error: null };
}

/** Standard list pagination pulled from the query string. */
export function pagination(url: URL, defaultTake = 25, maxTake = 100) {
  const take = Math.min(Number(url.searchParams.get("take") ?? defaultTake) || defaultTake, maxTake);
  const skip = Math.max(Number(url.searchParams.get("skip") ?? 0) || 0, 0);
  return { take, skip };
}
