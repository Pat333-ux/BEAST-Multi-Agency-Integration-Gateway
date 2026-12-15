
export type ConsentStatus =
  | "pending"
  | "active"
  | "expired"
  | "revoked"
  | "rejected";

export type ConsentPurpose =
  | "benefits_coordination"
  | "healthcare_referral"
  | "housing_assistance"
  | "workforce_services"
  | "resident_support"
  | "case_coordination";

export type ConsentDataCategory =
  | "basic_identity"
  | "contact_information"
  | "benefits_status"
  | "housing_needs"
  | "healthcare_referral"
  | "workforce_information"
  | "service_history";

export interface ConsentScope {
  purposes: ConsentPurpose[];
  dataCategories: ConsentDataCategory[];
  permittedAgencyIds: string[];
}

export interface ConsentEvidence {
  method:
    | "electronic_signature"
    | "written_signature"
    | "verified_portal"
    | "documented_authorization";

  evidenceReference: string;
  capturedAt: string;
  capturedBy: string;
}

export interface ResidentConsent {
  id: string;
  residentId: string;
  scope: ConsentScope;
  status: ConsentStatus;

  grantedAt?: string;
  effectiveAt?: string;
  expiresAt: string;
  revokedAt?: string;

  evidence?: ConsentEvidence;

  createdAt: string;
  updatedAt: string;
}

export interface ConsentAuthorizationRequest {
  residentId: string;
  agencyId: string;
  purpose: ConsentPurpose;
  requestedDataCategories: ConsentDataCategory[];
  requestedAt: string;
}

export interface ConsentDecision {
  consentId: string;
  decision: "approved" | "denied";
  decidedAt: string;
  reason?: string;
}

export interface ConsentRevocation {
  consentId: string;
  residentId: string;
  revokedAt: string;
  revokedBy: string;
  reason?: string;
}
