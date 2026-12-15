
export type AgencyType =
  | "government"
  | "healthcare"
  | "housing"
  | "workforce"
  | "nonprofit"
  | "community"
  | "educational"
  | "other";

export type AgencyStatus =
  | "pending"
  | "approved"
  | "suspended"
  | "revoked";

export type AgencyEnvironment =
  | "sandbox"
  | "production";

export type AgencyCapability =
  | "resident_referral"
  | "benefits_status"
  | "healthcare_referral"
  | "housing_referral"
  | "workforce_referral"
  | "document_exchange"
  | "case_status"
  | "service_directory";

export interface AgencyContact {
  name: string;
  email: string;
  phone?: string;
  role: string;
}

export interface AgencyAddress {
  street?: string;
  city: string;
  state: string;
  postalCode?: string;
  country: string;
}

export interface AgencyIntegration {
  enabled: boolean;
  environment: AgencyEnvironment;
  endpoint?: string;
  capabilities: AgencyCapability[];
  lastVerifiedAt?: string;
}

export interface Agency {
  id: string;
  legalName: string;
  displayName: string;
  type: AgencyType;
  status: AgencyStatus;

  registrationNumber?: string;

  contact: AgencyContact;
  address?: AgencyAddress;

  integration: AgencyIntegration;

  approvedAt?: string;
  approvedBy?: string;

  createdAt: string;
  updatedAt: string;
}

export interface AgencyRegistrationRequest {
  legalName: string;
  displayName: string;
  type: AgencyType;
  contact: AgencyContact;
  address?: AgencyAddress;
  requestedCapabilities: AgencyCapability[];
  requestedEnvironment: AgencyEnvironment;
}

export interface AgencyApprovalDecision {
  agencyId: string;
  decision: "approve" | "reject" | "suspend";
  authorizedBy: string;
  reason: string;
  decidedAt: string;
}
