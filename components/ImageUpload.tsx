'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { uploadToCloudinary } from '@/lib/cloudinary';

interface Props {
  value: string;
  onChange: (url: string) => void;
  label?: string;
}

export default function ImageUpload({ value, onChange, label = 'Image' }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const url = await uploadToCloudinary(file);
      onChange(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  return (
    <div className="form-group">
      <label className="form-label">{label}</label>
      {value ? (
        <div style={{ position: 'relative', display: 'inline-block', border: '1px solid var(--border2)' }}>
          <Image
            src={value}
            alt="Uploaded"
            width={320}
            height={200}
            style={{ display: 'block', width: '100%', maxWidth: 320, height: 160, objectFit: 'cover' }}
          />
          <button
            type="button"
            onClick={() => onChange('')}
            style={{
              position: 'absolute', top: 6, right: 6,
              background: 'rgba(0,0,0,0.7)', color: '#fff',
              border: 'none', cursor: 'pointer',
              width: 24, height: 24, fontSize: 14,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
            title="Remove image"
          >
            ×
          </button>
        </div>
      ) : (
        <div
          onClick={() => inputRef.current?.click()}
          style={{
            border: '1px dashed var(--border2)',
            padding: '32px 24px',
            textAlign: 'center',
            cursor: 'pointer',
            background: 'var(--bg3)',
            transition: 'border-color 0.2s',
          }}
          onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--fg)')}
          onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border2)')}
        >
          <div style={{ fontSize: 24, marginBottom: 8, color: 'var(--muted)' }}>↑</div>
          <p style={{ fontSize: 13, color: 'var(--muted)' }}>Click to upload image</p>
          <p style={{ fontSize: 11, color: 'var(--subtle)', marginTop: 4 }}>Max 8 MB</p>
        </div>
      )}
      {uploading && <p style={{ fontSize: 12, color: 'var(--green)', marginTop: 4 }}>Uploading…</p>}
      {error && <p style={{ fontSize: 12, color: 'var(--red)', marginTop: 4 }}>{error}</p>}
      {/* Also allow pasting a URL directly */}
      <input
        type="url"
        value={value}
        onChange={e => onChange(e.target.value)}
        className="adm-input"
        style={{ marginTop: 8, fontSize: 12 }}
        placeholder="Or paste image URL"
      />
      <input ref={inputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFile} />
    </div>
  );
}
