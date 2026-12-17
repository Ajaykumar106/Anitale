import { NextResponse } from 'next/server';
import { SearchService } from '@/services/search/engine';

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const q = url.searchParams.get('q') || '';
    const type = url.searchParams.get('type') || 'ALL';

    if (!q || q.trim().length === 0) {
      return NextResponse.json({ results: [], people: [], guides: [] });
    }

    const data = await SearchService.searchComprehensive(q, type);

    return NextResponse.json({
      results: data.mediaResults,
      people: data.peopleResults,
      guides: data.guideResults.map((g) => ({
        slug: g.slug,
        title: g.title,
        category: g.category,
        readTime: g.readTime,
        coverImage: g.coverImage,
      })),
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: (error as Error).message, results: [], people: [], guides: [] },
      { status: 500 }
    );
  }
}
