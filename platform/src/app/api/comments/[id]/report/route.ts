import { z } from "zod";
import { NextResponse } from "next/server";
import { parseJson, requireAuth } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth/session";
import { reportContent } from "@/lib/data/comments";
import { jsonError } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  reason: z.enum(["spam", "abuse", "offtopic", "other"]),
  details: z.string().trim().max(2000).default(""),
});

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const check = requireAuth(await getCurrentUser());
  if (!check.ok) return check.response;
  const limited = await rateLimit(`reports:${check.user.id}`, 5, 10 * 60 * 1000);
  if (!limited.ok) return jsonError(`Слишком много жалоб. Повторите через ${limited.retryAfter} с.`, 429);
  const parsed = await parseJson(request, schema);
  if (!parsed.ok) return parsed.response;
  await reportContent({
    reporterId: check.user.id,
    profileId: null,
    commentId: id,
    reason: parsed.data.reason,
    details: parsed.data.details,
  });
  return NextResponse.json({ ok: true });
}
