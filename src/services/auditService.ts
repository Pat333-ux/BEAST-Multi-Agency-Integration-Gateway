
import {
  createHash,
  createHmac,
  randomUUID,
  timingSafeEqual
} from "node:crypto";

import { auditConfig } from "../config/index.js";

import type {
  AuditActor,
  AuditEvent,
  AuditEventCategory,
  AuditOutcome,
  AuditIntegrity,
  AuditVerificationResult
} from "../types/index.js";

interface CreateAuditEventInput {
  eventType: string;
  category: AuditEventCategory;
  outcome: AuditOutcome;
  actor: AuditActor;
  resourceType: string;
  resourceId?: string;
  purpose?: string;
  correlationId: string;
  metadata?: Record<string, unknown>;
}

interface StoredAuditRecord {
  event: AuditEvent;
  integrity: AuditIntegrity;
}

const records: StoredAuditRecord[] = [];

const KEY_VERSION = "v1";

function canonicalize(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value) ?? "null";
  }

  if (Array.isArray(value)) {
    return `[${value.map(canonicalize).join(",")}]`;
  }

  const object = value as Record<string, unknown>;

  const keys = Object.keys(object).sort();

  return `{${keys
    .map(
      (key) =>
        `${JSON.stringify(key)}:${canonicalize(object[key])}`
    )
    .join(",")}}`;
}

function calculateHash(
  event: AuditEvent,
  previousEventHash?: string
): string {
  const payload = canonicalize({
    event,
    previousEventHash: previousEventHash ?? null
  });

  return createHash("sha256")
    .update(payload)
    .digest("hex");
}

function signHash(hash: string): string {
  return createHmac("sha256", auditConfig.signingSecret)
    .update(hash)
    .digest("hex");
}

function secureCompare(
  first: string,
  second: string
): boolean {
  const firstBuffer = Buffer.from(first, "hex");
  const secondBuffer = Buffer.from(second, "hex");

  if (
    firstBuffer.length !== 32 ||
    secondBuffer.length !== 32
  ) {
    return false;
  }

  return timingSafeEqual(firstBuffer, secondBuffer);
}

export function createAuditEvent(
  input: CreateAuditEventInput
): StoredAuditRecord {
  if (!auditConfig.enabled) {
    throw new Error("Audit recording is disabled.");
  }

  if (!input.correlationId.trim()) {
    throw new Error("Audit correlation ID is required.");
  }

  const previousRecord = records.at(-1);

  const event: AuditEvent = {
    id: randomUUID(),
    eventType: input.eventType,
    category: input.category,
    outcome: input.outcome,
    actor: input.actor,
    resourceType: input.resourceType,
    resourceId: input.resourceId,
    purpose: input.purpose,
    correlationId: input.correlationId,
    occurredAt: new Date().toISOString(),
    recordedAt: new Date().toISOString(),
    metadata: input.metadata ?? {}
  };

  const previousEventHash =
    previousRecord?.integrity.eventHash;

  const eventHash = calculateHash(
    event,
    previousEventHash
  );

  const integrity: AuditIntegrity = {
    eventId: event.id,
    algorithm: "HMAC-SHA256",
    previousEventHash,
    eventHash,
    signature: signHash(eventHash),
    keyVersion: KEY_VERSION,
    signedAt: new Date().toISOString()
  };

  const record: StoredAuditRecord = {
    event,
    integrity
  };

  records.push(record);

  return record;
}

export function verifyAuditRecord(
  record: StoredAuditRecord,
  previousEventHash?: string
): AuditVerificationResult {
  const checkedAt = new Date().toISOString();

  const expectedHash = calculateHash(
    record.event,
    previousEventHash
  );

  const hashValid = secureCompare(
    expectedHash,
    record.integrity.eventHash
  );

  const signatureValid = secureCompare(
    signHash(record.integrity.eventHash),
    record.integrity.signature
  );

  return {
    eventId: record.event.id,
    valid: hashValid && signatureValid,
    checkedAt,
    failureReason:
      !hashValid
        ? "Event hash verification failed."
        : !signatureValid
          ? "Cryptographic signature verification failed."
          : undefined
  };
}

export function verifyAuditChain(): AuditVerificationResult[] {
  let previousEventHash: string | undefined;

  return records.map((record) => {
    const result = verifyAuditRecord(
      record,
      previousEventHash
    );

    if (result.valid) {
      previousEventHash = record.integrity.eventHash;
    }

    return result;
  });
}

export function getAuditRecords(): StoredAuditRecord[] {
  return records.map((record) => ({
    event: structuredClone(record.event),
    integrity: structuredClone(record.integrity)
  }));
}
