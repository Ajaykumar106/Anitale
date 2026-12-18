import { createNeonAuth } from '@neon/auth/next/server';

const DEFAULT_NEON_AUTH_BASE_URL =
  'https://ep-super-frost-b3x0gitq.neonauth.c-4.ap-southeast-1.aws.neon.tech/neondb/auth';

function resolveCookieSecret(): string {
  const configured =
    process.env.NEON_AUTH_COOKIE_SECRET ||
    process.env.AUTH_SECRET ||
    process.env.NEXTAUTH_SECRET;
  if (configured && configured.length >= 32) {
    return configured;
  }
  if (configured) {
    return configured.padEnd(32, '_');
  }
  // Safe fallback for static build-time module evaluation when env vars aren't injected yet
  return 'anitale-neon-auth-build-placeholder-32c';
}

export const neonAuth = createNeonAuth({
  baseUrl: process.env.NEON_AUTH_BASE_URL || DEFAULT_NEON_AUTH_BASE_URL,
  cookies: {
    secret: resolveCookieSecret(),
    sessionDataTtl: 300,
  },
  logLevel: process.env.NODE_ENV === 'development' ? 'warn' : 'error',
});
