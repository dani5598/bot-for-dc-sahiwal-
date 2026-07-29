import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { signSession, sessionCookie } from "@/lib/auth";
import { hashPassword } from "@/lib/password";
import { rateLimit } from "@/lib/redis";
import { clientIp } from "@/lib/http";

export const runtime = "nodejs";

const schema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  phone: z.string().max(20).optional(),
});

export async function POST(req: NextRequest) {
  const ip = clientIp(req.headers);
  const { allowed } = await rateLimit(`register:${ip}`, 5, 3600);
  if (!allowed) {
    return Response.json(
      { error: "Too many registration attempts. Please try again later." },
      { status: 429 }
    );
  }

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json(
      { error: "Please provide a valid name, email and an 8+ character password." },
      { status: 400 }
    );
  }
  const { name, email, password, phone } = parsed.data;

  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return Response.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    // Self-registration always creates a CITIZEN. Staff roles are assigned by
    // an administrator through Admin → Users.
    const user = await prisma.user.create({
      data: { name, email, phone, passwordHash: await hashPassword(password) },
    });

    const token = await signSession({ sub: user.id, role: user.role, name: user.name });
    const res = Response.json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
    res.headers.append("Set-Cookie", sessionCookie(token));
    return res;
  } catch (e) {
    console.error("[register] error:", e);
    return Response.json(
      { error: "Registration is unavailable right now. Please try again later." },
      { status: 500 }
    );
  }
}
