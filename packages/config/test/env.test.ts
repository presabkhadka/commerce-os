import { describe, expect, it } from 'vitest';

import { EnvValidationError, loadEnv } from '../src/index.js';

const validKey = Buffer.alloc(32, 7).toString('base64');

const baseEnv = {
  DATABASE_URL: 'postgresql://commerce:commerce@localhost:5432/commerce_os',
  REDIS_URL: 'redis://localhost:6379',
};

function captureError(fn: () => unknown): EnvValidationError {
  try {
    fn();
  } catch (error) {
    if (error instanceof EnvValidationError) return error;
    throw error;
  }
  throw new Error('expected loadEnv to throw');
}

describe('loadEnv', () => {
  it('applies defaults for optional variables', () => {
    const env = loadEnv(baseEnv);

    expect(env).toEqual({
      ...baseEnv,
      NODE_ENV: 'development',
      LOG_LEVEL: 'info',
      PORT: 3000,
    });
  });

  it('coerces PORT to an integer', () => {
    expect(loadEnv({ ...baseEnv, PORT: '8080' }).PORT).toBe(8080);
  });

  it('accepts a 32-byte base64 master key', () => {
    expect(loadEnv({ ...baseEnv, CREDENTIALS_MASTER_KEY: validKey }).CREDENTIALS_MASTER_KEY).toBe(
      validKey,
    );
  });

  it('reports every missing required variable', () => {
    const error = captureError(() => loadEnv({}));

    expect(error.issues.map((issue) => issue.variable).sort()).toEqual([
      'DATABASE_URL',
      'REDIS_URL',
    ]);
    expect(error.issues.every((issue) => issue.message === 'is required')).toBe(true);
  });

  it('rejects URLs with the wrong protocol', () => {
    const error = captureError(() =>
      loadEnv({ ...baseEnv, DATABASE_URL: 'mysql://localhost/db', REDIS_URL: 'http://x' }),
    );

    expect(error.issues.map((issue) => issue.variable).sort()).toEqual([
      'DATABASE_URL',
      'REDIS_URL',
    ]);
  });

  it('rejects out-of-range ports and unknown enum values', () => {
    const error = captureError(() =>
      loadEnv({ ...baseEnv, PORT: '70000', NODE_ENV: 'staging', LOG_LEVEL: 'verbose' }),
    );

    expect(error.issues.map((issue) => issue.variable).sort()).toEqual([
      'LOG_LEVEL',
      'NODE_ENV',
      'PORT',
    ]);
  });

  it.each([
    ['not base64', 'not*base64!'],
    ['wrong length', Buffer.alloc(16, 1).toString('base64')],
  ])('rejects a master key that is %s', (_label, key) => {
    const error = captureError(() => loadEnv({ ...baseEnv, CREDENTIALS_MASTER_KEY: key }));

    expect(error.issues).toEqual([
      { variable: 'CREDENTIALS_MASTER_KEY', message: 'must be base64 encoding exactly 32 bytes' },
    ]);
  });

  it('never includes supplied values in error output', () => {
    const secretDbUrl = 'mysql://admin:sup3r-s3cret@db.internal/prod';
    const secretKey = 'c2VjcmV0LXRvby1zaG9ydA==';

    const error = captureError(() =>
      loadEnv({ ...baseEnv, DATABASE_URL: secretDbUrl, CREDENTIALS_MASTER_KEY: secretKey }),
    );
    const serialized = `${error.message}\n${JSON.stringify(error.issues)}\n${String(error.stack)}`;

    expect(serialized).not.toContain('sup3r-s3cret');
    expect(serialized).not.toContain(secretKey);
  });
});
