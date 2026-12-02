import { NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const response = await fetch(`${API_URL}/api/v1/upcoming-tours`, {
      headers: {
        'X-App-Key': process.env.API_SECRET ?? '',
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      return NextResponse.json([], { status: 200 });
    }

    const data: unknown = await response.json();
    return NextResponse.json(Array.isArray(data) ? data : [], {
      headers: {
        'Cache-Control': 'no-store, max-age=0',
      },
    });
  } catch {
    return NextResponse.json([], { status: 200 });
  }
}
