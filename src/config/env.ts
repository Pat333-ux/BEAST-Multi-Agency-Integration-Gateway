
import { z } from "zod";

const booleanValue = z
  .enum(["true", "false"])
  .transform((value) => value === "true");

const positiveInteger = z
  .string()
  .regex(/^\d+$/)
  .transform(Number)
  .refine((value) => Number.isSafeInteger(value) && value > 0);

const environmentSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),

  APP_NAME: z.string().min(1),
  APP_VERSION: z.string().min(1),

  PORT: positiveInteger.default("3000"),
  HOST: z.string().min(1).default("127.0.0.1"),

  API_PREFIX: z.string().startsWith("/"),
  API_TIMEOUT_MS: positiveInteger.default("30000"),
  CORS_ORIGIN: z.string().min(1),

  JWT_ISSUER: z.string().min(1),
  JWT_AUDIENCE: z.string().min(1),
  JWT_SECRET: z.string().min(32),

  API_KEY_PEPPER: z.string().min(32),

  DATABASE_URL: z.string().min(1),

  LOG_LEVEL: z.enum([
    "fatal",
    "error",
    "warn",
    "info",
    "debug",
    "trace",
    "silent"
  ]),

  LOG_REDACT_PII: booleanValue.default("true"),

  AGENCY_REGISTRATION_ENABLED: booleanValue.default("false"),
  AGENCY_REQUIRE_APPROVAL: booleanValue.default("true"),
  AGENCY_CREDENTIAL_ROTATION_DAYS: positiveInteger.default("90"),

  CONSENT_REQUIRED: booleanValue.default("true"),
  CONSENT_DEFAULT_EXPIRATION_DAYS: positiveInteger.default("365"),
  CONSENT_AUDIT_ENABLED: booleanValue.default("true"),

  AUDIT_ENABLED: booleanValue.default("true"),
  AUDIT_RETENTION_DAYS: positiveInteger.default("2555"),
  AUDIT_SIGNING_SECRET: z.string().min(32),

  FSSA_INTEGRATION_ENABLED: booleanValue.default("false"),
  HEALTHCARE_INTEGRATION_ENABLED: booleanValue.default("false"),
  HOUSING_INTEGRATION_ENABLED: booleanValue.default("false"),
  WORKFORCE_INTEGRATION_ENABLED: booleanValue.default("false"),

  LUCR_INTEGRATION_ENABLED: booleanValue.default("false"),
  LUCR_NETWORK: z.string().min(1),
  LUCR_RPC_URL: z.string().optional(),
  LUCR_CONTRACT_ADDRESS: z.string().optional(),

  RATE_LIMIT_WINDOW_MS: positiveInteger.default("60000"),
  RATE_LIMIT_MAX_REQUESTS: positiveInteger.default("100"),

  HEALTH_CHECK_ENABLED: booleanValue.default("true"),
  METRICS_ENABLED: booleanValue.default("false")
});

export type Environment = z.infer<typeof environmentSchema>;

export function loadEnvironment(
  source: NodeJS.ProcessEnv = process.env
): Environment {
  const result = environmentSchema.safeParse(source);

  if (!result.success) {
    const issues = result.error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message
    }));

    throw new Error(
      `Invalid BEAST gateway configuration: ${JSON.stringify(issues)}`
    );
  }

  const env = result.data;

  if (env.NODE_ENV === "production") {
    if (env.HOST === "0.0.0.0" && !env.CORS_ORIGIN.startsWith("https://")) {
      throw new Error(
        "Production public binding requires an HTTPS CORS origin."
      );
    }

    if (env.JWT_SECRET === env.API_KEY_PEPPER) {
      throw new Error(
        "JWT_SECRET and API_KEY_PEPPER must be different secrets."
      );
    }

    if (env.AUDIT_SIGNING_SECRET === env.JWT_SECRET) {
      throw new Error(
        "Audit signing secret must be independent of JWT_SECRET."
      );
    }
  }

  if (env.LUCR_INTEGRATION_ENABLED) {
    if (
      !env.LUCR_RPC_URL ||
      !env.LUCR_CONTRACT_ADDRESS
    ) {
      throw new Error(
        "LUCR integration requires an RPC URL and contract address."
      );
    }
  }

  return env;
}

export const env = loadEnvironment();
