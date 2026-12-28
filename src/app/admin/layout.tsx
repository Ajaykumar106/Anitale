import Link from 'next/link';
import { auth } from '@/lib/auth';
import { hasRole } from '@/lib/rbac';
import { ShieldAlert, Lock, LogIn, ExternalLink, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { AdminSidebarNav } from '@/components/admin/AdminSidebarNav';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  if (!session?.user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-background">
        <div className="max-w-md w-full rounded-3xl border border-border bg-card p-8 text-center space-y-5 shadow-lg">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/25 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7 text-primary" />
          </div>
          <h1 className="text-2xl font-extrabold text-foreground">Admin Sign In Required</h1>
          <p className="text-sm text-muted-foreground">
            Sign in with an Administrator account to access the standalone Admin Dashboard.
          </p>
          <div className="flex justify-center gap-3">
            <Link href="/login?callbackUrl=/admin/live">
              <Button className="gap-2 rounded-xl font-bold">
                <LogIn className="w-4 h-4" />
                Admin Sign In
              </Button>
            </Link>
            <Link href="/">
              <Button variant="outline" className="rounded-xl">
                Anitale Site
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!hasRole(session, 'MODERATOR')) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-background">
        <div className="max-w-md w-full rounded-3xl border border-border bg-card p-8 text-center space-y-5 shadow-lg">
          <div className="w-14 h-14 rounded-2xl bg-destructive/10 border border-destructive/25 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-7 h-7 text-destructive" />
          </div>
          <h1 className="text-2xl font-extrabold text-foreground">Admin Role Required (403)</h1>
          <p className="text-sm text-muted-foreground">
            Signed in as <strong>{session.user.email}</strong> (role: <code>{session.user.role}</code>). Only <code>ADMIN</code> accounts can access this workspace.
          </p>
          <Link href="/">
            <Button variant="outline" className="rounded-xl">Return to Anitale</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-muted/20">
      {/* Standalone Admin Dashboard Topbar (completely separate from Anitale site nav) */}
      <header className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link href="/admin/live" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center text-white shadow-sm">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <span className="font-extrabold text-sm sm:text-base tracking-tight text-foreground">
                Admin Dashboard
              </span>
            </Link>
            <span className="hidden sm:inline-flex items-center rounded-full border border-border bg-background px-2.5 py-0.5 text-[11px] font-bold text-muted-foreground">
              {session.user.role}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden md:inline text-xs text-muted-foreground">
              {session.user.name || session.user.email}
            </span>
            <ThemeToggle />
            <Link
              href="/live"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background hover:bg-accent px-3 py-1.5 text-xs font-bold text-foreground transition-colors"
            >
              Anitale Live
              <ExternalLink className="w-3.5 h-3.5 text-primary" />
            </Link>
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground hover:opacity-90 transition-opacity"
            >
              Public Site
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Admin Body Layout */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col md:flex-row gap-6">
        <aside className="w-full md:w-56 shrink-0">
          <div className="md:sticky md:top-20 rounded-2xl border border-border bg-card p-3 shadow-xs">
            <AdminSidebarNav />
          </div>
        </aside>

        <main className="flex-1 min-w-0 rounded-2xl border border-border bg-card p-5 sm:p-7 shadow-xs">
          {children}
        </main>
      </div>
    </div>
  );
}
