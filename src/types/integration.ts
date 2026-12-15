
export type IntegrationStatus =
  | "registered"
  | "pending"
  | "connected"
  | "degraded"
  | "disconnected"
  | "disabled"
  | "failed";

export type IntegrationProtocol =
  | "rest"
  | "webhook"
  | "fhir"
  | "hl7"
  | "sftp";

export type AuthenticationMethod =
  | "oauth2"
  | "mutual_tls"
  | "api_key"
  | "signed_request";

export type IntegrationDataDirection =
  | "inbound"
  | "outbound"
  | "bidirectional";

export interface IntegrationAuthentication {
  method: AuthenticationMethod;
  credentialReference: string;
  tokenEndpoint?: string;
  scopes?: string[];
}

export interface IntegrationEndpoint {
  baseUrl: string;
  protocol: IntegrationProtocol;
  timeoutMs: number;
  retryLimit: number;
}

export interface IntegrationCapabilities {
  supportedOperations: string[];
  dataCategories: string[];
  direction: IntegrationDataDirection;
}

export interface ExternalIntegration {
  id: string;
  agencyId: string;
  name: string;

  status: IntegrationStatus;

  endpoint: IntegrationEndpoint;
  authentication: IntegrationAuthentication;
  capabilities: IntegrationCapabilities;

  enabled: boolean;
  sandboxMode: boolean;

  lastConnectedAt?: string;
  lastHealthCheckAt?: string;
  lastErrorCode?: string;

  createdAt: string;
  updatedAt: string;
}

export interface IntegrationHealthCheck {
  integrationId: string;
  status: IntegrationStatus;
  checkedAt: string;
  latencyMs?: number;
  errorCode?: string;
}

export interface IntegrationRequest {
  integrationId: string;
  operation: string;
  correlationId: string;
  requestedAt: string;
}

export interface IntegrationResponse {
  integrationId: string;
  correlationId: string;
  success: boolean;
  responseCode: string;
  completedAt: string;
}

export interface IntegrationRegistrationRequest {
  agencyId: string;
  name: string;
  endpoint: IntegrationEndpoint;
  authentication: IntegrationAuthentication;
  capabilities: IntegrationCapabilities;
  sandboxMode: boolean;
}
