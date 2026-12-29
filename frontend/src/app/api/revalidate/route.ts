import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';

function extractSecret(request: NextRequest): string | null {
  const authHeader = request.headers.get('authorization');
  if (authHeader && /^Bearer\s+/i.test(authHeader)) {
    return authHeader.replace(/^Bearer\s+/i, '').trim();
  }
  const legacyHeader = request.headers.get('x-revalidate-secret');
  return legacyHeader ? legacyHeader.trim() : null;
}

export async function POST(request: NextRequest) {
  try {
    const providedSecret = extractSecret(request);
    const expectedSecret = process.env.REVALIDATE_SECRET;

    if (!expectedSecret || providedSecret !== expectedSecret) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    let body: { slug?: string; slugs?: string[]; tags?: string[] } = {};
    try {
      const text = await request.text();
      if (text) {
        body = JSON.parse(text) as {
          slug?: string;
          slugs?: string[];
          tags?: string[];
        };
      }
    } catch {
      // Optional JSON body; fall back to default tag & path revalidation.
    }

    const revalidatedTags = new Set<string>([
      'tours',
      'upcoming-tours',
      'social',
      ...(Array.isArray(body.tags) ? body.tags.filter(Boolean) : []),
    ]);

    const slugList = new Set<string>();
    if (typeof body.slug === 'string' && body.slug.trim()) {
      slugList.add(body.slug.trim());
    }
    if (Array.isArray(body.slugs)) {
      for (const s of body.slugs) {
        if (typeof s === 'string' && s.trim()) {
          slugList.add(s.trim());
        }
      }
    }

    for (const slug of slugList) {
      revalidatedTags.add(`tour-${slug}`);
    }

    for (const tag of revalidatedTags) {
      revalidateTag(tag);
    }

    // Manual full-layout purge when explicitly triggered by admin/operator.
    revalidatePath('/', 'layout');

    // Refresh static/ISR locale entrypoints immediately.
    const basePaths = [
      '/en',
      '/kn',
      '/en/destinations',
      '/kn/destinations',
      '/en/gallery',
      '/kn/gallery',
      '/en/about',
      '/kn/about',
      '/sitemap.xml',
    ];

    for (const path of basePaths) {
      revalidatePath(path, 'page');
    }

    for (const slug of slugList) {
      revalidatePath(`/en/tour/${encodeURIComponent(slug)}`, 'page');
      revalidatePath(`/kn/ಪ್ರವಾಸ/${encodeURIComponent(slug)}`, 'page');
    }

    return NextResponse.json({
      success: true,
      revalidated: true,
      tags: Array.from(revalidatedTags),
      slugs: Array.from(slugList),
    });
  } catch (error) {
    console.error('Revalidation error:', error);

    return NextResponse.json(
      { success: false, error: 'Revalidation failed' },
      { status: 500 }
    );
  }
}
