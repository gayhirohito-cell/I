import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

/**
 * POST /api/admin/ban
 * Ban an IP address (admin only)
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session || !['ADMIN', 'EDITOR'].includes(session.user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const body = await request.json();
    const { ipAddress, reason, expiresAt } = body;
    
    if (!ipAddress) {
      return NextResponse.json({ error: 'IP address is required' }, { status: 400 });
    }
    
    const bannedIP = await prisma.bannedIP.upsert({
      where: { ipAddress },
      update: { reason: reason || null, expiresAt: expiresAt ? new Date(expiresAt) : null },
      create: { ipAddress, reason: reason || null, expiresAt: expiresAt ? new Date(expiresAt) : null },
    });
    
    return NextResponse.json({ message: 'IP address banned successfully', data: bannedIP });
  } catch (error) {
    console.error('Error banning IP:', error);
    return NextResponse.json({ error: 'Failed to ban IP' }, { status: 500 });
  }
}

/**
 * DELETE /api/admin/ban
 * Unban an IP address (admin only)
 */
export async function DELETE(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session || !['ADMIN', 'EDITOR'].includes(session.user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const { searchParams } = new URL(request.url);
    const ipAddress = searchParams.get('ip');
    
    if (!ipAddress) {
      return NextResponse.json({ error: 'IP address is required' }, { status: 400 });
    }
    
    await prisma.bannedIP.delete({ where: { ipAddress } });
    
    return NextResponse.json({ message: 'IP address unbanned successfully' });
  } catch (error) {
    console.error('Error unbanning IP:', error);
    return NextResponse.json({ error: 'Failed to unban IP' }, { status: 500 });
  }
}
