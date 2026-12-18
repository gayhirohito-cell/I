'use client';

import { useEffect, useState } from 'react';
import { signOut, useSession } from 'next-auth/react';
import Link from 'next/link';

interface Comment {
  id: string;
  content: string;
  status: 'PENDING' | 'APPROVED' | 'SPAM' | 'REJECTED';
  postId: string;
  authorName?: string;
  authorEmail?: string;
  authorIp?: string;
  createdAt: string;
  post?: {
    title: string;
  };
}

export default function CommentsPage() {
  const { data: session, status } = useSession();
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'PENDING' | 'APPROVED' | 'SPAM'>('all');

  useEffect(() => {
    if (status === 'authenticated') {
      fetchComments();
    }
  }, [status, filter]);

  async function fetchComments() {
    try {
      const url = filter === 'all' 
        ? '/api/admin/comments' 
        : `/api/admin/comments?status=${filter}`;
      
      const res = await fetch(url);
      const data = await res.json();
      setComments(data.data || []);
    } catch (error) {
      console.error('Error fetching comments:', error);
    } finally {
      setLoading(false);
    }
  }

  async function updateCommentStatus(id: string, status: Comment['status']) {
    try {
      const res = await fetch(`/api/admin/comments/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      if (res.ok) {
        await fetchComments();
      } else {
        alert('Failed to update comment status');
      }
    } catch (error) {
      console.error('Error updating comment:', error);
      alert('Failed to update comment');
    }
  }

  async function banIp(ip: string) {
    if (!ip || !confirm(`Ban IP address ${ip}?`)) return;

    try {
      const res = await fetch('/api/admin/ban', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ipAddress: ip, reason: 'Spam comments' }),
      });

      if (res.ok) {
        alert('IP address banned successfully');
      } else {
        alert('Failed to ban IP');
      }
    } catch (error) {
      console.error('Error banning IP:', error);
      alert('Failed to ban IP');
    }
  }

  async function deleteComment(id: string) {
    if (!confirm('Are you sure you want to delete this comment?')) return;

    try {
      const res = await fetch(`/api/admin/comments/${id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        await fetchComments();
      } else {
        alert('Failed to delete comment');
      }
    } catch (error) {
      console.error('Error deleting comment:', error);
      alert('Failed to delete comment');
    }
  }

  if (status === 'loading') {
    return <div className="p-8">Loading...</div>;
  }

  if (!session || !['ADMIN', 'EDITOR'].includes(session.user?.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Unauthorized</h1>
          <p className="mb-4">You need admin or editor privileges to access this page</p>
          <Link href="/admin/login" className="text-blue-600 hover:underline">
            Login
          </Link>
        </div>
      </div>
    );
  }

  const filteredComments = filter === 'all'
    ? comments
    : comments.filter(c => c.status === filter);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Moderate Comments</h1>
            <Link href="/admin" className="text-sm text-gray-600 hover:text-gray-800">
              ← Back to Dashboard
            </Link>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: '/admin/login' })}
            className="text-sm text-red-600 hover:text-red-800"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Filter tabs */}
        <div className="flex gap-2 mb-6 border-b">
          {(['all', 'PENDING', 'APPROVED', 'SPAM'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 text-sm font-medium transition ${
                filter === f
                  ? 'border-b-2 border-primary text-primary'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              {f === 'all' ? 'All' : f.charAt(0) + f.slice(1).toLowerCase()}
              {f === 'PENDING' && (
                <span className="ml-2 badge badge-warning">
                  {comments.filter(c => c.status === 'PENDING').length}
                </span>
              )}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="spinner"></div>
          </div>
        ) : filteredComments.length === 0 ? (
          <div className="card p-12 text-center">
            <p className="text-gray-600">No comments found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredComments.map((comment) => (
              <div key={comment.id} className="card p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <div className="font-medium text-gray-900">
                      {comment.authorName || 'Anonymous'}
                      {comment.authorEmail && (
                        <span className="text-sm text-gray-500 ml-2">
                          ({comment.authorEmail})
                        </span>
                      )}
                    </div>
                    <div className="text-sm text-gray-500">
                      on &quot;{comment.post?.title}&quot;
                      <span className="mx-2">•</span>
                      {new Date(comment.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <span className={`badge ${
                    comment.status === 'APPROVED' ? 'badge-success' :
                    comment.status === 'SPAM' ? 'badge-danger' :
                    comment.status === 'REJECTED' ? 'badge-danger' :
                    'badge-warning'
                  }`}>
                    {comment.status}
                  </span>
                </div>

                <div className="bg-gray-50 p-3 rounded mb-4">
                  <p className="text-gray-800 whitespace-pre-wrap">{comment.content}</p>
                </div>

                {comment.authorIp && (
                  <div className="text-xs text-gray-500 mb-3">
                    IP: {comment.authorIp}
                  </div>
                )}

                <div className="flex gap-2 flex-wrap">
                  {comment.status === 'PENDING' && (
                    <>
                      <button
                        onClick={() => updateCommentStatus(comment.id, 'APPROVED')}
                        className="btn btn-sm btn-primary"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => updateCommentStatus(comment.id, 'SPAM')}
                        className="btn btn-sm btn-danger"
                      >
                        Mark as Spam
                      </button>
                      <button
                        onClick={() => updateCommentStatus(comment.id, 'REJECTED')}
                        className="btn btn-sm btn-secondary"
                      >
                        Reject
                      </button>
                    </>
                  )}

                  {comment.status === 'APPROVED' && (
                    <>
                      <button
                        onClick={() => updateCommentStatus(comment.id, 'PENDING')}
                        className="btn btn-sm btn-secondary"
                      >
                        Unapprove
                      </button>
                      <button
                        onClick={() => updateCommentStatus(comment.id, 'SPAM')}
                        className="btn btn-sm btn-danger"
                      >
                        Mark as Spam
                      </button>
                    </>
                  )}

                  {comment.authorIp && (
                    <button
                      onClick={() => banIp(comment.authorIp!)}
                      className="btn btn-sm btn-outline"
                      title="Ban this IP address"
                    >
                      🚫 Ban IP
                    </button>
                  )}

                  <button
                    onClick={() => deleteComment(comment.id)}
                    className="btn btn-sm btn-danger"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
