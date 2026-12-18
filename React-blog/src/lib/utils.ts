/**
 * Utility functions for the Hybrid Blog CMS
 */

import { type ClassValue, clsx } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

/**
 * Generate a slug from a title
 */
export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Format date to readable string
 */
export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Truncate text to specified length
 */
export function truncate(text: string, length: number): string {
  if (text.length <= length) return text;
  return text.slice(0, length) + '...';
}

/**
 * Get client IP from request headers
 */
export function getClientIP(headers: Headers): string {
  const forwarded = headers.get('x-forwarded-for');
  const realIp = headers.get('x-real-ip');
  
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  if (realIp) {
    return realIp;
  }
  return '127.0.0.1';
}

/**
 * Check if an IP is banned
 */
export async function isIpBanned(ip: string): Promise<boolean> {
  // This will be implemented with Redis caching in production
  // For now, check the database directly
  try {
    const { prisma } = await import('./prisma');
    const banned = await prisma.bannedIP.findUnique({
      where: { ipAddress: ip },
    });
    
    if (!banned) return false;
    
    // Check if ban has expired
    if (banned.expiresAt && banned.expiresAt < new Date()) {
      await prisma.bannedIP.delete({ where: { id: banned.id } });
      return false;
    }
    
    return true;
  } catch {
    return false;
  }
}
