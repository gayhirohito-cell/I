/**
 * Seed script to create initial admin user
 * Run with: npx tsx scripts/seed.ts
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 10);
  
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      password: hashedPassword,
      name: 'Admin User',
      role: 'ADMIN',
    },
  });

  console.log('✅ Created admin user:', admin.email);

  // Create sample categories
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'technology' },
      update: {},
      create: { name: 'Technology', slug: 'technology', description: 'Tech news and tutorials' },
    }),
    prisma.category.upsert({
      where: { slug: 'lifestyle' },
      update: {},
      create: { name: 'Lifestyle', slug: 'lifestyle', description: 'Life and culture' },
    }),
  ]);

  console.log('✅ Created categories:', categories.length);

  // Create sample tags
  const tags = await Promise.all([
    prisma.tag.upsert({
      where: { slug: 'nextjs' },
      update: {},
      create: { name: 'Next.js', slug: 'nextjs' },
    }),
    prisma.tag.upsert({
      where: { slug: 'typescript' },
      update: {},
      create: { name: 'TypeScript', slug: 'typescript' },
    }),
    prisma.tag.upsert({
      where: { slug: 'cms' },
      update: {},
      create: { name: 'CMS', slug: 'cms' },
    }),
  ]);

  console.log('✅ Created tags:', tags.length);

  // Create sample post
  const post = await prisma.post.create({
    data: {
      title: 'Welcome to Hybrid Blog CMS',
      slug: 'welcome-to-hybrid-blog-cms',
      content: `# Welcome to Hybrid Blog CMS

This is a **portable** and **flexible** hybrid blog CMS built with Next.js.

## Features

- Fast performance with React Server Components
- Secure authentication with NextAuth.js
- Markdown support with Tiptap editor
- IP ban system for spam protection
- Switch between fullstack and headless modes

## Getting Started

1. Run npm install
2. Copy .env.example to .env
3. Run npm run db:push
4. Run npm run dev

Enjoy blogging!`,
      excerpt: 'A portable and flexible hybrid blog CMS built with Next.js',
      published: true,
      featured: true,
      authorId: admin.id,
      publishedAt: new Date(),
      categories: {
        connect: [{ id: categories[0].id }],
      },
      tags: {
        connect: tags.map(t => ({ id: t.id })),
      },
    },
  });

  console.log('✅ Created sample post:', post.title);
  console.log('🎉 Seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
