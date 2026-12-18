import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getClientIP, isIpBanned } from '@/lib/utils';

/**
 * GET /api/comments
 * Fetch comments for a post (public endpoint)
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const postId = searchParams.get('postId');
    
    if (!postId) {
      return NextResponse.json(
        { error: 'Post ID is required' },
        { status: 400 }
      );
    }
    
    const comments = await prisma.comment.findMany({
      where: {
        postId,
        status: 'APPROVED',
        parentId: null, // Only top-level comments
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        replies: {
          where: { status: 'APPROVED' },
          include: {
            author: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    
    return NextResponse.json({ data: comments });
  } catch (error) {
    console.error('Error fetching comments:', error);
    return NextResponse.json(
      { error: 'Failed to fetch comments' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/comments
 * Create a new comment
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { content, postId, authorName, authorEmail } = body;
    
    if (!content || !postId) {
      return NextResponse.json(
        { error: 'Content and post ID are required' },
        { status: 400 }
      );
    }
    
    // Check if IP is banned
    const ip = getClientIP(request.headers);
    const banned = await isIpBanned(ip);
    
    if (banned) {
      return NextResponse.json(
        { error: 'Your IP has been banned' },
        { status: 403 }
      );
    }
    
    // Verify post exists
    const post = await prisma.post.findUnique({
      where: { id: postId },
    });
    
    if (!post) {
      return NextResponse.json(
        { error: 'Post not found' },
        { status: 404 }
      );
    }
    
    // Create comment (default to PENDING status)
    const comment = await prisma.comment.create({
      data: {
        content,
        postId,
        authorName,
        authorEmail,
        authorIp: ip,
        status: 'PENDING', // Requires admin approval
      },
      include: {
        post: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });
    
    return NextResponse.json(
      { 
        message: 'Comment submitted for approval',
        data: comment 
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating comment:', error);
    return NextResponse.json(
      { error: 'Failed to create comment' },
      { status: 500 }
    );
  }
}
