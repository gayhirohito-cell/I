'use client';

import { useEffect, useState } from 'react';
import { signOut, useSession } from 'next-auth/react';
import Link from 'next/link';

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const [stats, setStats] = useState({ posts: 0, comments: 0, pendingComments: 0 });

  useEffect(() => {
    if (status === 'authenticated') {
      // Fetch dashboard stats
      fetchStats();
    }
  }, [status]);

  async function fetchStats() {
    try {
      const [postsRes, commentsRes] = await Promise.all([
        fetch('/api/posts?limit=1'),
        fetch('/api/comments?postId=test'), // This will fail but we can get total from a dedicated endpoint
      ]);
      
      // For now, just show placeholder
      setStats({ posts: 0, comments: 0, pendingComments: 0 });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  }

  if (status === 'loading') {
    return <div className="p-8">Loading...</div>;
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Admin Dashboard</h1>
          <p className="mb-4">Please log in to access the admin panel</p>
          <Link href="/admin/login" className="text-blue-600 hover:underline">
            Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">
              Welcome, {session.user?.name || session.user?.email}
            </span>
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-700">Posts</h3>
            <p className="text-3xl font-bold text-blue-600">{stats.posts}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-700">Comments</h3>
            <p className="text-3xl font-bold text-green-600">{stats.comments}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-700">Pending Comments</h3>
            <p className="text-3xl font-bold text-yellow-600">{stats.pendingComments}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link href="/admin/posts" className="bg-white p-6 rounded-lg shadow hover:shadow-md transition">
            <h3 className="text-xl font-semibold text-gray-800 mb-2">Manage Posts</h3>
            <p className="text-gray-600">Create, edit, and publish blog posts</p>
          </Link>
          
          <Link href="/admin/comments" className="bg-white p-6 rounded-lg shadow hover:shadow-md transition">
            <h3 className="text-xl font-semibold text-gray-800 mb-2">Moderate Comments</h3>
            <p className="text-gray-600">Review and approve comments</p>
          </Link>
          
          <Link href="/admin/ban" className="bg-white p-6 rounded-lg shadow hover:shadow-md transition">
            <h3 className="text-xl font-semibold text-gray-800 mb-2">Ban Management</h3>
            <p className="text-gray-600">Manage banned IP addresses</p>
          </Link>
          
          <Link href="/admin/settings" className="bg-white p-6 rounded-lg shadow hover:shadow-md transition">
            <h3 className="text-xl font-semibold text-gray-800 mb-2">Settings</h3>
            <p className="text-gray-600">Configure your blog settings</p>
          </Link>
        </div>
      </main>
    </div>
  );
}
