import { requireRole } from '@/lib/rbac';
import { getLiveChannels } from '@/lib/liveStore';
import { AdminLiveController } from '@/components/admin/AdminLiveController';

export const dynamic = 'force-dynamic';

export default async function AdminLivePage() {
  await requireRole('ADMIN');

  const channels = await getLiveChannels();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Live Broadcast Control</h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
          Set your stream URL, launch a 1-minute countdown or go live immediately — updates sync directly to public `/live`.
        </p>
      </div>

      <AdminLiveController initialChannels={channels} />
    </div>
  );
}
