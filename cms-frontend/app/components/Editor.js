"use client"
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'

export default function Editor({ value, onChange }) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: value,
    immediatelyRender: false, // <--- ADD THIS LINE TO FIX THE ERROR
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  if (!editor) return null;

  return (
    <div className="border rounded-lg p-3 bg-white text-black">
      <div className="flex gap-2 mb-2 border-b pb-2">
        <button type="button" onClick={() => editor.chain().focus().toggleBold().run()} className="font-bold px-3 py-1 border rounded hover:bg-gray-100">B</button>
        <button type="button" onClick={() => editor.chain().focus().toggleItalic().run()} className="italic px-3 py-1 border rounded hover:bg-gray-100">I</button>
      </div>
      <EditorContent editor={editor} className="min-h-[150px] outline-none" />
    </div>
  );
}