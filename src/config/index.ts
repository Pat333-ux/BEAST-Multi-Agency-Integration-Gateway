
import { env, loadEnvironment } from "./env.js";

export { env, loadEnvironment };

export const applicationConfig = {
  name: env.APP_NAME,
  version: env.APP_VERSION,
  environment: env.NODE_ENV,
  host: env.HOST,
  port: env.PORT
} as const;

export const apiConfig = {
  prefix: env.API_PREFIX,
  timeoutMs: env.API_TIMEOUT_MS,
  corsOrigin: env.CORS_ORIGIN,
  rateLimit: {
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    maxRequests: env.RATE_LIMIT_MAX_REQUESTS
  }
} as const;

export const securityConfig = {
  jwt: {
    issuer: env.JWT_ISSUER,
    audience: env.JWT_AUDIENCE,
    secret: env.JWT_SECRET
  },
  apiKeyPepper: env.API_KEY_PEPPER,
  consentRequired: env.CONSENT_REQUIRED,
  auditEnabled: env.AUDIT_ENABLED
} as const;

export const agencyConfig = {
  registrationEnabled: env.AGENCY_REGISTRATION_ENABLED,
  requireApproval: env.AGENCY_REQUIRE_APPROVAL,
  credentialRotationDays: env.AGENCY_CREDENTIAL_ROTATION_DAYS
} as const;

export const integrationConfig = {
  fssa: env.FSSA_INTEGRATION_ENABLED,
  healthcare: env.HEALTHCARE_INTEGRATION_ENABLED,
  housing: env.HOUSING_INTEGRATION_ENABLED,
  workforce: env.WORKFORCE_INTEGRATION_ENABLED,
  lucr: env.LUCR_INTEGRATION_ENABLED
} as const;

export const auditConfig = {
  enabled: env.AUDIT_ENABLED,
  retentionDays: env.AUDIT_RETENTION_DAYS,
  signingSecret: env.AUDIT_SIGNING_SECRET,
  consentAuditEnabled: env.CONSENT_AUDIT_ENABLED
} as const;

export const loggingConfig = {
  level: env.LOG_LEVEL,
  redactPii: env.LOG_REDACT_PII
} as const;
