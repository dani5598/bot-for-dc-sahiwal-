import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { rateLimit } from "@/lib/redis";
import { clientIp, parseBody } from "@/lib/http";
import { getSession } from "@/lib/rbac";
import { shortId } from "@/lib/utils";
import { ComplaintCategory } from "@prisma/client";

export const runtime = "nodejs";

const CATEGORIES = [
  "REVENUE",
  "LAND_DISPUTE",
  "NADRA",
  "BIRTH_DEATH",
  "MARRIAGE",
  "CORRUPTION",
  "PUBLIC_SERVICE",
  "ARMS_LICENSE",
  "CHARACTER_CERTIFICATE",
  "ENCROACHMENT",
  "STAFF_CONDUCT",
  "OTHER",
] as const;

const schema = z.object({
  category: z.enum(CATEGORIES),
  description: z.string().min(20).max(4000),
  location: z.string().max(200).optional(),
  department: z.string().max(120).optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
});

/**
 * Record a citizen complaint and return its tracking reference.
 *
 * This registers the complaint with the DC Office Complaint Cell for routing —
 * it does not adjudicate anything, and the citizen is told to keep the
 * reference for follow-up.
 */
export async function POST(req: NextRequest) {
  const ip = clientIp(req.headers);
  const { allowed } = await rateLimit(`complaint:${ip}`, 5, 3600);
  if (!allowed) {
    return Response.json(
      { error: "Too many complaints submitted from this connection. Please try again later." },
      { status: 429 }
    );
  }

  const { data, error } = await parseBody(req, schema);
  if (error) return error;

  const session = await getSession();
  const reference = `CMP-${shortId(8)}`;

  try {
    const complaint = await prisma.complaint.create({
      data: {
        reference,
        category: data.category as ComplaintCategory,
        description: data.description,
        location: data.location,
        department: data.department,
        latitude: data.latitude,
        longitude: data.longitude,
        userId: session?.sub,
      },
      select: { reference: true, status: true, createdAt: true },
    });

    return Response.json(
      {
        complaint,
        message:
          "Your complaint has been recorded. Keep this reference number for follow-up with the DC Office Complaint Cell.",
      },
      { status: 201 }
    );
  } catch (e) {
    console.error("[complaints] error:", e);
    return Response.json(
      { error: "Your complaint could not be recorded. Please try again or visit the Complaint Cell." },
      { status: 500 }
    );
  }
}

/** Look up a complaint by its reference for status tracking. */
export async function GET(req: NextRequest) {
  const reference = new URL(req.url).searchParams.get("reference");
  if (!reference) {
    return Response.json({ error: "Provide a complaint reference number." }, { status: 400 });
  }

  try {
    const complaint = await prisma.complaint.findUnique({
      where: { reference },
      select: {
        reference: true,
        category: true,
        status: true,
        department: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    if (!complaint) {
      return Response.json({ error: "No complaint found with that reference." }, { status: 404 });
    }
    return Response.json({ complaint });
  } catch (e) {
    console.error("[complaints] lookup error:", e);
    return Response.json({ error: "Complaint tracking is unavailable right now." }, { status: 500 });
  }
}
