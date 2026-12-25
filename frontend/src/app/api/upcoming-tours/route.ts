import { NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export const revalidate = 86400;

export async function GET() {
  try {
    const response = await fetch(`${API_URL}/api/v1/upcoming-tours`, {
      headers: {
        'X-App-Key': process.env.API_SECRET ?? '',
      },
      next: {
        revalidate: 86400,
        tags: ['tours', 'upcoming-tours'],
      },
    });

    if (!response.ok) {
      return NextResponse.json([], { status: 200 });
    }

    const data: unknown = await response.json();
    return NextResponse.json(Array.isArray(data) ? data : [], {
      headers: {
        'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=3600',
      },
    });
  } catch {
    return NextResponse.json([], { status: 200 });
  }
}
