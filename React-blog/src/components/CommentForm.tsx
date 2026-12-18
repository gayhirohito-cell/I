'use client';

import { useState } from 'react';

export default function CommentForm({ postId }: { postId: string }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('loading');

    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postId, authorName: name, authorEmail: email, content }),
      });

      if (res.ok) {
        setStatus('success');
        setName('');
        setEmail('');
        setContent('');
      } else {
        setStatus('error');
      }
    } catch (error) {
      console.error(error);
      setStatus('error');
    }
  }

  // 送信成功時のメッセージ
  if (status === 'success') {
    return (
      <div className="p-4 bg-green-50 border border-green-200 text-green-800 rounded-lg mt-8">
        <p className="font-bold">コメントを送信しました！</p>
        <p className="text-sm">管理者の承認後に公開されます。</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 mt-8 bg-gray-50 p-6 rounded-lg border border-gray-100">
      <h3 className="text-xl font-bold mb-4 text-gray-800">コメントを残す</h3>
      {status === 'error' && (
        <div className="text-red-600 text-sm">エラーが発生しました。もう一度お試しください。</div>
      )}
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">お名前 *</label>
        <input 
          type="text" required value={name} onChange={e => setName(e.target.value)} 
          className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border" 
          placeholder="名無しさん"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">メールアドレス（公開されません）</label>
        <input 
          type="email" value={email} onChange={e => setEmail(e.target.value)} 
          className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border" 
          placeholder="mail@example.com"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">コメント *</label>
        <textarea 
          required rows={4} value={content} onChange={e => setContent(e.target.value)} 
          className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
          placeholder="記事の感想などを書いてください..."
        ></textarea>
      </div>
      
      <button 
        type="submit" disabled={status === 'loading'} 
        className="px-6 py-2 bg-gray-900 text-white font-medium rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-50"
      >
        {status === 'loading' ? '送信中...' : 'コメントを送信'}
      </button>
    </form>
  );
}