import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { signSession, sessionCookie } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";
import { rateLimit } from "@/lib/redis";
import { audit } from "@/lib/rbac";
import { clientIp } from "@/lib/http";

export const runtime = "nodejs";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1).max(128),
});

export async function POST(req: NextRequest) {
  // Throttle credential stuffing: 10 attempts per IP per 5 minutes.
  const ip = clientIp(req.headers);
  const { allowed } = await rateLimit(`login:${ip}`, 10, 300);
  if (!allowed) {
    return Response.json(
      { error: "Too many sign-in attempts. Please wait a few minutes and try again." },
      { status: 429 }
    );
  }

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Enter a valid email and password." }, { status: 400 });
  }
  const { email, password } = parsed.data;

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    // Generic message avoids leaking which accounts exist.
    const invalid = () =>
      Response.json({ error: "Invalid email or password." }, { status: 401 });

    if (!user || !user.passwordHash || !user.isActive) return invalid();
    if (!(await verifyPassword(password, user.passwordHash))) {
      await audit({ action: "auth.login.failed", entity: "User", entityId: user.id });
      return invalid();
    }

    await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    await audit({ action: "auth.login", entity: "User", entityId: user.id, userId: user.id });

    const token = await signSession({ sub: user.id, role: user.role, name: user.name });
    const res = Response.json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
    res.headers.append("Set-Cookie", sessionCookie(token));
    return res;
  } catch (e) {
    console.error("[login] error:", e);
    return Response.json(
      { error: "Sign-in is unavailable right now. Please try again later." },
      { status: 500 }
    );
  }
}
