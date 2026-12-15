
export type AuditEventCategory =
  | "authentication"
  | "agency_registration"
  | "agency_approval"
  | "resident_access"
  | "consent"
  | "data_exchange"
  | "referral"
  | "configuration"
  | "security"
  | "lucr_integration";

export type AuditOutcome =
  | "success"
  | "denied"
  | "failure"
  | "pending";

export interface AuditActor {
  id: string;
  type:
    | "resident"
    | "agency"
    | "administrator"
    | "system";
  agencyId?: string;
}

export interface AuditEvent {
  id: string;
  eventType: string;
  category: AuditEventCategory;
  outcome: AuditOutcome;

  actor: AuditActor;

  resourceType: string;
  resourceId?: string;

  purpose?: string;
  correlationId: string;

  occurredAt: string;
  recordedAt: string;

  metadata: Record<string, unknown>;
}

export interface AuditIntegrity {
  eventId: string;
  algorithm: "HMAC-SHA256";
  previousEventHash?: string;
  eventHash: string;
  signature: string;
  keyVersion: string;
  signedAt: string;
}

export interface AuditQuery {
  actorId?: string;
  agencyId?: string;
  category?: AuditEventCategory;
  outcome?: AuditOutcome;
  resourceId?: string;
  from?: string;
  to?: string;
  limit?: number;
}

export interface AuditVerificationResult {
  eventId: string;
  valid: boolean;
  checkedAt: string;
  failureReason?: string;
}
