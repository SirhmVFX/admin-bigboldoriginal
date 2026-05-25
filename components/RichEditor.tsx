'use client';

import { useRef, useEffect, useCallback, ChangeEvent } from 'react';
import { ref as storageRef, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { storage } from '@/lib/firebase';

interface RichEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: number;
  folder?: string;
}

const ACCEPTED_IMAGE_TYPES = 'image/jpeg,image/png,image/webp,image/gif,image/svg+xml,image/avif';

function generateFileName(file: File): string {
  const ext = file.name.split('.').pop() ?? 'jpg';
  return `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
}

type ToolbarAction =
  | { type: 'exec'; cmd: string; value?: string }
  | { type: 'heading'; tag: string }
  | { type: 'link' }
  | { type: 'image' }
  | { type: 'hr' }
  | { type: 'clear' };

const TOOLBAR: { label: string; title: string; action: ToolbarAction }[][] = [
  [
    { label: 'B',  title: 'Bold',          action: { type: 'exec', cmd: 'bold' } },
    { label: 'I',  title: 'Italic',        action: { type: 'exec', cmd: 'italic' } },
    { label: 'U',  title: 'Underline',     action: { type: 'exec', cmd: 'underline' } },
    { label: 'S',  title: 'Strikethrough', action: { type: 'exec', cmd: 'strikeThrough' } },
  ],
  [
    { label: 'H1', title: 'Heading 1', action: { type: 'heading', tag: 'h1' } },
    { label: 'H2', title: 'Heading 2', action: { type: 'heading', tag: 'h2' } },
    { label: 'H3', title: 'Heading 3', action: { type: 'heading', tag: 'h3' } },
  ],
  [
    { label: '≡',  title: 'Bullet List',   action: { type: 'exec', cmd: 'insertUnorderedList' } },
    { label: '1.', title: 'Numbered List', action: { type: 'exec', cmd: 'insertOrderedList' } },
    { label: '❝',  title: 'Blockquote',    action: { type: 'heading', tag: 'blockquote' } },
    { label: '<>', title: 'Code Block',    action: { type: 'heading', tag: 'pre' } },
  ],
  [
    { label: '⬅', title: 'Align Left',   action: { type: 'exec', cmd: 'justifyLeft' } },
    { label: '⬛', title: 'Align Center', action: { type: 'exec', cmd: 'justifyCenter' } },
    { label: '➡', title: 'Align Right',  action: { type: 'exec', cmd: 'justifyRight' } },
  ],
  [
    { label: '🔗', title: 'Insert Link',  action: { type: 'link' } },
    { label: '🖼', title: 'Insert Image', action: { type: 'image' } },
    { label: '—',  title: 'Horizontal Rule', action: { type: 'hr' } },
  ],
  [
    { label: '↩', title: 'Undo', action: { type: 'exec', cmd: 'undo' } },
    { label: '↪', title: 'Redo', action: { type: 'exec', cmd: 'redo' } },
    { label: '✕', title: 'Clear Formatting', action: { type: 'clear' } },
  ],
];

export default function RichEditor({ value, onChange, placeholder = 'Start writing...', minHeight = 300, folder = 'blog/images' }: RichEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const isInternalUpdate = useRef(false);

  // Sync value → editor (only on mount or external change)
  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (el.innerHTML !== value) {
      isInternalUpdate.current = true;
      el.innerHTML = value;
      isInternalUpdate.current = false;
    }
  }, [value]);

  const saveRange = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
    }
  };

  const restoreRange = () => {
    const sel = window.getSelection();
    if (sel && savedRangeRef.current) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
    }
  };

  const exec = useCallback((cmd: string, value?: string) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, value);
    onChange(editorRef.current?.innerHTML ?? '');
  }, [onChange]);

  const handleAction = useCallback((action: ToolbarAction) => {
    const el = editorRef.current;
    if (!el) return;

    el.focus();

    switch (action.type) {
      case 'exec':
        exec(action.cmd, action.value);
        break;

      case 'heading': {
        const tag = action.tag;
        if (tag === 'blockquote' || tag === 'pre') {
          document.execCommand('formatBlock', false, tag);
        } else {
          document.execCommand('formatBlock', false, tag);
        }
        onChange(el.innerHTML);
        break;
      }

      case 'link': {
        const url = window.prompt('Enter URL:');
        if (url) exec('createLink', url);
        break;
      }

      case 'image':
        saveRange();
        imageInputRef.current?.click();
        break;

      case 'hr':
        exec('insertHorizontalRule');
        break;

      case 'clear':
        exec('removeFormat');
        document.execCommand('formatBlock', false, 'p');
        onChange(el.innerHTML);
        break;
    }
  }, [exec, onChange]);

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    const path = `${folder}/${generateFileName(file)}`;
    const fileRef = storageRef(storage, path);
    const task = uploadBytesResumable(fileRef, file);

    task.on('state_changed', null, null, async () => {
      const url = await getDownloadURL(task.snapshot.ref);
      restoreRange();
      editorRef.current?.focus();
      exec('insertImage', url);
    });
  };

  const handleInput = () => {
    if (!isInternalUpdate.current) {
      onChange(editorRef.current?.innerHTML ?? '');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      exec('insertHTML', '&nbsp;&nbsp;&nbsp;&nbsp;');
    }
  };

  return (
    <div style={{ border: '1px solid var(--border2)', borderRadius: 4, overflow: 'hidden', background: 'var(--bg3)' }}>
      {/* Toolbar */}
      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: 2, padding: '8px 10px',
        borderBottom: '1px solid var(--border2)', background: 'var(--bg2)',
      }}>
        {TOOLBAR.map((group, gi) => (
          <div key={gi} style={{ display: 'flex', gap: 2, marginRight: 6 }}>
            {group.map(btn => (
              <button
                key={btn.title}
                type="button"
                title={btn.title}
                onMouseDown={e => { e.preventDefault(); handleAction(btn.action); }}
                style={{
                  padding: '4px 8px',
                  background: 'transparent',
                  border: '1px solid transparent',
                  color: 'var(--fg2)',
                  cursor: 'pointer',
                  fontSize: 12,
                  fontWeight: 700,
                  borderRadius: 3,
                  minWidth: 28,
                  transition: 'all 0.15s',
                  fontFamily: 'inherit',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = 'var(--bg3)';
                  e.currentTarget.style.borderColor = 'var(--border2)';
                  e.currentTarget.style.color = 'var(--fg)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.borderColor = 'transparent';
                  e.currentTarget.style.color = 'var(--fg2)';
                }}
              >
                {btn.label}
              </button>
            ))}
            {gi < TOOLBAR.length - 1 && (
              <div style={{ width: 1, background: 'var(--border)', margin: '2px 4px' }} />
            )}
          </div>
        ))}
      </div>

      {/* Editor area */}
      <div style={{ position: 'relative' }}>
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={handleInput}
          onKeyDown={handleKeyDown}
          style={{
            minHeight,
            padding: '16px',
            outline: 'none',
            color: 'var(--fg)',
            fontSize: 14,
            lineHeight: 1.8,
            fontFamily: 'inherit',
          }}
        />
        {!value && (
          <div
            style={{
              position: 'absolute', top: 16, left: 16,
              color: 'var(--subtle)', fontSize: 14,
              pointerEvents: 'none', userSelect: 'none',
            }}
          >
            {placeholder}
          </div>
        )}
      </div>

      <input
        ref={imageInputRef}
        type="file"
        accept={ACCEPTED_IMAGE_TYPES}
        style={{ display: 'none' }}
        onChange={handleImageUpload}
      />

      {/* Editor styles */}
      <style>{`
        [contenteditable] h1 { font-size: 2em; font-weight: 900; margin: 0.5em 0; }
        [contenteditable] h2 { font-size: 1.5em; font-weight: 800; margin: 0.5em 0; }
        [contenteditable] h3 { font-size: 1.2em; font-weight: 700; margin: 0.5em 0; }
        [contenteditable] p  { margin: 0.5em 0; }
        [contenteditable] ul, [contenteditable] ol { padding-left: 1.5em; margin: 0.5em 0; }
        [contenteditable] blockquote { border-left: 3px solid var(--border2); padding-left: 1em; color: var(--muted); margin: 0.5em 0; font-style: italic; }
        [contenteditable] pre { background: var(--bg); padding: 12px; border-radius: 4px; font-family: monospace; font-size: 13px; overflow-x: auto; margin: 0.5em 0; }
        [contenteditable] a { color: var(--blue); text-decoration: underline; }
        [contenteditable] img { max-width: 100%; height: auto; display: block; margin: 8px 0; border-radius: 3px; }
        [contenteditable] hr { border: none; border-top: 1px solid var(--border2); margin: 1em 0; }
      `}</style>
    </div>
  );
}
