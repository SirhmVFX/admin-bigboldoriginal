'use client';

import { useRef, useState, DragEvent, ChangeEvent } from 'react';
import { ref as storageRef, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from '@/lib/firebase';

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml', 'image/avif'];
const MAX_SIZE_MB = 8;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;

function generateFileName(file: File): string {
  const ext = file.name.split('.').pop() ?? 'jpg';
  return `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
}

async function deleteFromStorage(url: string) {
  try {
    const fileRef = storageRef(storage, url);
    await deleteObject(fileRef);
  } catch {
    // Ignore errors when deleting (file may not exist)
  }
}

interface ImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  label?: string;
}

export default function ImageUpload({ value, onChange, folder = 'uploads', label }: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const upload = (file: File) => {
    setError(null);

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError('Unsupported file type. Use JPG, PNG, WebP, GIF, SVG, or AVIF.');
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setError(`File too large. Maximum size is ${MAX_SIZE_MB}MB.`);
      return;
    }

    const path = `${folder}/${generateFileName(file)}`;
    const fileRef = storageRef(storage, path);
    const task = uploadBytesResumable(fileRef, file);

    setProgress(0);

    task.on(
      'state_changed',
      snap => setProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100)),
      err => {
        setError(`Upload failed: ${err.message}`);
        setProgress(null);
      },
      async () => {
        const url = await getDownloadURL(task.snapshot.ref);
        // Delete old image if it was from Firebase Storage
        if (value && value.includes('firebasestorage')) {
          await deleteFromStorage(value);
        }
        onChange(url);
        setProgress(null);
      },
    );
  };

  const handleFile = (file: File | undefined) => {
    if (file) upload(file);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    handleFile(e.target.files?.[0]);
    e.target.value = '';
  };

  const handleRemove = async () => {
    if (value && value.includes('firebasestorage')) {
      await deleteFromStorage(value);
    }
    onChange('');
  };

  return (
    <div>
      {label && <div className="form-label" style={{ marginBottom: 6 }}>{label}</div>}

      {value ? (
        <div style={{ position: 'relative', display: 'inline-block' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt="Uploaded"
            style={{ maxWidth: 240, maxHeight: 180, objectFit: 'cover', display: 'block', border: '1px solid var(--border2)', borderRadius: 4 }}
          />
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => inputRef.current?.click()}
            >
              Replace
            </button>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={handleRemove}
            >
              Remove
            </button>
          </div>
          <input ref={inputRef} type="file" accept={ACCEPTED_TYPES.join(',')} style={{ display: 'none' }} onChange={handleChange} />
        </div>
      ) : (
        <div
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          style={{
            border: `2px dashed ${dragging ? 'var(--fg)' : 'var(--border2)'}`,
            borderRadius: 6,
            padding: '32px 24px',
            textAlign: 'center',
            cursor: 'pointer',
            background: dragging ? 'var(--bg3)' : 'var(--bg2)',
            transition: 'all 0.2s',
          }}
        >
          <div style={{ fontSize: 28, marginBottom: 8 }}>↑</div>
          <div style={{ fontSize: 13, color: 'var(--fg2)', marginBottom: 4 }}>
            Drag & drop or <span style={{ color: 'var(--fg)', textDecoration: 'underline' }}>click to upload</span>
          </div>
          <div style={{ fontSize: 11, color: 'var(--muted)' }}>
            JPG, PNG, WebP, GIF, SVG, AVIF · Max {MAX_SIZE_MB}MB
          </div>
          <input ref={inputRef} type="file" accept={ACCEPTED_TYPES.join(',')} style={{ display: 'none' }} onChange={handleChange} />
        </div>
      )}

      {progress !== null && (
        <div style={{ marginTop: 8 }}>
          <div style={{ height: 4, background: 'var(--border2)', borderRadius: 2, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${progress}%`, background: 'var(--fg)', transition: 'width 0.2s' }} />
          </div>
          <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4 }}>Uploading {progress}%...</div>
        </div>
      )}

      {error && (
        <div style={{ marginTop: 6, fontSize: 12, color: 'var(--red)' }}>{error}</div>
      )}
    </div>
  );
}

// ── Multi Image Upload ─────────────────────────────────────────────────────

interface MultiImageUploadProps {
  values: string[];
  onChange: (urls: string[]) => void;
  folder?: string;
  max?: number;
  label?: string;
}

export function MultiImageUpload({ values, onChange, folder = 'uploads', max = 8, label }: MultiImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const upload = (file: File) => {
    setError(null);

    if (values.length >= max) {
      setError(`Maximum ${max} images allowed.`);
      return;
    }
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError('Unsupported file type. Use JPG, PNG, WebP, GIF, SVG, or AVIF.');
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setError(`File too large. Maximum size is ${MAX_SIZE_MB}MB.`);
      return;
    }

    const path = `${folder}/${generateFileName(file)}`;
    const fileRef = storageRef(storage, path);
    const task = uploadBytesResumable(fileRef, file);

    setProgress(0);

    task.on(
      'state_changed',
      snap => setProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100)),
      err => {
        setError(`Upload failed: ${err.message}`);
        setProgress(null);
      },
      async () => {
        const url = await getDownloadURL(task.snapshot.ref);
        onChange([...values, url]);
        setProgress(null);
      },
    );
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) upload(file);
    e.target.value = '';
  };

  const handleRemove = async (idx: number) => {
    const url = values[idx];
    if (url && url.includes('firebasestorage')) {
      await deleteFromStorage(url);
    }
    onChange(values.filter((_, i) => i !== idx));
  };

  return (
    <div>
      {label && <div className="form-label" style={{ marginBottom: 6 }}>{label}</div>}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
        {values.map((url, i) => (
          <div key={i} style={{ position: 'relative', width: 80, height: 80 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', border: '1px solid var(--border2)', borderRadius: 3 }} />
            <button
              type="button"
              onClick={() => handleRemove(i)}
              style={{
                position: 'absolute', top: -6, right: -6,
                width: 18, height: 18, borderRadius: '50%',
                background: 'var(--red)', color: '#fff',
                border: 'none', cursor: 'pointer', fontSize: 11,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                lineHeight: 1,
              }}
            >
              ×
            </button>
          </div>
        ))}

        {values.length < max && (
          <div
            onClick={() => inputRef.current?.click()}
            style={{
              width: 80, height: 80,
              border: '2px dashed var(--border2)',
              borderRadius: 3,
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', color: 'var(--muted)', fontSize: 11,
              gap: 4, transition: 'border-color 0.2s',
            }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--fg)')}
            onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border2)')}
          >
            <span style={{ fontSize: 20 }}>+</span>
            <span>Add</span>
          </div>
        )}
      </div>

      <input ref={inputRef} type="file" accept={ACCEPTED_TYPES.join(',')} style={{ display: 'none' }} onChange={handleChange} />

      {progress !== null && (
        <div style={{ marginTop: 4 }}>
          <div style={{ height: 3, background: 'var(--border2)', borderRadius: 2, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${progress}%`, background: 'var(--fg)', transition: 'width 0.2s' }} />
          </div>
          <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>Uploading {progress}%...</div>
        </div>
      )}

      {error && <div style={{ fontSize: 12, color: 'var(--red)', marginTop: 4 }}>{error}</div>}

      <div style={{ fontSize: 11, color: 'var(--subtle)', marginTop: 4 }}>
        {values.length}/{max} images · JPG, PNG, WebP, GIF, SVG, AVIF · Max {MAX_SIZE_MB}MB each
      </div>
    </div>
  );
}
