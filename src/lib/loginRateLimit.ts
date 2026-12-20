
import { createHash } from "node:crypto";
import { NextRequest } from "next/server";
import LoginRateLimit from "@/models/LoginRateLimit";

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

function getRateLimitKey(request: NextRequest) {
  const ip =
    request.headers.get("x-real-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";

  return createHash("sha256")
    .update(ip)
    .digest("hex");
}

export async function checkLoginRateLimit(request: NextRequest) {
  const key = getRateLimitKey(request);
  const now = new Date();

  const record = await LoginRateLimit.findOne({ key }).lean();

  if (!record) {
    return { allowed: true, retryAfterSeconds: 0, key };
  }

  const windowExpired =
    now.getTime() - new Date(record.windowStartedAt).getTime() >=
    WINDOW_MS;

  if (windowExpired) {
    return { allowed: true, retryAfterSeconds: 0, key };
  }

  const blockedUntil = record.blockedUntil
    ? new Date(record.blockedUntil).getTime()
    : 0;

  if (blockedUntil > now.getTime()) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil(
        (blockedUntil - now.getTime()) / 1000
      ),
      key,
    };
  }

  return { allowed: true, retryAfterSeconds: 0, key };
}

export async function recordFailedLoginAttempt(
  request: NextRequest
) {
  const key = getRateLimitKey(request);
  const now = new Date();
  const windowStart = new Date(now.getTime() - WINDOW_MS);

  const record = await LoginRateLimit.findOneAndUpdate(
    { key },
    [
      {
        $set: {
          windowExpired: {
            $or: [
              { $eq: [{ $ifNull: ["$windowStartedAt", null] }, null] },
              { $lte: ["$windowStartedAt", windowStart] },
            ],
          },
        },
      },
      {
        $set: {
          windowStartedAt: {
            $cond: ["$windowExpired", now, "$windowStartedAt"],
          },
          attempts: {
            $cond: [
              "$windowExpired",
              1,
              { $add: [{ $ifNull: ["$attempts", 0] }, 1] },
            ],
          },
          blockedUntil: {
            $cond: [
              "$windowExpired",
              null,
              {
                $cond: [
                  {
                    $gte: [
                      { $add: [{ $ifNull: ["$attempts", 0] }, 1] },
                      MAX_ATTEMPTS,
                    ],
                  },
                  { $add: ["$windowStartedAt", WINDOW_MS] },
                  "$blockedUntil",
                ],
              },
            ],
          },
        },
      },
      {
        $unset: "windowExpired",
      },
    ],
    {
      upsert: true,
      new: true,
      updatePipeline: true,
    }
  );

  return {
    attempts: record?.attempts ?? 0,
    blocked: Boolean(
      record?.blockedUntil &&
      new Date(record.blockedUntil).getTime() > now.getTime()
    ),
  };
}

export async function clearLoginRateLimit(request: NextRequest) {
  const key = getRateLimitKey(request);
  await LoginRateLimit.deleteOne({ key });
}
