'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getNeonAuthClient } from '@/lib/neon-auth-client';

export function GoogleSignInButton({
  callbackUrl = '/',
  label = 'Continue with Google',
}: {
  callbackUrl?: string;
  label?: string;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleSignIn = async () => {
    setError('');
    setLoading(true);
    try {
      const neonClient = getNeonAuthClient();
      const urlParam = new URLSearchParams(window.location.search).get('callbackUrl');
      const resolvedTarget = urlParam && urlParam.startsWith('/') ? urlParam : callbackUrl;
      const safeTarget = resolvedTarget.startsWith('/') ? resolvedTarget : '/';
      const redirectTo = `${window.location.origin}/auth/neon-callback?next=${encodeURIComponent(safeTarget)}`;

      await neonClient.signIn.social({
        provider: 'google',
        callbackURL: redirectTo,
      });
    } catch (err) {
      console.error('Google Sign-In failed:', err);
      setError('Could not start Google Sign-In. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <Button
        type="button"
        variant="outline"
        disabled={loading}
        onClick={handleGoogleSignIn}
        className="w-full h-12 rounded-xl border-border bg-background hover:bg-accent text-foreground font-semibold text-sm sm:text-base flex items-center justify-center gap-3 shadow-xs transition-all"
      >
        {loading ? (
          <Loader2 className="w-5 h-5 animate-spin text-primary" />
        ) : (
          <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.09.73-2.48 1.16-4.22 1.16-3.24 0-5.99-2.19-6.97-5.14H1.03v3.14C3.04 21.14 7.21 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.03 14.01a7.18 7.18 0 0 1 0-4.02V6.85H1.03a11.98 11.98 0 0 0 0 10.3l4-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.85c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.04 2.86 1.03 6.85l4 3.14C6.01 7.04 8.76 4.85 12 4.85Z"
            />
          </svg>
        )}
        <span>{loading ? 'Connecting to Google...' : label}</span>
      </Button>
      {error && (
        <p className="text-xs text-destructive text-center font-medium">{error}</p>
      )}
    </div>
  );
}
