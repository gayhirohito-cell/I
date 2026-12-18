'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import { useState, useRef } from 'react';

interface TiptapEditorProps {
  content: string;
  onChange: (content: string) => void;
  placeholder?: string;
}

export function TiptapEditor({ content, onChange, placeholder }: TiptapEditorProps) {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Image.configure({ 
        inline: true,
        allowBase64: true,
      }),
    ],
    content: content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    immediatelyRender: false,
  });

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);
      const formData = new FormData();
      formData.append('file', file);
      
      // ⚠️ ここを変更！ 取得した Upload Preset を入力してください
      formData.append('upload_preset', 'iekei114514'); 

      // ⚠️ ここを変更！ URLの一部の Cloud Name を書き換えてください
      const cloudName = 'mcyhdvmt';
      const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      
      if (data.secure_url) {
        editor?.chain().focus().setImage({ src: data.secure_url }).run();
      } else {
        console.error('Cloudinary error:', data);
        alert('画像のアップロードに失敗しました。');
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('通信エラーが発生しました。');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = ''; 
    }
  };

  if (!editor) return null;

  return (
    <div className="border border-gray-300 rounded-lg overflow-hidden bg-white">
       {/* ツールバー（ボタン群） */}
       <div className="bg-gray-50 border-b p-2 flex gap-1 flex-wrap items-center">
          
          {/* 見出し（H1〜H3） */}
          <button 
            type="button" 
            onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} 
            className={`px-2 py-1 rounded text-sm font-bold ${editor.isActive('heading', { level: 1 }) ? 'bg-gray-300 text-black' : 'text-gray-700 hover:bg-gray-200'}`}
          >
            H1
          </button>
          <button 
            type="button" 
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} 
            className={`px-2 py-1 rounded text-sm font-bold ${editor.isActive('heading', { level: 2 }) ? 'bg-gray-300 text-black' : 'text-gray-700 hover:bg-gray-200'}`}
          >
            H2
          </button>
          <button 
            type="button" 
            onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} 
            className={`px-2 py-1 rounded text-sm font-bold ${editor.isActive('heading', { level: 3 }) ? 'bg-gray-300 text-black' : 'text-gray-700 hover:bg-gray-200'}`}
          >
            H3
          </button>

          <div className="w-px h-5 bg-gray-300 mx-1"></div>

          {/* 文字の装飾 */}
          <button 
            type="button" 
            onClick={() => editor.chain().focus().toggleBold().run()} 
            className={`px-2 py-1 rounded text-sm font-bold ${editor.isActive('bold') ? 'bg-gray-300 text-black' : 'text-gray-700 hover:bg-gray-200'}`}
          >
            B
          </button>
          <button 
            type="button" 
            onClick={() => editor.chain().focus().toggleItalic().run()} 
            className={`px-2 py-1 rounded text-sm italic ${editor.isActive('italic') ? 'bg-gray-300 text-black' : 'text-gray-700 hover:bg-gray-200'}`}
          >
            I
          </button>
          <button 
            type="button" 
            onClick={() => editor.chain().focus().toggleStrike().run()} 
            className={`px-2 py-1 rounded text-sm line-through ${editor.isActive('strike') ? 'bg-gray-300 text-black' : 'text-gray-700 hover:bg-gray-200'}`}
          >
            S
          </button>

          <div className="w-px h-5 bg-gray-300 mx-1"></div>

          {/* リストと引用とコードブロック */}
          <button 
            type="button" 
            onClick={() => editor.chain().focus().toggleBulletList().run()} 
            className={`px-2 py-1 rounded text-sm ${editor.isActive('bulletList') ? 'bg-gray-300 text-black' : 'text-gray-700 hover:bg-gray-200'}`}
          >
            • List
          </button>
          <button 
            type="button" 
            onClick={() => editor.chain().focus().toggleOrderedList().run()} 
            className={`px-2 py-1 rounded text-sm ${editor.isActive('orderedList') ? 'bg-gray-300 text-black' : 'text-gray-700 hover:bg-gray-200'}`}
          >
            1. List
          </button>
          <button 
            type="button" 
            onClick={() => editor.chain().focus().toggleBlockquote().run()} 
            className={`px-2 py-1 rounded text-sm font-serif ${editor.isActive('blockquote') ? 'bg-gray-300 text-black' : 'text-gray-700 hover:bg-gray-200'}`}
          >
            "" Quote
          </button>
          <button 
            type="button" 
            onClick={() => editor.chain().focus().toggleCodeBlock().run()} 
            className={`px-2 py-1 rounded text-sm font-mono ${editor.isActive('codeBlock') ? 'bg-gray-300 text-black' : 'text-gray-700 hover:bg-gray-200'}`}
          >
            {'</>'} Code
          </button>

          <div className="w-px h-5 bg-gray-300 mx-1"></div>

          {/* 画像アップロードボタン */}
          <button 
            type="button" 
            onClick={() => fileInputRef.current?.click()} 
            disabled={isUploading}
            className="px-3 py-1 rounded text-sm font-medium text-blue-600 hover:bg-blue-100 disabled:opacity-50 transition-colors flex items-center gap-1"
          >
            {isUploading ? '⏳ Uploading...' : '🖼️ Image'}
          </button>
          
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImageUpload} 
            accept="image/*" 
            className="hidden" 
          />
       </div>
       
       <EditorContent 
         editor={editor} 
         className="p-4 min-h-[300px] prose max-w-none focus:outline-none" 
       />
    </div>
  );
}