'use client';

import { useState } from 'react';
import { BlogPost } from '@/lib/firestore';
import TagInput from './TagInput';
import ImageUpload from './ImageUpload';
import RichEditor from './RichEditor';

interface Props {
  initial?: Partial<BlogPost>;
  onSave: (data: Omit<BlogPost, 'id'>) => Promise<void>;
  saving: boolean;
}

const CATEGORIES = ['Fashion', 'Style Tips', 'Brand Story', 'Behind the Scenes', 'Lookbook', 'News'];

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

const EMPTY: Omit<BlogPost, 'id'> = {
  slug: '',
  title: '',
  excerpt: '',
  content: '',
  coverImage: '',
  category: 'Fashion',
  tags: [],
  author: '',
  authorImage: '',
  readTime: 5,
  isPublished: false,
  isFeatured: false,
  publishedAt: '',
};

export default function BlogPostForm({ initial = {}, onSave, saving }: Props) {
  const [form, setForm] = useState<Omit<BlogPost, 'id'>>({ ...EMPTY, ...initial });
  const [slugManual, setSlugManual] = useState(!!initial.slug);

  const set = <K extends keyof typeof form>(key: K, val: (typeof form)[K]) =>
    setForm(f => ({ ...f, [key]: val }));

  const handleTitleChange = (title: string) => {
    setForm(f => ({
      ...f,
      title,
      slug: slugManual ? f.slug : slugify(title),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave(form);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-grid">
        {/* Title */}
        <div className="form-group form-full">
          <label className="form-label">Title *</label>
          <input
            className="adm-input"
            required
            value={form.title}
            onChange={e => handleTitleChange(e.target.value)}
            placeholder="Post title..."
          />
        </div>

        {/* Slug */}
        <div className="form-group form-full">
          <label className="form-label">Slug *</label>
          <input
            className="adm-input"
            required
            value={form.slug}
            onChange={e => { setSlugManual(true); set('slug', e.target.value); }}
            placeholder="post-url-slug"
          />
          <span style={{ fontSize: 11, color: 'var(--subtle)' }}>Auto-generated from title. Edit to override.</span>
        </div>

        {/* Excerpt */}
        <div className="form-group form-full">
          <label className="form-label">Excerpt *</label>
          <textarea
            className="adm-input"
            required
            rows={2}
            value={form.excerpt}
            onChange={e => set('excerpt', e.target.value)}
            placeholder="Short description shown in listings..."
          />
        </div>

        {/* Cover Image */}
        <div className="form-group form-full">
          <label className="form-label">Cover Image</label>
          <ImageUpload
            value={form.coverImage}
            onChange={url => set('coverImage', url)}
            folder="blog/covers"
          />
        </div>

        {/* Content */}
        <div className="form-group form-full">
          <label className="form-label">Content *</label>
          <RichEditor
            value={form.content}
            onChange={html => set('content', html)}
            placeholder="Write your blog post..."
            minHeight={400}
            folder="blog/images"
          />
        </div>

        {/* Category */}
        <div className="form-group">
          <label className="form-label">Category *</label>
          <select
            className="adm-input"
            value={form.category}
            onChange={e => set('category', e.target.value)}
          >
            {CATEGORIES.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* Read Time */}
        <div className="form-group">
          <label className="form-label">Read Time (minutes)</label>
          <input
            className="adm-input"
            type="number"
            min={1}
            value={form.readTime}
            onChange={e => set('readTime', Number(e.target.value))}
          />
        </div>

        {/* Author */}
        <div className="form-group">
          <label className="form-label">Author Name *</label>
          <input
            className="adm-input"
            required
            value={form.author}
            onChange={e => set('author', e.target.value)}
            placeholder="Author name..."
          />
        </div>

        {/* Publish Date */}
        <div className="form-group">
          <label className="form-label">Publish Date</label>
          <input
            className="adm-input"
            type="date"
            value={form.publishedAt ?? ''}
            onChange={e => set('publishedAt', e.target.value)}
          />
        </div>

        {/* Author Image */}
        <div className="form-group form-full">
          <label className="form-label">Author Image</label>
          <ImageUpload
            value={form.authorImage ?? ''}
            onChange={url => set('authorImage', url)}
            folder="blog/authors"
          />
        </div>

        {/* Tags */}
        <div className="form-group form-full">
          <label className="form-label">Tags</label>
          <TagInput values={form.tags} onChange={v => set('tags', v)} placeholder="Add tag, press Enter" />
        </div>

        {/* Flags */}
        <div className="form-group form-full">
          <label className="form-label">Options</label>
          <div style={{ display: 'flex', gap: 24, marginTop: 4 }}>
            {[
              { key: 'isPublished', label: 'Published' },
              { key: 'isFeatured', label: 'Featured' },
            ].map(flag => (
              <label key={flag.key} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13, color: 'var(--fg2)' }}>
                <input
                  type="checkbox"
                  checked={!!form[flag.key as keyof typeof form]}
                  onChange={e => set(flag.key as keyof typeof form, e.target.checked as never)}
                  style={{ accentColor: 'var(--fg)', width: 15, height: 15 }}
                />
                {flag.label}
              </label>
            ))}
          </div>
        </div>
      </div>

      <div style={{ marginTop: 24, display: 'flex', gap: 10 }}>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Save Post'}
        </button>
      </div>
    </form>
  );
}
