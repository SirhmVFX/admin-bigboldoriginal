'use client';

import { useCallback, useState } from 'react';
import { collection, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import {
  settingsApi,
  heroApi,
  homepageApi,
  aboutApi,
  productsApi,
  categoriesApi,
  testimonialsApi,
  faqsApi,
  promoCodesApi,
  teamApi,
  blogApi,
} from '@/lib/firestore';
import {
  seedSections,
  seedSiteSettings,
  seedHero,
  seedHomepage,
  seedAbout,
  seedProducts,
  seedCategories,
  seedTestimonials,
  seedFaqs,
  seedPromoCodes,
  seedTeam,
  seedBlogPosts,
  type SeedSectionId,
} from '@/lib/seed-data';

type LogEntry = {
  section: string;
  status: 'ok' | 'skip' | 'error';
  message: string;
};

async function collectionHasDocs(col: string, singletonId?: string): Promise<boolean> {
  if (singletonId) {
    const snap = await getDocs(collection(db, col));
    return snap.docs.some(d => d.id === singletonId);
  }
  const snap = await getDocs(collection(db, col));
  return !snap.empty;
}

async function clearCollection(col: string): Promise<number> {
  const snap = await getDocs(collection(db, col));
  await Promise.all(snap.docs.map(d => deleteDoc(doc(db, col, d.id))));
  return snap.size;
}

const SINGLETON_IDS: Partial<Record<SeedSectionId, string>> = {
  siteSettings: 'settings',
  hero: 'hero',
  homepage: 'homepage',
  about: 'about',
};

async function seedSection(id: SeedSectionId, overwrite: boolean): Promise<LogEntry> {
  const meta = seedSections.find(s => s.id === id)!;
  const singletonId = SINGLETON_IDS[id];
  const exists = await collectionHasDocs(meta.collection, singletonId);

  if (exists && !overwrite && meta.kind === 'collection') {
    return {
      section: meta.label,
      status: 'skip',
      message: 'Already has data — skipped (confirm overwrite to replace)',
    };
  }

  if (exists && overwrite && meta.kind === 'collection') {
    await clearCollection(meta.collection);
  }

  switch (id) {
    case 'siteSettings':
      await settingsApi.save(seedSiteSettings);
      break;
    case 'hero':
      await heroApi.save(seedHero);
      break;
    case 'homepage':
      await homepageApi.save(seedHomepage);
      break;
    case 'about':
      await aboutApi.save(seedAbout);
      break;
    case 'products':
      await productsApi.bulkCreate(seedProducts);
      break;
    case 'categories':
      for (const item of seedCategories) await categoriesApi.create(item);
      break;
    case 'testimonials':
      for (const item of seedTestimonials) await testimonialsApi.create(item);
      break;
    case 'faqs':
      for (const item of seedFaqs) await faqsApi.create(item);
      break;
    case 'promoCodes':
      for (const item of seedPromoCodes) await promoCodesApi.create(item);
      break;
    case 'team':
      for (const item of seedTeam) await teamApi.create(item);
      break;
    case 'blog':
      for (const item of seedBlogPosts) await blogApi.create(item);
      break;
  }

  return {
    section: meta.label,
    status: 'ok',
    message: `Seeded ${meta.count} ${meta.kind === 'singleton' ? 'document' : 'items'}`,
  };
}

export default function SeedPage() {
  const [busy, setBusy] = useState(false);
  const [activeId, setActiveId] = useState<SeedSectionId | 'all' | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);

  const confirmOverwrite = useCallback(async (label: string) => {
    return window.confirm(
      `${label} already has documents in Firestore.\n\nOverwrite (delete existing then re-seed)?`,
    );
  }, []);

  const runOne = useCallback(
    async (id: SeedSectionId) => {
      const meta = seedSections.find(s => s.id === id)!;
      const singletonId = SINGLETON_IDS[id];
      const exists = await collectionHasDocs(meta.collection, singletonId);
      let overwrite = false;
      if (exists && meta.kind === 'collection') {
        overwrite = await confirmOverwrite(meta.label);
        if (!overwrite) {
          return {
            section: meta.label,
            status: 'skip' as const,
            message: 'Skipped — overwrite declined',
          };
        }
      } else if (exists && meta.kind === 'singleton') {
        overwrite = await confirmOverwrite(meta.label);
        if (!overwrite) {
          return {
            section: meta.label,
            status: 'skip' as const,
            message: 'Skipped — overwrite declined',
          };
        }
      }
      return seedSection(id, overwrite);
    },
    [confirmOverwrite],
  );

  const handleSeedOne = async (id: SeedSectionId) => {
    setBusy(true);
    setActiveId(id);
    try {
      const result = await runOne(id);
      setLogs(prev => [result, ...prev]);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Unknown error';
      setLogs(prev => [{ section: id, status: 'error', message }, ...prev]);
    } finally {
      setBusy(false);
      setActiveId(null);
    }
  };

  const handleSeedAll = async () => {
    setBusy(true);
    setActiveId('all');
    const results: LogEntry[] = [];
    try {
      for (const section of seedSections) {
        setActiveId(section.id);
        const result = await runOne(section.id);
        results.push(result);
      }
      setLogs(prev => [...results.reverse(), ...prev]);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Unknown error';
      setLogs(prev => [{ section: 'Seed All', status: 'error', message }, ...prev]);
    } finally {
      setBusy(false);
      setActiveId(null);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="section-title">Import Seed Data</h1>
        <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 6, lineHeight: 1.6 }}>
          Copy the default storefront content into Firestore. Use this after switching databases
          or starting from a blank project. Existing collections prompt for overwrite before replace.
        </p>
      </div>

      <div style={{ display: 'flex', gap: 10 }}>
        <button type="button" disabled={busy} onClick={handleSeedAll} className="btn btn-primary">
          {activeId === 'all' || busy ? 'Seeding…' : 'Seed All'}
        </button>
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        <table className="adm-table">
          <thead>
            <tr>
              <th>Section</th>
              <th>Items</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {seedSections.map(section => (
              <tr key={section.id}>
                <td style={{ fontWeight: 600 }}>{section.label}</td>
                <td style={{ color: 'var(--muted)' }}>{section.count}</td>
                <td>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleSeedOne(section.id)}
                    className="btn btn-ghost btn-sm"
                  >
                    {activeId === section.id ? 'Seeding…' : 'Seed'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {logs.length > 0 && (
        <div className="card" style={{ padding: 16 }}>
          <h2 style={{ fontSize: 13, fontWeight: 700, marginBottom: 12 }}>Activity</h2>
          <ul style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 320, overflowY: 'auto' }}>
            {logs.map((log, index) => (
              <li
                key={`${log.section}-${index}`}
                style={{
                  fontSize: 13,
                  color: log.status === 'ok' ? 'var(--green)' : log.status === 'skip' ? 'var(--yellow)' : 'var(--red)',
                }}
              >
                <strong>{log.section}:</strong> {log.message}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
