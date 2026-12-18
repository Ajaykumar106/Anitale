'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { signIn } from 'next-auth/react';
import Link from 'next/link';
import { Loader2, AlertCircle } from 'lucide-react';
import { getNeonAuthClient } from '@/lib/neon-auth-client';

function NeonCallbackInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function finalizeGoogleLogin() {
      try {
        const neonClient = getNeonAuthClient();
        const sessionRes = await neonClient.getSession();
        const userEmail = sessionRes?.data?.user?.email;

        if (!userEmail) {
          if (!cancelled) {
            setError('Google sign-in session could not be verified. Please try again.');
          }
          return;
        }

        const nextAuthRes = await signIn('neon-google', { redirect: false });
        if (nextAuthRes?.error) {
          if (!cancelled) {
            setError('Signed in with Google, but failed to initialize your Anitale profile. Please try again.');
          }
          return;
        }

        const nextParam = searchParams.get('next');
        const safeTarget = nextParam && nextParam.startsWith('/') ? nextParam : '/';
        if (!cancelled) {
          router.replace(safeTarget);
          router.refresh();
        }
      } catch (err) {
        console.error('Neon Google callback error:', err);
        if (!cancelled) {
          setError('An error occurred while completing Google Sign-In.');
        }
      }
    }

    finalizeGoogleLogin();
    return () => {
      cancelled = true;
    };
  }, [router, searchParams]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <div className="max-w-md w-full rounded-3xl border border-border bg-card p-8 text-center space-y-4 shadow-lg">
        {error ? (
          <>
            <AlertCircle className="w-10 h-10 text-destructive mx-auto" />
            <h1 className="text-xl font-bold text-foreground">Google Sign-In Issue</h1>
            <p className="text-sm text-muted-foreground">{error}</p>
            <div className="pt-2 flex justify-center gap-3">
              <Link
                href="/login"
                className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-bold"
              >
                Back to Log In
              </Link>
            </div>
          </>
        ) : (
          <>
            <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto" />
            <h1 className="text-xl font-bold text-foreground">Signing you in with Google...</h1>
            <p className="text-sm text-muted-foreground">
              Setting up your watchlist, ratings, and recommendations.
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export default function NeonCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[70vh] flex items-center justify-center p-4">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      }
    >
      <NeonCallbackInner />
    </Suspense>
  );
}
