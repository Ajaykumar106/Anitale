'use client';

import { createAuthClient } from '@neon/auth';
import { BetterAuthReactAdapter } from '@neon/auth/react';

export function getNeonAuthClient() {
  const origin =
    typeof window !== 'undefined'
      ? window.location.origin
      : process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

  return createAuthClient(`${origin}/api/neon-auth`, {
    adapter: BetterAuthReactAdapter(),
  });
}
