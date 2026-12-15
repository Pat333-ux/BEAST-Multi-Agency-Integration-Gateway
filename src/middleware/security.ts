
import helmet from "helmet";
import cors from "cors";
import type { RequestHandler } from "express";

import { apiConfig } from "../config/index.js";

const allowedOrigins = apiConfig.corsOrigin
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

export const securityHeaders: RequestHandler = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      baseUri: ["'self'"],
      frameAncestors: ["'none'"],
      objectSrc: ["'none'"],
      formAction: ["'self'"]
    }
  },
  crossOriginResourcePolicy: {
    policy: "same-origin"
  },
  referrerPolicy: {
    policy: "no-referrer"
  }
});

export const corsProtection = cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }

    callback(new Error("Origin is not authorized."));
  },
  methods: [
    "GET",
    "POST",
    "PUT",
    "PATCH",
    "DELETE",
    "OPTIONS"
  ],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "X-Request-ID"
  ],
  exposedHeaders: [
    "X-Request-ID"
  ],
  credentials: false,
  maxAge: 600
});
