import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
// ★追加: さっき作ったコメントフォーム部品を読み込む
import CommentForm from "@/components/CommentForm";

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const resolvedParams = await params;
  const slug = resolvedParams.slug;

  const post = await prisma.post.findUnique({
    where: { slug: slug },
    include: { 
      author: true,
      tags: true,
      // ★追加: 承認済み（APPROVED）のコメントだけをデータベースから持ってくる
      comments: {
        where: { status: 'APPROVED' },
        orderBy: { createdAt: 'desc' }
      }
    },
  });

  if (!post) {
    notFound();
  }

  return (
    <main className="container mx-auto py-10 px-4 max-w-4xl">
      
      {post.coverImage && (
        <div className="mb-8 rounded-2xl overflow-hidden shadow-sm">
          <img src={post.coverImage} alt={post.title} className="w-full h-auto max-h-[500px] object-cover" />
        </div>
      )}

      <h1 className="text-4xl font-bold mb-4">{post.title}</h1>
      
      <div className="flex flex-wrap items-center gap-4 mb-8">
        <div className="text-gray-500">
          {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString() : ""} 
          {post.author?.name ? ` • by ${post.author.name}` : ""}
        </div>
        
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <Link key={tag.id} href={`/?tag=${tag.name}`} className="bg-blue-100 text-blue-700 hover:bg-blue-200 px-3 py-1 rounded-full text-sm font-medium transition-colors">
                #{tag.name}
              </Link>
            ))}
          </div>
        )}
      </div>
      
      <div className="prose prose-lg max-w-none mb-16" dangerouslySetInnerHTML={{ __html: post.content }} />

      {/* 区切り線 */}
      <hr className="my-8 border-gray-200" />

      {/* ★追加: コメントエリア */}
      <section className="mb-12">
        <h2 className="text-2xl font-bold mb-6">コメント ({post.comments.length})</h2>
        
        {post.comments.length === 0 ? (
          <p className="text-gray-500 mb-8">まだコメントはありません。最初のコメントを書いてみませんか？</p>
        ) : (
          <div className="space-y-6 mb-8">
            {post.comments.map((comment) => (
              <div key={comment.id} className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-bold text-gray-800">{comment.authorName}</span>
                  <span className="text-sm text-gray-500">
                    {new Date(comment.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-gray-700 whitespace-pre-wrap">{comment.content}</p>
              </div>
            ))}
          </div>
        )}

        {/* コメント入力フォームの表示 */}
        <CommentForm postId={post.id} />
      </section>

    </main>
  );
}