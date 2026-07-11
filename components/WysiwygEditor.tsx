'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import ImageExtension from '@tiptap/extension-image';
import LinkExtension from '@tiptap/extension-link';
import { uploadToCloudinary } from '@/lib/cloudinary';
import { useRef, useState } from 'react';

interface Props {
    content: string;
    onChange: (html: string) => void;
    placeholder?: string;
}

export default function WysiwygEditor({ content, onChange, placeholder = 'Start writing…' }: Props) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [uploading, setUploading] = useState(false);

    const editor = useEditor({
        extensions: [
            StarterKit,
            ImageExtension,
            LinkExtension.configure({ openOnClick: false }),
        ],
        content,
        onUpdate({ editor }) {
            onChange(editor.getHTML());
        },
        editorProps: {
            attributes: { class: 'wysiwyg-content' },
        },
        immediatelyRender: false,
    });

    if (!editor) return null;

    const setLink = () => {
        const url = window.prompt('Enter URL:');
        if (!url) return;
        editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
    };

    async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file || !editor) return;
        setUploading(true);
        try {
            const url = await uploadToCloudinary(file);
            editor.chain().focus().setImage({ src: url }).run();
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Image upload failed.');
        } finally {
            setUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    }

    const ToolBtn = ({
        onClick,
        active,
        title,
        children,
    }: {
        onClick: () => void;
        active?: boolean;
        title: string;
        children: React.ReactNode;
    }) => (
        <button
            type="button"
            onClick={onClick}
            title={title}
            style={{
                padding: '4px 8px',
                fontSize: '0.8rem',
                fontWeight: 600,
                border: '1px solid var(--border2)',
                background: active ? 'var(--fg)' : 'var(--bg3)',
                color: active ? 'var(--bg)' : 'var(--fg2)',
                cursor: 'pointer',
                minWidth: 28,
                transition: 'all 0.15s',
            }}
        >
            {children}
        </button>
    );

    return (
        <div style={{ border: '1px solid var(--border2)', background: 'var(--bg2)' }}>
            {/* Toolbar */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, padding: '8px 12px', borderBottom: '1px solid var(--border2)', background: 'var(--bg3)' }}>
                <ToolBtn onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive('bold')} title="Bold"><strong>B</strong></ToolBtn>
                <ToolBtn onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive('italic')} title="Italic"><em>I</em></ToolBtn>
                <ToolBtn onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive('strike')} title="Strike"><s>S</s></ToolBtn>
                <ToolBtn onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} active={editor.isActive('heading', { level: 1 })} title="Heading 1">H1</ToolBtn>
                <ToolBtn onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive('heading', { level: 2 })} title="Heading 2">H2</ToolBtn>
                <ToolBtn onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={editor.isActive('heading', { level: 3 })} title="Heading 3">H3</ToolBtn>
                <ToolBtn onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive('bulletList')} title="Bullet List">• List</ToolBtn>
                <ToolBtn onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive('orderedList')} title="Numbered List">1. List</ToolBtn>
                <ToolBtn onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive('blockquote')} title="Blockquote">"</ToolBtn>
                <ToolBtn onClick={setLink} active={editor.isActive('link')} title="Add Link">Link</ToolBtn>
                <ToolBtn
                    onClick={() => { if (!fileInputRef.current) return; fileInputRef.current.click(); }}
                    title="Insert Image"
                >
                    {uploading ? '…' : 'Img'}
                </ToolBtn>
                <ToolBtn onClick={() => editor.chain().focus().undo().run()} title="Undo">↩</ToolBtn>
                <ToolBtn onClick={() => editor.chain().focus().redo().run()} title="Redo">↪</ToolBtn>
            </div>
            {/* Content */}
            <div style={{ padding: 16, minHeight: 240, fontSize: '0.9rem', lineHeight: 1.7, color: 'var(--fg)' }}>
                <EditorContent editor={editor} />
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageUpload} />
            <style>{`
                .wysiwyg-content { outline: none; min-height: 200px; }
                .wysiwyg-content h1 { font-size: 1.6em; font-weight: 800; margin: 12px 0 8px; color: var(--fg); }
                .wysiwyg-content h2 { font-size: 1.3em; font-weight: 700; margin: 10px 0 6px; color: var(--fg); }
                .wysiwyg-content h3 { font-size: 1.1em; font-weight: 600; margin: 8px 0 4px; color: var(--fg); }
                .wysiwyg-content p { margin: 6px 0; color: var(--fg2); }
                .wysiwyg-content ul, .wysiwyg-content ol { padding-left: 24px; margin: 6px 0; }
                .wysiwyg-content blockquote { border-left: 3px solid var(--fg); padding-left: 12px; color: var(--muted); margin: 8px 0; }
                .wysiwyg-content strong { font-weight: 700; }
                .wysiwyg-content em { font-style: italic; }
                .wysiwyg-content a { color: var(--blue); text-decoration: underline; }
                .wysiwyg-content img { max-width: 100%; margin: 8px 0; }
                .wysiwyg-content p.is-editor-empty:first-child::before {
                    color: var(--subtle);
                    content: attr(data-placeholder);
                    float: left;
                    height: 0;
                    pointer-events: none;
                }
            `}</style>
        </div>
    );
}
