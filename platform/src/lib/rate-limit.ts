import { query } from "@/lib/db";

type Bucket = { count: number; resetAt: number };

const localBuckets = new Map<string, Bucket>();
const MAX_LOCAL_BUCKETS = 10000;

function localLimit(key: string, limit: number, windowMs: number): { ok: boolean; retryAfter: number } {
  const now = Date.now();
  if (localBuckets.size >= MAX_LOCAL_BUCKETS) {
    for (const [bucketKey, bucket] of localBuckets) {
      if (bucket.resetAt <= now) localBuckets.delete(bucketKey);
    }
  }
  const current = localBuckets.get(key);
  if (!current || current.resetAt <= now) {
    localBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfter: 0 };
  }
  if (current.count >= limit) {
    return { ok: false, retryAfter: Math.ceil((current.resetAt - now) / 1000) };
  }
  current.count += 1;
  return { ok: true, retryAfter: 0 };
}

/** Общий ограничитель частоты. При недоступной БД используется локальный fallback. */
export async function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
): Promise<{ ok: boolean; retryAfter: number }> {
  try {
    const rows = await query<{ count: number; reset_at: string }>(
      `insert into rate_limits (key, count, reset_at)
       values ($1, 1, now() + make_interval(secs => ($2::bigint) / 1000.0))
       on conflict (key) do update
       set count = case when rate_limits.reset_at <= now() then 1 else rate_limits.count + 1 end,
           reset_at = case when rate_limits.reset_at <= now()
             then now() + make_interval(secs => ($2::bigint) / 1000.0)
             else rate_limits.reset_at end
       returning count, reset_at`,
      [key, windowMs],
    );
    const count = Number(rows[0]?.count ?? limit + 1);
    const resetAt = new Date(rows[0]?.reset_at ?? Date.now() + windowMs).getTime();
    if (count <= limit) return { ok: true, retryAfter: 0 };
    return { ok: false, retryAfter: Math.max(1, Math.ceil((resetAt - Date.now()) / 1000)) };
  } catch {
    return localLimit(key, limit, windowMs);
  }
}

export function requestKey(request: Request, scope: string): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || request.headers.get("x-real-ip")?.trim();
  if (!ip) return `${scope}:unknown:${Math.random().toString(36).slice(2)}`;
  return `${scope}:${ip}`;
}
