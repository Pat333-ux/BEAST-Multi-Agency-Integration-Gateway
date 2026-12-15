
import type {
  ErrorRequestHandler,
  Request,
  Response,
  NextFunction
} from "express";

import pino from "pino";

const logger = pino({
  level: process.env.LOG_LEVEL ?? "info",
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "password",
      "token",
      "secret",
      "resident.ssn",
      "resident.medicalRecord"
    ],
    censor: "[REDACTED]"
  }
});

export class AppError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly code: string
  ) {
    super(message);
    this.name = "AppError";
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    requestId?: string;
  };
}

function getRequestId(req: Request): string | undefined {
  const value = req.headers["x-request-id"];

  return typeof value === "string" ? value : undefined;
}

export const notFoundHandler = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  next(
    new AppError(
      `Route ${req.method} ${req.path} not found`,
      404,
      "ROUTE_NOT_FOUND"
    )
  );
};

export const errorHandler: ErrorRequestHandler = (
  error: unknown,
  req,
  res,
  _next
): void => {
  const requestId = getRequestId(req);

  const appError =
    error instanceof AppError
      ? error
      : new AppError(
          "An unexpected system error occurred.",
          500,
          "INTERNAL_SERVER_ERROR"
        );

  logger.error(
    {
      requestId,
      method: req.method,
      path: req.path,
      statusCode: appError.statusCode,
      errorCode: appError.code,
      error:
        error instanceof Error
          ? error.message
          : "Unknown error"
    },
    "Gateway request failed"
  );

  const response: ErrorResponse = {
    success: false,
    error: {
      code: appError.code,
      message:
        appError.statusCode >= 500
          ? "The gateway could not complete the request."
          : appError.message,
      requestId
    }
  };

  res.status(appError.statusCode).json(response);
};
