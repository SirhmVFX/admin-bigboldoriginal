'use client';

import { useState } from 'react';
import { Product } from '@/lib/firestore';
import TagInput from './TagInput';
import ImageUpload, { MultiImageUpload } from './ImageUpload';
import RichEditor from './RichEditor';

interface Props {
  initial?: Partial<Product>;
  onSave: (data: Omit<Product, 'id'>) => Promise<void>;
  saving: boolean;
}

const EMPTY: Omit<Product, 'id'> = {
  name: '', price: 0, category: '', subcategory: '',
  images: [], sizes: [], colors: [], description: '',
  longDescription: '',
  details: [], rating: 5, reviews: 0, inStock: true,
  isNew: false, isBestSeller: false, tags: [],
};

export default function ProductForm({ initial = {}, onSave, saving }: Props) {
  const [form, setForm] = useState<Omit<Product, 'id'>>({ ...EMPTY, ...initial });

  const set = (key: keyof typeof form, val: unknown) =>
    setForm(f => ({ ...f, [key]: val }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave(form);
  };

  // Main image is first in the images array
  const mainImage = form.images[0] ?? '';
  const galleryImages = form.images.slice(1);

  const handleMainImageChange = (url: string) => {
    if (url) {
      set('images', [url, ...galleryImages]);
    } else {
      set('images', galleryImages);
    }
  };

  const handleGalleryChange = (urls: string[]) => {
    set('images', mainImage ? [mainImage, ...urls] : urls);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-grid">
        {/* Name */}
        <div className="form-group form-full">
          <label className="form-label">Product Name *</label>
          <input className="adm-input" required value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. BIGBOLD Classic Tee" />
        </div>

        {/* Category */}
        <div className="form-group">
          <label className="form-label">Category *</label>
          <input className="adm-input" required value={form.category} onChange={e => set('category', e.target.value)} placeholder="Tops, Bottoms, Accessories..." />
        </div>

        {/* Subcategory */}
        <div className="form-group">
          <label className="form-label">Subcategory</label>
          <input className="adm-input" value={form.subcategory || ''} onChange={e => set('subcategory', e.target.value)} placeholder="T-Shirts, Hoodies..." />
        </div>

        {/* Price */}
        <div className="form-group">
          <label className="form-label">Price (₦) *</label>
          <input className="adm-input" type="number" required min={0} value={form.price} onChange={e => set('price', Number(e.target.value))} />
        </div>

        {/* Original Price */}
        <div className="form-group">
          <label className="form-label">Original Price (₦) — for sale</label>
          <input className="adm-input" type="number" min={0} value={form.originalPrice || ''} onChange={e => set('originalPrice', e.target.value ? Number(e.target.value) : undefined)} placeholder="Leave blank if not on sale" />
        </div>

        {/* Rating */}
        <div className="form-group">
          <label className="form-label">Rating (0–5)</label>
          <input className="adm-input" type="number" min={0} max={5} step={0.1} value={form.rating} onChange={e => set('rating', Number(e.target.value))} />
        </div>

        {/* Reviews */}
        <div className="form-group">
          <label className="form-label">Review Count</label>
          <input className="adm-input" type="number" min={0} value={form.reviews} onChange={e => set('reviews', Number(e.target.value))} />
        </div>

        {/* Description */}
        <div className="form-group form-full">
          <label className="form-label">Short Description *</label>
          <textarea className="adm-input" required rows={3} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Product description..." />
        </div>

        {/* Long Description (Rich Editor) */}
        <div className="form-group form-full">
          <label className="form-label">Long Description (Rich Content)</label>
          <RichEditor
            value={form.longDescription ?? ''}
            onChange={html => set('longDescription', html)}
            placeholder="Detailed product description with formatting..."
            minHeight={200}
            folder="products/content"
          />
        </div>

        {/* Main Image */}
        <div className="form-group form-full">
          <label className="form-label">Main Product Image</label>
          <ImageUpload
            value={mainImage}
            onChange={handleMainImageChange}
            folder="products"
          />
        </div>

        {/* Gallery */}
        <div className="form-group form-full">
          <label className="form-label">Gallery Images (up to 8)</label>
          <MultiImageUpload
            values={galleryImages}
            onChange={handleGalleryChange}
            folder="products/gallery"
            max={8}
          />
        </div>

        {/* Sizes */}
        <div className="form-group">
          <label className="form-label">Sizes</label>
          <TagInput values={form.sizes} onChange={v => set('sizes', v)} placeholder="Add size, press Enter (XS, S, M...)" />
        </div>

        {/* Colors */}
        <div className="form-group">
          <label className="form-label">Colors</label>
          <TagInput values={form.colors} onChange={v => set('colors', v)} placeholder="Add color, press Enter" />
        </div>

        {/* Details */}
        <div className="form-group form-full">
          <label className="form-label">Product Details (bullet points)</label>
          <TagInput values={form.details} onChange={v => set('details', v)} placeholder="Add detail, press Enter" />
        </div>

        {/* Tags */}
        <div className="form-group form-full">
          <label className="form-label">Tags</label>
          <TagInput values={form.tags} onChange={v => set('tags', v)} placeholder="Add tag, press Enter" />
        </div>

        {/* Flags */}
        <div className="form-group form-full">
          <label className="form-label">Flags</label>
          <div style={{ display: 'flex', gap: 24, marginTop: 4 }}>
            {[
              { key: 'inStock',      label: 'In Stock' },
              { key: 'isNew',        label: 'New Arrival' },
              { key: 'isBestSeller', label: 'Best Seller' },
            ].map(flag => (
              <label key={flag.key} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13, color: 'var(--fg2)' }}>
                <input
                  type="checkbox"
                  checked={!!form[flag.key as keyof typeof form]}
                  onChange={e => set(flag.key as keyof typeof form, e.target.checked)}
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
          {saving ? 'Saving...' : 'Save Product'}
        </button>
      </div>
    </form>
  );
}
