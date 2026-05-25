'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { productsApi, categoriesApi, testimonialsApi, promoCodesApi, faqsApi, ordersApi, usersApi, blogApi, newsletterApi, Order } from '@/lib/firestore';
import { useAuth } from '@/lib/auth';
import { canAccess } from '@/lib/roles';

interface Stats {
  products: number;
  categories: number;
  testimonials: number;
  promoCodes: number;
  faqs: number;
  orders: number;
  users: number;
  revenue: number;
  pending: number;
  blogPosts: number;
  newsletter: number;
}

const QUICK_LINKS = [
  { href: '/dashboard/products/new',   label: 'Add Product',     icon: '+' },
  { href: '/dashboard/blog/new',       label: 'New Blog Post',   icon: '✍' },
  { href: '/dashboard/categories',     label: 'Manage Categories', icon: '◉' },
  { href: '/dashboard/testimonials',   label: 'Add Testimonial', icon: '❝' },
  { href: '/dashboard/hero',           label: 'Edit Hero',       icon: '◐' },
  { href: '/dashboard/settings',       label: 'Site Settings',   icon: '⚙' },
];

export default function DashboardPage() {
  const { adminProfile } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      productsApi.getAll(),
      categoriesApi.getAll(),
      testimonialsApi.getAll(),
      promoCodesApi.getAll(),
      faqsApi.getAll(),
      ordersApi.getAll(),
      usersApi.getAll(),
      blogApi.getAll(),
      newsletterApi.getAll(),
    ]).then(([products, categories, testimonials, promoCodes, faqs, orders, users, blogPosts, newsletter]) => {
      const revenue = (orders as Order[])
        .filter(o => o.status !== 'cancelled')
        .reduce((s, o) => s + o.total, 0);
      setStats({
        products: products.length,
        categories: categories.length,
        testimonials: testimonials.length,
        promoCodes: promoCodes.length,
        faqs: faqs.length,
        orders: orders.length,
        users: users.length,
        revenue,
        pending: (orders as Order[]).filter(o => o.status === 'pending').length,
        blogPosts: blogPosts.length,
        newsletter: newsletter.length,
      });
    }).finally(() => setLoading(false));
  }, []);

  const STAT_CARDS = [
    { label: 'Orders',      value: stats?.orders,     href: '/dashboard/orders',     color: 'var(--blue)',   section: 'orders' },
    { label: 'Revenue',     value: stats ? `₦${stats.revenue.toLocaleString()}` : null, href: '/dashboard/orders', color: 'var(--green)', section: 'orders' },
    { label: 'Pending',     value: stats?.pending,    href: '/dashboard/orders',     color: 'var(--yellow)', section: 'orders' },
    { label: 'Users',       value: stats?.users,      href: '/dashboard/users',      color: 'var(--blue)',   section: 'users' },
    { label: 'Products',    value: stats?.products,   href: '/dashboard/products',   color: 'var(--muted)',  section: 'products' },
    { label: 'Blog Posts',  value: stats?.blogPosts,  href: '/dashboard/blog',       color: 'var(--green)',  section: 'blog' },
    { label: 'Newsletter',  value: stats?.newsletter, href: '/dashboard/newsletter', color: 'var(--blue)',   section: 'newsletter' },
    { label: 'Promo Codes', value: stats?.promoCodes, href: '/dashboard/promo-codes',color: 'var(--red)',    section: 'promos' },
  ].filter(c => canAccess(adminProfile, c.section));

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: 'var(--fg)', letterSpacing: '-0.02em', marginBottom: 4 }}>Dashboard</h1>
        <p style={{ color: 'var(--muted)', fontSize: 14 }}>
          Welcome back{adminProfile?.displayName ? `, ${adminProfile.displayName}` : ''}. Here&apos;s what&apos;s happening with your store.
        </p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12, marginBottom: 32 }}>
        {STAT_CARDS.map(card => (
          <Link key={card.label} href={card.href} style={{ textDecoration: 'none' }}>
            <div className="stat-card" style={{ cursor: 'pointer', transition: 'border-color 0.15s' }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = card.color)}
              onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}>
              <div style={{ fontSize: 32, fontWeight: 900, color: card.color, letterSpacing: '-0.02em', marginBottom: 4 }}>
                {loading ? '—' : card.value ?? 0}
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted)', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 600 }}>{card.label}</div>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick actions */}
      <div style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: 14, fontWeight: 700, color: 'var(--muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>Quick Actions</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {QUICK_LINKS.map(l => (
            <Link key={l.href} href={l.href} style={{ textDecoration: 'none' }}>
              <button className="btn btn-ghost">
                <span>{l.icon}</span> {l.label}
              </button>
            </Link>
          ))}
        </div>
      </div>

      {/* Content sections overview */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ fontSize: 13, fontWeight: 700, color: 'var(--muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 16 }}>Content Sections</h3>
          {[
            { label: 'Hero Section',   href: '/dashboard/hero',        desc: 'Headline, words, CTA buttons',    section: 'content' },
            { label: 'About Page',     href: '/dashboard/about',       desc: 'Mission, values, process steps',  section: 'content' },
            { label: 'Blog / CMS',     href: '/dashboard/blog',        desc: 'Blog posts and articles',         section: 'blog' },
            { label: 'Team',           href: '/dashboard/team',        desc: 'Team member profiles',            section: 'team' },
            { label: 'FAQs',           href: '/dashboard/faqs',        desc: 'Frequently asked questions',      section: 'faqs' },
            { label: 'Site Settings',  href: '/dashboard/settings',    desc: 'Brand info, social links, shipping', section: 'settings' },
          ].filter(i => canAccess(adminProfile, i.section)).map(item => (
            <Link key={item.href} href={item.href} style={{ textDecoration: 'none' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)', cursor: 'pointer', transition: 'padding-left 0.15s' }}
                onMouseEnter={e => (e.currentTarget.style.paddingLeft = '4px')}
                onMouseLeave={e => (e.currentTarget.style.paddingLeft = '0')}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--fg)' }}>{item.label}</div>
                  <div style={{ fontSize: 12, color: 'var(--subtle)' }}>{item.desc}</div>
                </div>
                <span style={{ color: 'var(--muted)', fontSize: 16 }}>→</span>
              </div>
            </Link>
          ))}
        </div>

        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ fontSize: 13, fontWeight: 700, color: 'var(--muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 16 }}>Store Data</h3>
          {[
            { label: 'Orders',       href: '/dashboard/orders',       desc: 'Track and manage customer orders', section: 'orders' },
            { label: 'Users',        href: '/dashboard/users',        desc: 'Customer profiles & order history', section: 'users' },
            { label: 'Products',     href: '/dashboard/products',     desc: 'Manage your product catalog',      section: 'products' },
            { label: 'Categories',   href: '/dashboard/categories',   desc: 'Product categories & slugs',       section: 'products' },
            { label: 'Testimonials', href: '/dashboard/testimonials', desc: 'Customer reviews & ratings',       section: 'testimonials' },
            { label: 'Promo Codes',  href: '/dashboard/promo-codes',  desc: 'Discount codes & offers',          section: 'promos' },
            { label: 'Newsletter',   href: '/dashboard/newsletter',   desc: 'Email subscribers',                section: 'newsletter' },
          ].filter(i => canAccess(adminProfile, i.section)).map(item => (
            <Link key={item.href} href={item.href} style={{ textDecoration: 'none' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)', cursor: 'pointer', transition: 'padding-left 0.15s' }}
                onMouseEnter={e => (e.currentTarget.style.paddingLeft = '4px')}
                onMouseLeave={e => (e.currentTarget.style.paddingLeft = '0')}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--fg)' }}>{item.label}</div>
                  <div style={{ fontSize: 12, color: 'var(--subtle)' }}>{item.desc}</div>
                </div>
                <span style={{ color: 'var(--muted)', fontSize: 16 }}>→</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
