import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

/**
 * Get the current app mode from environment
 * @returns 'fullstack' | 'headless'
 */
export function getAppMode(): 'fullstack' | 'headless' {
  return (process.env.APP_MODE as 'fullstack' | 'headless') || 'fullstack';
}

/**
 * Check if the app is running in fullstack mode
 */
export function isFullstackMode(): boolean {
  return getAppMode() === 'fullstack';
}

/**
 * Check if the app is running in headless mode
 */
export function isHeadlessMode(): boolean {
  return getAppMode() === 'headless';
}
