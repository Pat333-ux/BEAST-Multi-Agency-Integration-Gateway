
import express from "express";
import pinoHttp from "pino-http";
import pino from "pino";
import { pathToFileURL } from "node:url";

import {
  applicationConfig,
  apiConfig,
  loggingConfig
} from "./config/index.js";

import {
  securityHeaders,
  corsProtection
} from "./middleware/security.js";

import { requestIdMiddleware } from "./middleware/requestId.js";
import { rateLimiter } from "./middleware/rateLimiter.js";

import {
  errorHandler,
  notFoundHandler
} from "./middleware/errorHandler.js";

const logger = pino({
  level: loggingConfig.level,
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "req.body.password",
      "req.body.token",
      "req.body.secret"
    ],
    censor: "[REDACTED]"
  }
});

export const app = express();

// Request tracking
app.use(requestIdMiddleware);

// Security headers and cross-origin controls
app.use(securityHeaders);
app.use(corsProtection);

// Request logging
app.use(
  pinoHttp({
    logger,
    customProps: (_req, res) => ({
      requestId: res.locals.requestId
    })
  })
);

// Request parsing
app.use(express.json({
  limit: "1mb",
  strict: true
}));

app.use(express.urlencoded({
  extended: false,
  limit: "100kb"
}));

// Traffic protection
app.use(rateLimiter);

// Application information
app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    service: applicationConfig.name,
    version: applicationConfig.version,
    status: "operational",
    timestamp: new Date().toISOString()
  });
});

// API availability
app.get(`${apiConfig.prefix}/health`, (_req, res) => {
  res.status(200).json({
    success: true,
    service: applicationConfig.name,
    apiVersion: "v1",
    status: "operational",
    timestamp: new Date().toISOString()
  });
});

// Unknown routes
app.use(notFoundHandler);

// Centralized error management
app.use(errorHandler);

export function startServer(): void {
  const server = app.listen(
    applicationConfig.port,
    applicationConfig.host,
    () => {
      logger.info({
        service: applicationConfig.name,
        version: applicationConfig.version,
        environment: applicationConfig.environment,
        host: applicationConfig.host,
        port: applicationConfig.port
      }, "BEAST Multi-Agency Integration Gateway started");
    }
  );

  server.on("error", (error) => {
    logger.fatal({ error }, "Gateway server failed to start");
    process.exitCode = 1;
  });

  const shutdown = (signal: string): void => {
    logger.info({ signal }, "Gateway shutdown initiated");

    server.close((error) => {
      if (error) {
        logger.error({ error }, "Gateway shutdown encountered an error");
        process.exitCode = 1;
        return;
      }

      logger.info("Gateway shutdown completed");
    });
  };

  process.once("SIGTERM", () => shutdown("SIGTERM"));
  process.once("SIGINT", () => shutdown("SIGINT"));
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  startServer();
}
