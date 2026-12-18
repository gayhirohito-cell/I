import { prisma } from '@/lib/prisma';
import { formatDate } from '@/lib/utils';
import Link from 'next/link';

export const dynamic = 'force-dynamic';
export const revalidate = 60;

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolvedSearchParams = await searchParams;
  const tag = typeof resolvedSearchParams.tag === 'string' ? resolvedSearchParams.tag : undefined;
  
  // ★追加1: URLから ?q=キーワード の情報を受け取る
  const q = typeof resolvedSearchParams.q === 'string' ? resolvedSearchParams.q : undefined;

  const posts = await prisma.post.findMany({
    where: { 
      published: true,
      
      // タグの絞り込み
      ...(tag ? {
        tags: { some: { name: tag } }
      } : {}),

      // ★追加2: タイトル、概要、または本文にキーワードが含まれているか探す
      ...(q ? {
        OR: [
          { title: { contains: q } },
          { excerpt: { contains: q } },
          { content: { contains: q } }
        ]
      } : {})
    },
    include: {
      author: { select: { name: true, email: true } },
      categories: true,
      tags: true, 
    },
    orderBy: { publishedAt: 'desc' },
    take: 10,
  });

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b">
        <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold text-gray-900">
            <Link href="/">Iekei Blog</Link>
          </h1>
          <p className="mt-2 text-gray-600">A portable and flexible iekei blog</p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        
        {/* ★追加3: 検索フォーム */}
        <div className="mb-8">
          {/* form の action で "/" を指定し、エンターキーで自動的に /?q=入力文字 に移動させます */}
          <form action="/" method="GET" className="flex gap-2">
            <input
              type="text"
              name="q"
              defaultValue={q || ''}
              placeholder="Search posts..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {/* タグで絞り込み中の場合、検索してもタグ条件を失わないように維持する */}
            {tag && <input type="hidden" name="tag" value={tag} />}
            <button
              type="submit"
              className="px-6 py-2 bg-gray-900 text-white font-medium rounded-lg hover:bg-gray-800 transition-colors"
            >
              Search
            </button>
          </form>
        </div>

        {/* ★変更: タグだけでなく、キーワード検索中も案内を出す */}
        {(tag || q) && (
          <div className="mb-8 p-4 bg-blue-50 text-blue-800 rounded-lg flex justify-between items-center">
            <div className="flex flex-col gap-1">
              {tag && <span>Showing posts tagged with: <strong>#{tag}</strong></span>}
              {q && <span>Search results for: <strong>"{q}"</strong></span>}
            </div>
            <Link href="/" className="text-sm bg-white px-3 py-1 rounded border border-blue-200 hover:bg-blue-100 transition-colors whitespace-nowrap ml-4">
              Clear filters
            </Link>
          </div>
        )}

        {posts.length === 0 ? (
          <div className="text-center py-12">
            <h2 className="text-2xl font-semibold text-gray-700">No posts found</h2>
            <p className="mt-2 text-gray-600">
              {(tag || q) ? "No posts match your search criteria." : "Check back later for new content"}
            </p>
          </div>
        ) : (
          <div className="space-y-12">
            {posts.map((post) => (
              <article key={post.id} className="border-b pb-12">
                
                {post.coverImage && (
                  <Link href={`/posts/${post.slug}`} className="block mb-6 overflow-hidden rounded-xl">
                    <img 
                      src={post.coverImage} 
                      alt={post.title} 
                      className="w-full h-64 sm:h-80 object-cover hover:scale-105 transition-transform duration-500"
                    />
                  </Link>
                )}

                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  <Link href={`/posts/${post.slug}`} className="hover:text-blue-600">
                    {post.title}
                  </Link>
                </h2>
                
                {post.excerpt && (
                  <p className="text-gray-600 mb-4">{post.excerpt}</p>
                )}
                
                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                  <span>{formatDate(post.publishedAt || post.createdAt)}</span>
                  <span>•</span>
                  <span>{post.author.name || post.author.email}</span>
                  
                  {post.categories.length > 0 && (
                    <>
                      <span>•</span>
                      <div className="flex gap-2">
                        {post.categories.map((cat) => (
                          <span key={cat.id} className="bg-gray-100 px-2 py-1 rounded">{cat.name}</span>
                        ))}
                      </div>
                    </>
                  )}

                  {post.tags && post.tags.length > 0 && (
                    <>
                      <span>•</span>
                      <div className="flex gap-2">
                        {post.tags.map((t) => (
                          <Link key={t.id} href={`/?tag=${t.name}`} className="text-blue-600 hover:bg-blue-50 px-2 py-0.5 rounded transition-colors">
                            #{t.name}
                          </Link>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      <footer className="border-t mt-12">
        <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8 text-center text-gray-600">
          <p>© {new Date().getFullYear()} Iekei Blog. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}