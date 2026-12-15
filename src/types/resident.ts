
export type ResidentRecordStatus =
  | "active"
  | "inactive"
  | "restricted"
  | "archived";

export type ResidentReferenceType =
  | "internal"
  | "agency"
  | "external";

export interface ResidentReference {
  id: string;
  residentId: string;
  agencyId: string;
  referenceType: ResidentReferenceType;
  externalReference?: string;
  createdAt: string;
}

export interface ResidentPreferences {
  preferredLanguage?: string;
  preferredContactMethod?:
    | "email"
    | "phone"
    | "mail"
    | "portal";
  accessibilityNeeds?: string[];
  communicationOptIn: boolean;
}

export interface ResidentServiceProfile {
  residentId: string;
  status: ResidentRecordStatus;
  preferredServiceRegion?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Resident {
  id: string;
  status: ResidentRecordStatus;
  preferences: ResidentPreferences;
  createdAt: string;
  updatedAt: string;
}

export interface ResidentAgencyLink {
  id: string;
  residentId: string;
  agencyId: string;
  linkedAt: string;
  linkedBy: string;
  active: boolean;
}

export interface ResidentIdentityVerification {
  residentId: string;
  verificationStatus:
    | "unverified"
    | "pending"
    | "verified"
    | "failed";
  verificationMethod?: string;
  verifiedAt?: string;
  verifiedBy?: string;
}

export interface ResidentAccessRequest {
  residentId: string;
  agencyId: string;
  requestedCapabilities: string[];
  purpose: string;
  requestedAt: string;
}
