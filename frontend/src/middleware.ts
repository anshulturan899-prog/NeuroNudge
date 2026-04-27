import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const authCookie = request.cookies.get('neuronudge_auth');
  
  // If no auth cookie and trying to access protected routes, redirect to login
  if (!authCookie) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/analyze', '/results']
}
