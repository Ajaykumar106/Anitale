import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { requireRole } from '@/lib/rbac';
import { logAction } from '@/services/admin/audit';
import { Button } from '@/components/ui/button';
import { Radio } from 'lucide-react';

export default async function AdminDashboardPage() {
  await requireRole('MODERATOR');

  let userCount = 0;
  let mediaCount = 0;
  let reviewCount = 0;
  let providerCount = 0;
  let dbOffline = false;

  try {
    await logAction('VIEW_DASHBOARD', 'admin_panel');
    [userCount, mediaCount, reviewCount, providerCount] = await Promise.all([
      prisma.user.count(),
      prisma.media.count(),
      prisma.review.count(),
      prisma.videoProvider.count(),
    ]);
  } catch {
    dbOffline = true;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">System Overview</h1>
        <Link href="/admin/live">
          <Button className="gap-2 rounded-xl font-bold bg-red-600 hover:bg-red-500 text-white">
            <Radio className="w-4 h-4" />
            Manage Live Streams
          </Button>
        </Link>
      </div>

      {dbOffline && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-500">
          Database is currently unreachable. Live Broadcast Control (`/admin/live`) remains available.
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border bg-card flex flex-col gap-1">
          <span className="text-muted-foreground text-sm font-medium">Total Users</span>
          <span className="text-2xl font-bold">{userCount}</span>
        </div>
        <div className="p-4 rounded-xl border bg-card flex flex-col gap-1">
          <span className="text-muted-foreground text-sm font-medium">Indexed Media</span>
          <span className="text-2xl font-bold">{mediaCount}</span>
        </div>
        <div className="p-4 rounded-xl border bg-card flex flex-col gap-1">
          <span className="text-muted-foreground text-sm font-medium">User Reviews</span>
          <span className="text-2xl font-bold">{reviewCount}</span>
        </div>
        <div className="p-4 rounded-xl border bg-card flex flex-col gap-1">
          <span className="text-muted-foreground text-sm font-medium">Active Providers</span>
          <span className="text-2xl font-bold">{providerCount}</span>
        </div>
      </div>
    </div>
  );
}
