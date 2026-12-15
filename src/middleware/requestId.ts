
import { randomUUID } from "node:crypto";
import type {
  Request,
  Response,
  NextFunction
} from "express";

const REQUEST_ID_HEADER = "x-request-id";

const REQUEST_ID_PATTERN =
  /^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,127}$/;

export function requestIdMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const incomingId = req.headers[REQUEST_ID_HEADER];

  const suppliedId =
    typeof incomingId === "string" &&
    REQUEST_ID_PATTERN.test(incomingId)
      ? incomingId
      : undefined;

  const requestId = suppliedId ?? randomUUID();

  res.locals.requestId = requestId;

  res.setHeader(REQUEST_ID_HEADER, requestId);

  next();
}
