import { z } from 'zod';

const MASTER_KEY_BYTES = 32;

/**
 * Validates that a value is base64 and decodes to exactly 32 bytes (AES-256 key length).
 * The value itself is never echoed in error messages.
 */
const masterKeySchema = z.string().refine(
  (value) => {
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(value)) return false;
    return Buffer.from(value, 'base64').length === MASTER_KEY_BYTES;
  },
  { error: `must be base64 encoding exactly ${String(MASTER_KEY_BYTES)} bytes` },
);

/**
 * Process environment schema shared by Commerce OS processes.
 *
 * Keep this in sync with `.env.example` at the repository root.
 */
export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
  PORT: z.coerce.number().int().min(1).max(65_535).default(3000),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  REDIS_URL: z.url({ protocol: /^rediss?$/ }),
  /** Local credential-encryption master key. Not consumed until Sprint 3.2. */
  CREDENTIALS_MASTER_KEY: masterKeySchema.optional(),
});

export type Env = z.infer<typeof envSchema>;

export interface EnvIssue {
  /** Name of the offending variable. */
  readonly variable: string;
  /** Safe description of the problem. Never contains the supplied value. */
  readonly message: string;
}

/** Thrown when the process environment is invalid. Safe to log: it never contains values. */
export class EnvValidationError extends Error {
  readonly issues: readonly EnvIssue[];

  constructor(issues: readonly EnvIssue[]) {
    const lines = issues.map((issue) => `  - ${issue.variable}: ${issue.message}`);
    super(`Invalid environment configuration:\n${lines.join('\n')}`);
    this.name = 'EnvValidationError';
    this.issues = issues;
  }
}

/**
 * Parses and validates environment variables, failing fast with actionable, secret-free errors.
 *
 * @param source - Variables to validate. Defaults to `process.env`.
 */
export function loadEnv(source: Readonly<Record<string, string | undefined>> = process.env): Env {
  const result = envSchema.safeParse(source, { reportInput: false });
  if (result.success) return result.data;

  const issues = result.error.issues.map((issue): EnvIssue => ({
    variable: issue.path.map(String).join('.') || '(root)',
    message:
      issue.code === 'invalid_type' && issue.input === undefined ? 'is required' : issue.message,
  }));
  throw new EnvValidationError(issues);
}
