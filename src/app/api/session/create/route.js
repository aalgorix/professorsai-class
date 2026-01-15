import { NextResponse } from 'next/server';

// Force dynamic rendering for this route
export const dynamic = 'force-dynamic';

const API_BASE = process.env.NEXT_PUBLIC_NEXT_BACK_API || 'http://103.150.187.86:5001';

export async function POST(request) {
  try {
    const body = await request.json();
    const { user_id } = body;

    if (!user_id) {
      return NextResponse.json(
        { error: 'user_id is required' },
        { status: 400 }
      );
    }

    // Validate user_id is a number
    const userIdInt = parseInt(user_id, 10);
    if (isNaN(userIdInt)) {
      return NextResponse.json(
        { error: 'user_id must be a valid number' },
        { status: 400 }
      );
    }

    // Forward the request to the backend
    const url = `${API_BASE.replace(/\/$/, '')}/api/session/create`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // Forward any cookies from the original request
        'Cookie': request.headers.get('cookie') || '',
      },
      body: JSON.stringify({ user_id: userIdInt }),
    });

    const data = await response.json();

    // Create the response
    const nextResponse = NextResponse.json(data, { status: response.status });
    
    // Forward any set-cookie headers from the backend
    const setCookieHeader = response.headers.get('set-cookie');
    if (setCookieHeader) {
      nextResponse.headers.set('set-cookie', setCookieHeader);
    }

    return nextResponse;
  } catch (error) {
    console.error('Session create API proxy error:', error);
    return NextResponse.json(
      { error: 'Failed to create session' },
      { status: 500 }
    );
  }
}
