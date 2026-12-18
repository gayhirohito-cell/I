import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAppMode } from '@/lib/prisma';

/**
 * GET /api/posts
 * Fetch published posts (public endpoint)
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const slug = searchParams.get('slug');
    
    // In headless mode, only return published posts
    // In fullstack mode, admin can see drafts too (would need auth check)
    const whereClause = slug 
      ? { slug }
      : { published: true };
    
    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where: whereClause,
        include: {
          author: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          categories: true,
          tags: true,
        },
        orderBy: { publishedAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.post.count({ where: whereClause }),
    ]);
    
    return NextResponse.json({
      data: posts,
      total,
      page,
      pageSize: limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error('Error fetching posts:', error);
    return NextResponse.json(
      { error: 'Failed to fetch posts' },
      { status: 500 }
    );
  }
}

/**
- POST /api/posts
- Create a new post (requires authentication in production)
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, content, excerpt, published, featured, coverImage, categoryIds, tagsList } = body;
    
    if (!title || !content) {
      return NextResponse.json(
        { error: 'Title and content are required' },
        { status: 400 }
      );
    }
    
    // Generate slug from title
    let slug = title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
    
    // 【変更点】日本語タイトルなどでスラッグが空になってしまった場合、日時ベースのURLを自動生成する
    if (!slug) {
      slug = `post-${Date.now()}`;
    }
    
    // Get author ID (in production, get from session)
    // For now, use a default or first admin user
    const author = await prisma.user.findFirst({
      where: { role: 'ADMIN' },
    });
    
    if (!author) {
      return NextResponse.json(
        { error: 'No admin user found. Please create an admin user first.' },
        { status: 400 }
      );
    }
    
    const post = await prisma.post.create({
      data: {
        title,
        slug,
        content,
        excerpt,
        published: published || false,
        featured: featured || false,
        coverImage,
        authorId: author.id,
        publishedAt: published ? new Date() : null,
       categories: categoryIds ? {
          connect: categoryIds.map((id: string) => ({ id })),
        } : undefined,
        
        // 2. tagsListの中身を見て、タグがなければ作り、あれば繋ぐ処理に変更
        tags: tagsList && tagsList.length > 0 ? {
          connectOrCreate: tagsList.map((name: string) => ({
            where: { name },
            create: { name, slug: name.toLowerCase().replace(/\s+/g, '-') }
          }))
        } : undefined,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        categories: true,
        tags: true,
      },
    });
    
    return NextResponse.json(post, { status: 201 });
  } catch (error) {
    console.error('Error creating post:', error);
    return NextResponse.json(
      { error: 'Failed to create post' },
      { status: 500 }
    );
  }
}
