'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { blogApi, BlogPost } from '@/lib/firestore';
import { useToast } from '@/components/Toast';
import ConfirmModal from '@/components/ConfirmModal';

export default function BlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const toast = useToast();

  const load = async () => {
    setLoading(true);
    const data = await blogApi.getAll();
    // Sort by createdAt desc
    data.sort((a, b) => {
      const ta = a.createdAt?.toMillis() ?? 0;
      const tb = b.createdAt?.toMillis() ?? 0;
      return tb - ta;
    });
    setPosts(data);
    setLoading(false);
  };

  useEffect(() => { void load(); }, []);

  const filtered = posts.filter(p =>
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase()) ||
    p.author.toLowerCase().includes(search.toLowerCase()),
  );

  const togglePublished = async (post: BlogPost) => {
    if (!post.id) return;
    await blogApi.update(post.id, { isPublished: !post.isPublished });
    setPosts(ps => ps.map(p => p.id === post.id ? { ...p, isPublished: !p.isPublished } : p));
    toast(post.isPublished ? 'Post unpublished' : 'Post published', 'success');
  };

  const toggleFeatured = async (post: BlogPost) => {
    if (!post.id) return;
    await blogApi.update(post.id, { isFeatured: !post.isFeatured });
    setPosts(ps => ps.map(p => p.id === post.id ? { ...p, isFeatured: !p.isFeatured } : p));
    toast(post.isFeatured ? 'Removed from featured' : 'Marked as featured', 'success');
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    await blogApi.delete(deleteId);
    setPosts(ps => ps.filter(p => p.id !== deleteId));
    setDeleteId(null);
    toast('Post deleted', 'success');
  };

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 className="section-title">Blog / CMS</h1>
          <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 2 }}>{posts.length} posts total</p>
        </div>
        <Link href="/dashboard/blog/new">
          <button className="btn btn-primary">+ New Post</button>
        </Link>
      </div>

      {/* Search */}
      <div style={{ marginBottom: 20 }}>
        <input
          className="adm-input"
          style={{ maxWidth: 360 }}
          placeholder="Search posts..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div style={{ color: 'var(--muted)', fontSize: 13 }}>Loading...</div>
      ) : filtered.length === 0 ? (
        <div className="card" style={{ padding: 40, textAlign: 'center' }}>
          <p style={{ color: 'var(--muted)', fontSize: 14 }}>
            {search ? 'No posts match your search.' : 'No blog posts yet. Create your first post!'}
          </p>
        </div>
      ) : (
        <div className="card">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Author</th>
                <th>Published</th>
                <th>Featured</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(post => (
                <tr key={post.id}>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--fg)', marginBottom: 2 }}>{post.title}</div>
                    <div style={{ fontSize: 11, color: 'var(--subtle)' }}>{post.slug}</div>
                  </td>
                  <td>
                    <span className="badge badge-blue">{post.category}</span>
                  </td>
                  <td style={{ color: 'var(--fg2)' }}>{post.author}</td>
                  <td>
                    <button
                      onClick={() => togglePublished(post)}
                      className={`badge ${post.isPublished ? 'badge-green' : 'badge-gray'}`}
                      style={{ cursor: 'pointer', border: 'none', background: 'none' }}
                    >
                      {post.isPublished ? 'Published' : 'Draft'}
                    </button>
                  </td>
                  <td>
                    <button
                      onClick={() => toggleFeatured(post)}
                      className={`badge ${post.isFeatured ? 'badge-yellow' : 'badge-gray'}`}
                      style={{ cursor: 'pointer', border: 'none', background: 'none' }}
                    >
                      {post.isFeatured ? '★ Featured' : 'Normal'}
                    </button>
                  </td>
                  <td style={{ color: 'var(--muted)', fontSize: 12 }}>
                    {post.publishedAt || (post.createdAt ? new Date(post.createdAt.toMillis()).toLocaleDateString() : '—')}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <Link href={`/dashboard/blog/${post.id}`}>
                        <button className="btn btn-ghost btn-sm">Edit</button>
                      </Link>
                      <button className="btn btn-danger btn-sm" onClick={() => setDeleteId(post.id!)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {deleteId && (
        <ConfirmModal
          message="Delete this blog post? This cannot be undone."
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </div>
  );
}
