import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  let sessionId = request.cookies.get('chat-session-id')?.value;
  const requestHeaders = new Headers(request.headers);
  
  if (!sessionId) {
    sessionId = crypto.randomUUID();
  }
  
  requestHeaders.set('x-chat-session-id', sessionId);

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  if (!request.cookies.has('chat-session-id')) {
    response.cookies.set('chat-session-id', sessionId, {
      path: '/',
      maxAge: 60 * 60 * 24 * 365, // 1 year
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
    });
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
