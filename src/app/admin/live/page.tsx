import { requireRole } from '@/lib/rbac';
import { getLiveChannels } from '@/lib/liveStore';
import { INITIAL_DEMANDS } from '@/data/liveStreams';
import { AdminLiveController } from '@/components/admin/AdminLiveController';

export default async function AdminLivePage() {
  await requireRole('ADMIN');

  const channels = getLiveChannels();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Live Broadcast &amp; Schedule Control</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Schedule timed movie or watch-along broadcasts, attach your hosted CDN/HLS or YouTube Live URL, set Cinema Banners, and toggle Subscriber Pass rooms.
        </p>
      </div>

      <AdminLiveController initialChannels={channels} initialDemands={INITIAL_DEMANDS} />
    </div>
  );
}
