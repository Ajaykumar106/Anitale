import { NextRequest, NextResponse } from 'next/server';
import { INITIAL_DEMANDS, DemandRequest } from '@/data/liveStreams';

// In-memory store for current server lifecycle so requests persist across reloads without requiring DB availability
const liveDemandsStore: DemandRequest[] = [...INITIAL_DEMANDS];

export async function GET() {
  const sorted = [...liveDemandsStore].sort((a, b) => b.votes - a.votes);
  return NextResponse.json({ demands: sorted });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = body.action || 'create';

    if (action === 'vote' && body.id) {
      const target = liveDemandsStore.find((d) => d.id === body.id);
      if (target) {
        target.votes += 1;
      }
      return NextResponse.json({ demands: [...liveDemandsStore].sort((a, b) => b.votes - a.votes) });
    }

    const title = String(body.title || '').trim();
    if (!title || title.length < 2) {
      return NextResponse.json({ error: 'Please enter a valid title' }, { status: 400 });
    }

    const existing = liveDemandsStore.find(
      (d) => d.title.toLowerCase() === title.toLowerCase()
    );
    if (existing) {
      existing.votes += 1;
    } else {
      liveDemandsStore.unshift({
        id: `dem-${Date.now()}`,
        title: title.slice(0, 100),
        audio: body.audio || 'Hindi Dub',
        votes: 1,
        requestedBy: String(body.requestedBy || 'Viewer').slice(0, 30),
        status: 'Queued',
      });
    }

    return NextResponse.json({
      demands: [...liveDemandsStore].sort((a, b) => b.votes - a.votes),
    });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
