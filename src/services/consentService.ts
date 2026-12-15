
import type {
  ResidentConsent,
  ConsentPurpose,
  ConsentDataCategory,
  ConsentAuthorizationRequest
} from "../types/index.js";

import { createAuditEvent } from "./auditService.js";

const consentRecords = new Map<string, ResidentConsent>();

export interface ConsentValidationResult {
  authorized: boolean;
  consentId?: string;
  reason: string;
}

export function registerConsent(
  consent: ResidentConsent
): void {
  if (!consent.id || !consent.residentId) {
    throw new Error("Consent identifiers are required.");
  }

  if (consentRecords.has(consent.id)) {
    throw new Error("Consent record already exists.");
  }

  consentRecords.set(
    consent.id,
    structuredClone(consent)
  );
}

export function validateConsent(
  request: ConsentAuthorizationRequest
): ConsentValidationResult {
  const now = Date.now();

  const consent = [...consentRecords.values()].find(
    (record) =>
      record.residentId === request.residentId &&
      record.status === "active" &&
      Date.parse(record.effectiveAt ?? record.grantedAt ?? "") <= now &&
      Date.parse(record.expiresAt) > now &&
      record.scope.permittedAgencyIds.includes(request.agencyId) &&
      record.scope.purposes.includes(request.purpose) &&
      request.requestedDataCategories.every(
        (category) =>
          record.scope.dataCategories.includes(category)
      )
  );

  if (!consent) {
    return {
      authorized: false,
      reason: "No active consent covers this request."
    };
  }

  return {
    authorized: true,
    consentId: consent.id,
    reason: "Request is covered by active consent."
  };
}

export function revokeConsent(
  consentId: string,
  residentId: string,
  revokedBy: string,
  reason?: string
): ResidentConsent {
  const consent = consentRecords.get(consentId);

  if (!consent || consent.residentId !== residentId) {
    throw new Error("Consent record not found.");
  }

  if (consent.status !== "active") {
    throw new Error("Only active consent can be revoked.");
  }

  const revokedAt = new Date().toISOString();

  const updated: ResidentConsent = {
    ...consent,
    status: "revoked",
    revokedAt,
    updatedAt: revokedAt
  };

  consentRecords.set(consentId, updated);

  createAuditEvent({
    eventType: "RESIDENT_CONSENT_REVOKED",
    category: "consent",
    outcome: "success",
    actor: {
      id: revokedBy,
      type: "resident"
    },
    resourceType: "resident_consent",
    resourceId: consentId,
    purpose: "Consent revocation",
    correlationId: `consent-${consentId}`,
    metadata: {
      residentId,
      reason: reason ?? "Resident authorization withdrawn"
    }
  });

  return structuredClone(updated);
}

export function expireConsentRecords(): number {
  const now = Date.now();
  let expiredCount = 0;

  for (const [id, consent] of consentRecords.entries()) {
    if (
      consent.status === "active" &&
      Date.parse(consent.expiresAt) <= now
    ) {
      const updated: ResidentConsent = {
        ...consent,
        status: "expired",
        updatedAt: new Date().toISOString()
      };

      consentRecords.set(id, updated);
      expiredCount += 1;
    }
  }

  return expiredCount;
}

export function getConsent(
  consentId: string
): ResidentConsent | undefined {
  const consent = consentRecords.get(consentId);

  return consent
    ? structuredClone(consent)
    : undefined;
}

export function getResidentConsents(
  residentId: string
): ResidentConsent[] {
  return [...consentRecords.values()]
    .filter((consent) => consent.residentId === residentId)
    .map((consent) => structuredClone(consent));
}
