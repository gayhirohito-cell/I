import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PUT(
  request: Request,
  // 変更点1: params の型を Promise に変更
  { params }: { params: Promise<{ id: string }> } 
) {
  try {
    const session = await auth();
    
    // ログイン状態と権限の確認
    if (!session?.user || !['ADMIN', 'EDITOR'].includes(session.user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 変更点2: params を await してIDを取り出す（Next.js 15以降の必須対応）
    const resolvedParams = await params;
    const postId = resolvedParams.id;

    // ブラウザから送られてきた更新データを受け取る
    const body = await request.json();
    const { id, authorId, createdAt, updatedAt, tagsList, tagsInput, ...updateData } = body;

    const updatedPost = await prisma.post.update({
      where: { id: postId },
      data: {
        ...updateData,
        // 古いタグを一度リセットして、新しいタグを繋ぎ直す
        tags: tagsList ? {
          set: [],
          connectOrCreate: tagsList.map((name: string) => ({
            where: { name },
            create: { name, slug: name.toLowerCase().replace(/\s+/g, '-') }
          }))
        } : undefined,
      },
    });

    return NextResponse.json(updatedPost);
  } catch (error) {
    console.error("Error updating post:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
// 記事の削除（DELETE）を担当する関数
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    
    // ログイン状態と権限の確認
    if (!session?.user || !['ADMIN', 'EDITOR'].includes(session.user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // params を await してIDを取り出す（Next.js 15以降の必須対応）
    const resolvedParams = await params;
    const postId = resolvedParams.id;

    // データベース（Prisma）から対象の記事を削除する
    await prisma.post.delete({
      where: { id: postId },
    });

    // ブラウザに成功メッセージを返す
    return NextResponse.json({ message: "Post deleted successfully" });
  } catch (error) {
    console.error("Error deleting post:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}