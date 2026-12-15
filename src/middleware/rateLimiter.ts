
import type {
  Request,
  Response,
  NextFunction
} from "express";

import { apiConfig } from "../config/index.js";

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const requestStore = new Map<string, RateLimitEntry>();

const WINDOW_MS = apiConfig.rateLimit.windowMs;
const MAX_REQUESTS = apiConfig.rateLimit.maxRequests;

export function rateLimiter(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const identity = req.ip ?? "unknown";

  const now = Date.now();

  let entry = requestStore.get(identity);

  if (!entry || now >= entry.resetAt) {
    entry = {
      count: 0,
      resetAt: now + WINDOW_MS
    };

    requestStore.set(identity, entry);
  }

  entry.count += 1;

  const remaining = Math.max(
    0,
    MAX_REQUESTS - entry.count
  );

  const resetSeconds = Math.ceil(
    Math.max(0, entry.resetAt - now) / 1000
  );

  res.setHeader("RateLimit-Limit", MAX_REQUESTS);
  res.setHeader("RateLimit-Remaining", remaining);
  res.setHeader("RateLimit-Reset", resetSeconds);

  if (entry.count > MAX_REQUESTS) {
    res.setHeader("Retry-After", resetSeconds);

    res.status(429).json({
      success: false,
      error: {
        code: "RATE_LIMIT_EXCEEDED",
        message: "Too many requests. Please try again later.",
        requestId: res.locals.requestId
      }
    });

    return;
  }

  next();
}
