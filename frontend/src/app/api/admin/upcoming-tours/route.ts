import { revalidateTag } from 'next/cache';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  return Boolean(
    cookieStore.get('admin_token')?.value ||
      cookieStore.get('access_token_cookie')?.value
  );
}

function backendHeaders() {
  return {
    'Content-Type': 'application/json',
    'X-App-Key': process.env.API_SECRET ?? '',
  };
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const response = await fetch(`${API_URL}/api/v1/upcoming-tours/admin`, {
      headers: backendHeaders(),
      cache: 'no-store',
    });

    return new NextResponse(await response.text(), {
      status: response.status,
      headers: {
        'Content-Type':
          response.headers.get('content-type') ?? 'application/json',
      },
    });
  } catch (error) {
    console.error('Fetch upcoming tours failed:', error);
    return NextResponse.json(
      { error: 'Failed to fetch upcoming tours' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.text();
    const response = await fetch(`${API_URL}/api/v1/upcoming-tours/admin`, {
      method: 'POST',
      headers: backendHeaders(),
      body,
      cache: 'no-store',
    });

    const text = await response.text();
    if (response.ok) {
      revalidateTag('upcoming-tours');
      revalidateTag('tours');
    }

    return new NextResponse(text, {
      status: response.status,
      headers: {
        'Content-Type':
          response.headers.get('content-type') ?? 'application/json',
      },
    });
  } catch (error) {
    console.error('Create upcoming tour failed:', error);
    return NextResponse.json(
      { error: 'Failed to create upcoming tour' },
      { status: 500 }
    );
  }
}
