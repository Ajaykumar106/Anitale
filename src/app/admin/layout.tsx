import Link from 'next/link';
import { auth } from '@/lib/auth';
import { hasRole } from '@/lib/rbac';
import { ShieldAlert, Lock, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  if (!session?.user) {
    return (
      <div className="container max-w-lg mx-auto py-20 px-4 text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/25 flex items-center justify-center mx-auto">
          <Lock className="w-7 h-7 text-primary" />
        </div>
        <h1 className="text-2xl font-extrabold text-foreground">Admin Sign In Required</h1>
        <p className="text-sm text-muted-foreground">
          Please sign in with an Administrator or Moderator account to manage live broadcasts, scheduled breaks, users, and media.
        </p>
        <div className="flex justify-center gap-3">
          <Link href="/login?callbackUrl=/admin">
            <Button className="gap-2 rounded-xl font-bold">
              <LogIn className="w-4 h-4" />
              Sign In to Admin Panel
            </Button>
          </Link>
          <Link href="/live">
            <Button variant="outline" className="rounded-xl">
              Back to /live
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!hasRole(session, 'MODERATOR')) {
    return (
      <div className="container max-w-lg mx-auto py-20 px-4 text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-destructive/10 border border-destructive/25 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-7 h-7 text-destructive" />
        </div>
        <h1 className="text-2xl font-extrabold text-foreground">Admin Role Required (403)</h1>
        <p className="text-sm text-muted-foreground">
          Signed in as <strong>{session.user.email}</strong> (role: <code>{session.user.role}</code>). Only accounts with <code>MODERATOR</code> or <code>ADMIN</code> role can access this panel.
        </p>
        <Link href="/">
          <Button variant="outline" className="rounded-xl">Return Home</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex min-h-[80vh] flex-col md:flex-row gap-6 container py-8 px-4">
      <aside className="w-full md:w-64 shrink-0 flex flex-col space-y-4">
        <div className="bg-card border border-border p-4 rounded-xl">
          <h2 className="font-semibold text-lg">Admin Panel</h2>
          <p className="text-sm text-muted-foreground">Welcome back, {session.user.name || session.user.email}</p>
          <div className="mt-2 inline-flex items-center rounded-full border border-border px-2.5 py-0.5 text-xs font-semibold">
            {session.user.role}
          </div>
        </div>

        <nav className="flex flex-col space-y-1">
          <Link href="/admin" className="px-3 py-2 rounded-md hover:bg-accent font-medium text-sm">Dashboard</Link>
          <Link href="/admin/live" className="px-3 py-2 rounded-md hover:bg-accent font-semibold text-sm text-red-500">Live Broadcast Control</Link>
          <Link href="/admin/users" className="px-3 py-2 rounded-md hover:bg-accent font-medium text-sm">User Management</Link>
          <Link href="/admin/media" className="px-3 py-2 rounded-md hover:bg-accent font-medium text-sm">Media &amp; Providers</Link>
          <Link href="/admin/analytics" className="px-3 py-2 rounded-md hover:bg-accent font-medium text-sm">Product Analytics</Link>
          <Link href="/admin/health" className="px-3 py-2 rounded-md hover:bg-accent font-medium text-sm">System Health</Link>
          <Link href="/admin/jobs" className="px-3 py-2 rounded-md hover:bg-accent font-medium text-sm text-muted-foreground">Background Jobs</Link>
          <Link href="/admin/audit" className="px-3 py-2 rounded-md hover:bg-accent font-medium text-sm text-muted-foreground">Audit Logs</Link>
        </nav>
      </aside>

      <main className="flex-1 border border-border rounded-xl p-6 bg-card">
        {children}
      </main>
    </div>
  );
}
