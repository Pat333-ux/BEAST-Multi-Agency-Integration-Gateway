
export type ReferralCategory =
  | "public_benefits"
  | "healthcare"
  | "housing"
  | "homelessness_prevention"
  | "workforce"
  | "education"
  | "food_assistance"
  | "transportation"
  | "family_support"
  | "other";

export type ReferralStatus =
  | "draft"
  | "submitted"
  | "accepted"
  | "declined"
  | "in_progress"
  | "completed"
  | "cancelled"
  | "expired";

export type ReferralPriority =
  | "routine"
  | "elevated"
  | "urgent";

export interface ReferralServiceRequest {
  category: ReferralCategory;
  serviceName: string;
  description: string;
  requestedOutcome?: string;
}

export interface ReferralOrganization {
  agencyId: string;
  agencyName: string;
}

export interface Referral {
  id: string;

  residentId: string;

  originatingAgency: ReferralOrganization;
  receivingAgency: ReferralOrganization;

  service: ReferralServiceRequest;

  status: ReferralStatus;
  priority: ReferralPriority;

  consentId: string;

  submittedAt?: string;
  acceptedAt?: string;
  completedAt?: string;
  expiresAt?: string;

  assignedWorkerId?: string;

  outcome?: string;
  declineReason?: string;

  createdAt: string;
  updatedAt: string;
}

export interface ReferralCreateRequest {
  residentId: string;
  receivingAgencyId: string;
  service: ReferralServiceRequest;
  priority: ReferralPriority;
  consentId: string;
}

export interface ReferralStatusUpdate {
  referralId: string;
  status: ReferralStatus;
  updatedBy: string;
  reason?: string;
  updatedAt: string;
}

export interface ReferralSearchQuery {
  residentId?: string;
  agencyId?: string;
  category?: ReferralCategory;
  status?: ReferralStatus;
  priority?: ReferralPriority;
  from?: string;
  to?: string;
}
