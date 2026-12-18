import { NextRequest, NextResponse } from 'next/server';
import { isIpBanned } from '@/lib/utils';

export async function banCheckMiddleware(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0] || 
             request.headers.get('x-real-ip') || 
             '127.0.0.1';
  
  const banned = await isIpBanned(ip);
  
  if (banned) {
    return new NextResponse(
      JSON.stringify({ error: 'Your IP has been banned' }),
      {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
  
  return NextResponse.next();
}
