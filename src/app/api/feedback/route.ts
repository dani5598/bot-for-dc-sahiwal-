import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { rateLimit } from "@/lib/redis";
import { clientIp, parseBody } from "@/lib/http";
import { getSession } from "@/lib/rbac";
import { Language as PrismaLanguage } from "@prisma/client";

export const runtime = "nodejs";

const schema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(1000).optional(),
  language: z.enum(["en", "ur", "pa"]).default("en"),
  channel: z.enum(["web", "whatsapp"]).default("web"),
  conversationRef: z.string().max(64).optional(),
});

/** Citizen satisfaction rating, feeding the analytics dashboard. */
export async function POST(req: NextRequest) {
  const ip = clientIp(req.headers);
  const { allowed } = await rateLimit(`feedback:${ip}`, 10, 3600);
  if (!allowed) {
    return Response.json({ error: "Too many submissions. Please try again later." }, { status: 429 });
  }

  const { data, error } = await parseBody(req, schema);
  if (error) return error;

  const session = await getSession();

  try {
    await prisma.feedback.create({
      data: {
        rating: data.rating,
        comment: data.comment,
        language: data.language.toUpperCase() as PrismaLanguage,
        channel: data.channel,
        conversationRef: data.conversationRef,
        userId: session?.sub,
      },
    });
    return Response.json({ ok: true }, { status: 201 });
  } catch (e) {
    console.error("[feedback] error:", e);
    return Response.json({ error: "Your feedback could not be recorded." }, { status: 500 });
  }
}
