/**
 * A small CRUD factory for the administration console.
 *
 * Every content module (knowledge base, departments, services, announcements,
 * forms, emergency contacts) has the same shape: list with search and paging,
 * create, update, delete — each gated by a permission and written to the audit
 * log. Rather than repeating that in a dozen route files, they are generated
 * from a resource descriptor.
 */
import { z } from "zod";
import { prisma } from "@/lib/db";
import { audit, withPermission, type Permission } from "@/lib/rbac";
import { badRequest, notFound, pagination, parseBody } from "@/lib/http";

type Delegate = {
  findMany: (args: unknown) => Promise<unknown[]>;
  count: (args: unknown) => Promise<number>;
  create: (args: unknown) => Promise<{ id?: string } & Record<string, unknown>>;
  update: (args: unknown) => Promise<{ id?: string } & Record<string, unknown>>;
  delete: (args: unknown) => Promise<unknown>;
  findUnique: (args: unknown) => Promise<unknown>;
};

export interface ResourceConfig<C extends z.ZodTypeAny, U extends z.ZodTypeAny> {
  /** Prisma model key, e.g. "knowledgeEntry". */
  model: keyof typeof prisma;
  /** Human-readable entity name used in audit entries. */
  entity: string;
  createSchema: C;
  updateSchema: U;
  /** Fields matched by the `?q=` search parameter. */
  searchFields?: string[];
  defaultOrderBy?: Record<string, "asc" | "desc"> | Record<string, "asc" | "desc">[];
  /** Extra Prisma `include` / `select` applied to list queries. */
  listArgs?: Record<string, unknown>;
  readPermission?: Permission;
  writePermission?: Permission;
  /** Runs after a successful create/update/delete — e.g. cache invalidation. */
  onChange?: () => void | Promise<void>;
}

function delegateFor(model: keyof typeof prisma): Delegate {
  const delegate = (prisma as unknown as Record<string, Delegate>)[model as string];
  if (!delegate) throw new Error(`Unknown Prisma model: ${String(model)}`);
  return delegate;
}

function buildSearch(fields: string[] | undefined, q: string | null) {
  if (!q || !fields?.length) return {};
  return {
    OR: fields.map((field) => ({
      [field]: { contains: q, mode: "insensitive" as const },
    })),
  };
}

/** Generate GET (list) and POST (create) handlers for a collection route. */
export function collectionHandlers<C extends z.ZodTypeAny, U extends z.ZodTypeAny>(
  cfg: ResourceConfig<C, U>
) {
  const read = cfg.readPermission ?? "content.read";
  const write = cfg.writePermission ?? "content.write";

  const GET = withPermission(read, async (req) => {
    const url = new URL(req.url);
    const { take, skip } = pagination(url);
    const where = buildSearch(cfg.searchFields, url.searchParams.get("q"));
    const delegate = delegateFor(cfg.model);

    const [items, total] = await Promise.all([
      delegate.findMany({
        where,
        take,
        skip,
        orderBy: cfg.defaultOrderBy ?? { createdAt: "desc" },
        ...(cfg.listArgs ?? {}),
      }),
      delegate.count({ where }),
    ]);

    return Response.json({ items, total, take, skip });
  });

  const POST = withPermission(write, async (req, session) => {
    const { data, error } = await parseBody(req, cfg.createSchema);
    if (error) return error;

    const delegate = delegateFor(cfg.model);
    const record = await delegate.create({ data });

    await audit({
      action: `${cfg.entity.toLowerCase()}.create`,
      entity: cfg.entity,
      entityId: record.id,
      metadata: { by: session.name },
      userId: session.sub,
    });
    await cfg.onChange?.();

    return Response.json(record, { status: 201 });
  });

  return { GET, POST };
}

/** Generate GET/PATCH/DELETE handlers for an item route (`[id]`). */
export function itemHandlers<C extends z.ZodTypeAny, U extends z.ZodTypeAny>(
  cfg: ResourceConfig<C, U>
) {
  const read = cfg.readPermission ?? "content.read";
  const write = cfg.writePermission ?? "content.write";
  type Ctx = { params: Promise<{ id: string }> };

  const GET = withPermission<[Ctx]>(read, async (_req, _session, ctx) => {
    const { id } = await ctx.params;
    const record = await delegateFor(cfg.model).findUnique({ where: { id } });
    if (!record) return notFound(`${cfg.entity} not found.`);
    return Response.json(record);
  });

  const PATCH = withPermission<[Ctx]>(write, async (req, session, ctx) => {
    const { id } = await ctx.params;
    const { data, error } = await parseBody(req, cfg.updateSchema);
    if (error) return error;
    if (!data || Object.keys(data as object).length === 0) {
      return badRequest("Provide at least one field to update.");
    }

    const delegate = delegateFor(cfg.model);
    const existing = await delegate.findUnique({ where: { id } });
    if (!existing) return notFound(`${cfg.entity} not found.`);

    const record = await delegate.update({ where: { id }, data });

    await audit({
      action: `${cfg.entity.toLowerCase()}.update`,
      entity: cfg.entity,
      entityId: id,
      metadata: { fields: Object.keys(data as object), by: session.name },
      userId: session.sub,
    });
    await cfg.onChange?.();

    return Response.json(record);
  });

  const DELETE = withPermission<[Ctx]>(write, async (_req, session, ctx) => {
    const { id } = await ctx.params;
    const delegate = delegateFor(cfg.model);
    const existing = await delegate.findUnique({ where: { id } });
    if (!existing) return notFound(`${cfg.entity} not found.`);

    await delegate.delete({ where: { id } });

    await audit({
      action: `${cfg.entity.toLowerCase()}.delete`,
      entity: cfg.entity,
      entityId: id,
      metadata: { by: session.name },
      userId: session.sub,
    });
    await cfg.onChange?.();

    return Response.json({ ok: true });
  });

  return { GET, PATCH, DELETE };
}
