import { Context, Next } from "hono";

// IPごとのリクエスト記録
interface RateLimitRecord {
  count: number;
  resetAt: number; // Unix timestamp (ms)
}

const rateLimitStore = new Map<string, RateLimitRecord>();

// 設定
const RATE_LIMIT = {
  maxRequests: 10, // 1日あたりの最大リクエスト数
  windowMs: 24 * 60 * 60 * 1000, // 24時間
};

// 古いレコードを定期的にクリーンアップ
setInterval(() => {
  const now = Date.now();
  for (const [ip, record] of rateLimitStore.entries()) {
    if (record.resetAt <= now) {
      rateLimitStore.delete(ip);
    }
  }
}, 60 * 60 * 1000); // 1時間ごと

// クライアントIPを取得
function getClientIP(c: Context): string {
  // Cloud Run / プロキシ経由の場合
  const forwarded = c.req.header("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  // 直接接続の場合
  return c.req.header("x-real-ip") || "unknown";
}

// レート制限ミドルウェア
export async function rateLimitMiddleware(c: Context, next: Next) {
  const ip = getClientIP(c);
  const now = Date.now();

  let record = rateLimitStore.get(ip);

  // レコードがない or リセット時間を過ぎた場合は新規作成
  if (!record || record.resetAt <= now) {
    record = {
      count: 0,
      resetAt: now + RATE_LIMIT.windowMs,
    };
  }

  // リクエスト数をインクリメント
  record.count++;
  rateLimitStore.set(ip, record);

  // レスポンスヘッダーに残り回数を追加
  const remaining = Math.max(0, RATE_LIMIT.maxRequests - record.count);
  const resetDate = new Date(record.resetAt);

  c.header("X-RateLimit-Limit", RATE_LIMIT.maxRequests.toString());
  c.header("X-RateLimit-Remaining", remaining.toString());
  c.header("X-RateLimit-Reset", resetDate.toISOString());

  // 制限を超えた場合
  if (record.count > RATE_LIMIT.maxRequests) {
    const retryAfter = Math.ceil((record.resetAt - now) / 1000);
    c.header("Retry-After", retryAfter.toString());

    return c.json(
      {
        error: "レート制限に達しました",
        message: `1日あたり${RATE_LIMIT.maxRequests}回までリクエストできます`,
        resetAt: resetDate.toISOString(),
        retryAfterSeconds: retryAfter,
      },
      429
    );
  }

  await next();
}
