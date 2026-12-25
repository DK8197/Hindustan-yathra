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

async function forwardUpdate(
  method: 'PUT' | 'PATCH',
  request: NextRequest,
  id: string
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.text();
    const response = await fetch(
      `${API_URL}/api/v1/upcoming-tours/admin/${encodeURIComponent(id)}`,
      {
        method,
        headers: backendHeaders(),
        body,
        cache: 'no-store',
      }
    );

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
    console.error('Update upcoming tour failed:', error);
    return NextResponse.json(
      { error: 'Failed to update upcoming tour' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return forwardUpdate('PUT', request, id);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return forwardUpdate('PATCH', request, id);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;

  try {
    const response = await fetch(
      `${API_URL}/api/v1/upcoming-tours/admin/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
        headers: {
          'X-App-Key': process.env.API_SECRET ?? '',
        },
        cache: 'no-store',
      }
    );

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
    console.error('Delete upcoming tour failed:', error);
    return NextResponse.json(
      { error: 'Failed to delete upcoming tour' },
      { status: 500 }
    );
  }
}
