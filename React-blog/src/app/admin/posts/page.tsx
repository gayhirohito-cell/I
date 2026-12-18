'use client';

import { useEffect, useState } from 'react';
import { signOut, useSession } from 'next-auth/react';
import Link from 'next/link';
import { TiptapEditor } from '@/components/editor/TiptapEditor';

interface Post {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  published: boolean;
  featured: boolean;
  coverImage?: string;
  authorId: string;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
  // ★追加: タグのデータを受け取れるようにする
  tags?: { id: string; name: string }[]; 
}

export default function PostsPage() {
  const { data: session, status } = useSession();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    excerpt: '',
    published: false,
    featured: false,
    coverImage: '',
    tagsInput: '', // ★追加: タグの入力用
  });

  useEffect(() => {
    if (status === 'authenticated') {
      fetchPosts();
    }
  }, [status]);

  async function fetchPosts() {
    try {
      const res = await fetch('/api/posts?limit=100');
      const data = await res.json();
      setPosts(data.data || []);
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    
    try {
      const url = editingPost 
        ? `/api/posts/${editingPost.id}`
        : '/api/posts';
      
      const method = editingPost ? 'PUT' : 'POST';
      
      // ★追加: 送信前に、カンマ区切りの文字列を配列に変換する
      const payload = {
        ...formData,
        tagsList: formData.tagsInput
          .split(',')
          .map(t => t.trim())
          .filter(t => t !== ''),
      };
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload), // formDataではなくpayloadを送る
      });

      if (res.ok) {
        await fetchPosts();
        resetForm();
        setShowForm(false);
      } else {
        const error = await res.json();
        alert(error.error || 'Failed to save post');
      }
    } catch (error) {
      console.error('Error saving post:', error);
      alert('Failed to save post');
    }
  }

  function resetForm() {
    setFormData({
      title: '',
      content: '',
      excerpt: '',
      published: false,
      featured: false,
      coverImage: '',
      tagsInput: '', // ★追加
    });
    setEditingPost(null);
  }

  function handleEdit(post: Post) {
    setEditingPost(post);
    setFormData({
      title: post.title,
      content: post.content,
      excerpt: post.excerpt || '',
      published: post.published,
      featured: post.featured,
      coverImage: post.coverImage || '',
      // ★追加: 編集時は既存のタグをカンマ区切りに戻してフォームに入れる
      tagsInput: post.tags ? post.tags.map(t => t.name).join(', ') : '', 
    });
    setShowForm(true);
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this post?')) return;
    
    try {
      const res = await fetch(`/api/posts/${id}`, { method: 'DELETE' });
      if (res.ok) {
        await fetchPosts();
      } else {
        alert('Failed to delete post');
      }
    } catch (error) {
      console.error('Error deleting post:', error);
      alert('Failed to delete post');
    }
  }

  if (status === 'loading') {
    return <div className="p-8">Loading...</div>;
  }

  if (!session || !['ADMIN', 'EDITOR'].includes(session.user?.role)) {
    // ... 権限エラー画面（変更なし）
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Unauthorized</h1>
          <p className="mb-4">You need admin or editor privileges to access this page</p>
          <Link href="/admin/login" className="text-blue-600 hover:underline">Login</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Manage Posts</h1>
            <Link href="/admin" className="text-sm text-gray-600 hover:text-gray-800">
              ← Back to Dashboard
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => { resetForm(); setShowForm(!showForm); }}
              className="btn btn-primary"
            >
              {showForm ? 'Cancel' : '+ New Post'}
            </button>
            <button
              onClick={() => signOut({ callbackUrl: '/admin/login' })}
              className="text-sm text-red-600 hover:text-red-800"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {showForm && (
          <div className="card p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">
              {editingPost ? 'Edit Post' : 'Create New Post'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input
                  type="text"
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="input"
                  required
                />
              </div>

              {/* ★追加: タグの入力欄 */}
              <div>
                <label htmlFor="tags" className="block text-sm font-medium text-gray-700 mb-1">
                  Tags (カンマ区切りで入力)
                </label>
                <input
                  type="text"
                  id="tags"
                  value={formData.tagsInput}
                  onChange={(e) => setFormData({ ...formData, tagsInput: e.target.value })}
                  className="input"
                  placeholder="Next.js, React, 開発"
                />
              </div>

              <div>
                <label htmlFor="excerpt" className="block text-sm font-medium text-gray-700 mb-1">Excerpt</label>
                <textarea
                  id="excerpt"
                  value={formData.excerpt}
                  onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                  className="input"
                  rows={2}
                />
              </div>

              <div>
                <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-1">Content</label>
                <TiptapEditor
                  content={formData.content}
                  onChange={(content) => setFormData({ ...formData, content })}
                  placeholder="Write your post content..."
                />
              </div>

              <div>
                <label htmlFor="coverImage" className="block text-sm font-medium text-gray-700 mb-1">Cover Image URL</label>
                <input
                  type="url"
                  id="coverImage"
                  value={formData.coverImage}
                  onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
                  className="input"
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              <div className="flex gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.published}
                    onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                    className="rounded border-gray-300"
                  />
                  <span className="text-sm text-gray-700">Published</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                    className="rounded border-gray-300"
                  />
                  <span className="text-sm text-gray-700">Featured</span>
                </label>
              </div>

              <div className="flex gap-2 pt-4">
                <button type="submit" className="btn btn-primary">
                  {editingPost ? 'Update Post' : 'Create Post'}
                </button>
                <button
                  type="button"
                  onClick={() => { resetForm(); setShowForm(false); }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {!showForm && (
          <>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-semibold text-gray-800">All Posts</h2>
              <span className="text-sm text-gray-600">{posts.length} posts</span>
            </div>

            {loading ? (
              <div className="flex justify-center py-12">
                <div className="spinner"></div>
              </div>
            ) : posts.length === 0 ? (
              <div className="card p-12 text-center">
                <p className="text-gray-600 mb-4">No posts yet</p>
                <button onClick={() => setShowForm(true)} className="btn btn-primary">
                  Create your first post
                </button>
              </div>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Tags</th> 
                      <th>Status</th>
                      <th>Author</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {posts.map((post) => (
                      <tr key={post.id}>
                        <td>
                          <div className="font-medium text-gray-900">{post.title}</div>
                          {post.slug && <div className="text-xs text-gray-500">/{post.slug}</div>}
                        </td>
                        {/* ★追加: タグを一覧に表示 */}
                        <td>
                          <div className="flex flex-wrap gap-1">
                            {post.tags?.map(tag => (
                              <span key={tag.id} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                                {tag.name}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td>
                          <span className={`badge ${post.published ? 'badge-success' : 'badge-warning'}`}>
                            {post.published ? 'Published' : 'Draft'}
                          </span>
                        </td>
                        <td className="text-sm text-gray-600">
                          {post.authorId ? 'Admin' : 'Unknown'}
                        </td>
                        <td>
                          <div className="flex gap-2">
                            <button onClick={() => handleEdit(post)} className="btn btn-sm btn-outline">Edit</button>
                            <button onClick={() => handleDelete(post.id)} className="btn btn-sm btn-danger">Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}