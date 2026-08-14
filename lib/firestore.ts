import {
  collection, doc, getDocs, getDoc, addDoc, updateDoc,
  deleteDoc, setDoc, query, orderBy, Timestamp, writeBatch,
} from 'firebase/firestore';
import { db } from './firebase';

// ── Types ──────────────────────────────────────────────────────────────────

export interface Product {
  id?: string;
  name: string;
  price: number;
  originalPrice?: number;
  category: string;
  subcategory?: string;
  images: string[];
  sizes: string[];
  colors: string[];
  description: string;
  longDescription?: string; // HTML from rich editor
  details: string[];
  rating: number;
  reviews: number;
  inStock: boolean;
  isNew?: boolean;
  isBestSeller?: boolean;
  tags: string[];
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Category {
  id?: string;
  name: string;
  slug: string;
  description?: string;
  order: number;
  createdAt?: Timestamp;
}

export interface Testimonial {
  id?: string;
  name: string;
  location: string;
  text: string;
  rating: number;
  isVisible: boolean;
  createdAt?: Timestamp;
}

export interface HeroContent {
  id?: string;
  tagline: string;
  words: string[];
  description: string;
  backgroundImage: string;
  ctaPrimary: string;
  ctaSecondary: string;
  updatedAt?: Timestamp;
}

export interface AboutContent {
  id?: string;
  heroTag: string;
  heroTitle: string;
  heroImage: string;
  missionTitle: string;
  missionBody1: string;
  missionBody2: string;
  missionImage: string;
  foundedYear: string;
  quote: string;
  values: { num: string; title: string; desc: string }[];
  processSteps: { step: string; title: string; desc: string }[];
  galleryImages: string[];
  ctaTitle: string;
  ctaSubtitle: string;
  ctaButton: string;
  updatedAt?: Timestamp;
}

export interface CurrencyRate {
  code: string;
  symbol: string;
  name: string;
  rateToNgn: number;
  enabled: boolean;
}

export interface SiteSettings {
  id?: string;
  siteName: string;
  tagline: string;
  email: string;
  phone?: string;
  location: string;
  hours: string;
  instagram: string;
  twitter: string;
  tiktok: string;
  instagramUrl: string;
  twitterUrl: string;
  tiktokUrl: string;
  promoBarText: string;
  freeShippingThreshold: number;
  shippingCost: number;
  shippingDays: string;
  returnDays: number;
  footerBlurb: string;
  footerCopyright: string;
  currencies: CurrencyRate[];
  defaultCurrency: string;
  paystackPublicKey: string;
  stripePublicKey: string;
  newsletterTitle: string;
  newsletterBody: string;
  sizeGuide: string;
  privacyContent: string;
  termsContent: string;
  updatedAt?: Timestamp;
}

export interface HomepageContent {
  id?: string;
  tickerText: string;
  stats: { label: string; target: number; suffix: string }[];
  whyTitle: string;
  whyItems: { num: string; title: string; desc: string; sub: string }[];
  editorialImage: string;
  editorialTag: string;
  editorialTitle: string;
  editorialItalic: string;
  editorialCta: string;
  promoNewImage: string;
  promoNewTag: string;
  promoNewTitle: string;
  promoNewCta: string;
  promoNewHref: string;
  promoSaleTag: string;
  promoSaleTitle: string;
  promoSaleCta: string;
  promoSaleHref: string;
  promoShippingLabel: string;
  promoShippingTitle: string;
  promoCodeLabel: string;
  promoCode: string;
  promoCodeSub: string;
  aboutTag: string;
  aboutTitle: string;
  aboutTitleAccent: string;
  aboutBody: string;
  aboutImage: string;
  aboutCta: string;
  rewardsTag: string;
  rewardsTitle: string;
  rewardsSubtitle: string;
  rewardsFooter: string;
  rewardsCta: string;
  rewards: {
    tier: string;
    range: string;
    discount: string;
    label: string;
    desc: string;
    badge: string;
  }[];
  instagramHandle: string;
  instagramTitle: string;
  instagramImages: string[];
  ctaTag: string;
  ctaTitle: string;
  ctaButton: string;
  featuredTag: string;
  featuredTitle: string;
  newArrivalsTag: string;
  newArrivalsTitle: string;
  updatedAt?: Timestamp;
}

export interface PromoCode {
  id?: string;
  code: string;
  discount: number;
  type: 'percentage' | 'fixed';
  isActive: boolean;
  usageCount: number;
  createdAt?: Timestamp;
}

export interface FAQ {
  id?: string;
  question: string;
  answer: string;
  order: number;
  isVisible: boolean;
  createdAt?: Timestamp;
}

// ── Generic helpers ────────────────────────────────────────────────────────

async function getAll<T>(col: string): Promise<T[]> {
  const snap = await getDocs(collection(db, col));
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as T));
}

async function getOne<T>(col: string, id: string): Promise<T | null> {
  const snap = await getDoc(doc(db, col, id));
  return snap.exists() ? ({ id: snap.id, ...snap.data() } as T) : null;
}

async function create<T extends object>(col: string, data: T) {
  const ref = await addDoc(collection(db, col), {
    ...data,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });
  return ref.id;
}

async function update<T extends object>(col: string, id: string, data: Partial<T>) {
  await updateDoc(doc(db, col, id), { ...data, updatedAt: Timestamp.now() });
}

async function remove(col: string, id: string) {
  await deleteDoc(doc(db, col, id));
}

async function upsertSingleton<T extends object>(col: string, id: string, data: T) {
  await setDoc(doc(db, col, id), { ...data, updatedAt: Timestamp.now() }, { merge: true });
}

// ── Products ───────────────────────────────────────────────────────────────

export const productsApi = {
  getAll: () => getAll<Product>('products'),
  getOne: (id: string) => getOne<Product>('products', id),
  create: (data: Omit<Product, 'id'>) => create('products', data),
  update: (id: string, data: Partial<Product>) => update('products', id, data),
  delete: (id: string) => remove('products', id),
  bulkCreate: async (products: Omit<Product, 'id'>[]) => {
    const batch = writeBatch(db);
    products.forEach(p => {
      const ref = doc(collection(db, 'products'));
      batch.set(ref, { ...p, createdAt: Timestamp.now(), updatedAt: Timestamp.now() });
    });
    await batch.commit();
  },
};

// ── Categories ─────────────────────────────────────────────────────────────

export const categoriesApi = {
  getAll: () => getAll<Category>('categories'),
  create: (data: Omit<Category, 'id'>) => create('categories', data),
  update: (id: string, data: Partial<Category>) => update('categories', id, data),
  delete: (id: string) => remove('categories', id),
};

// ── Testimonials ───────────────────────────────────────────────────────────

export const testimonialsApi = {
  getAll: () => getAll<Testimonial>('testimonials'),
  create: (data: Omit<Testimonial, 'id'>) => create('testimonials', data),
  update: (id: string, data: Partial<Testimonial>) => update('testimonials', id, data),
  delete: (id: string) => remove('testimonials', id),
};

// ── Hero Content ───────────────────────────────────────────────────────────

export const heroApi = {
  get: () => getOne<HeroContent>('content', 'hero'),
  save: (data: Omit<HeroContent, 'id'>) => upsertSingleton('content', 'hero', data),
};

// ── About Content ──────────────────────────────────────────────────────────

export const aboutApi = {
  get: () => getOne<AboutContent>('content', 'about'),
  save: (data: Omit<AboutContent, 'id'>) => upsertSingleton('content', 'about', data),
};

// ── Site Settings ──────────────────────────────────────────────────────────

export const settingsApi = {
  get: () => getOne<SiteSettings>('content', 'settings'),
  save: (data: Omit<SiteSettings, 'id'>) => upsertSingleton('content', 'settings', data),
};

export const homepageApi = {
  get: () => getOne<HomepageContent>('content', 'homepage'),
  save: (data: Omit<HomepageContent, 'id'>) => upsertSingleton('content', 'homepage', data),
};

// ── Promo Codes ────────────────────────────────────────────────────────────

export const promoCodesApi = {
  getAll: () => getAll<PromoCode>('promoCodes'),
  create: (data: Omit<PromoCode, 'id'>) => create('promoCodes', data),
  update: (id: string, data: Partial<PromoCode>) => update('promoCodes', id, data),
  delete: (id: string) => remove('promoCodes', id),
};

// ── FAQs ───────────────────────────────────────────────────────────────────

export const faqsApi = {
  getAll: () => getAll<FAQ>('faqs'),
  create: (data: Omit<FAQ, 'id'>) => create('faqs', data),
  update: (id: string, data: Partial<FAQ>) => update('faqs', id, data),
  delete: (id: string) => remove('faqs', id),
};

// ── Users ──────────────────────────────────────────────────────────────────

export interface AppUser {
  id?: string;
  email: string;
  displayName?: string;
  phone?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    country?: string;
  };
  totalOrders: number;
  totalSpend: number;
  lastOrderAt?: Timestamp;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export const usersApi = {
  getAll: () => getAll<AppUser>('users'),
  getOne: (id: string) => getOne<AppUser>('users', id),
  update: (id: string, data: Partial<AppUser>) => update('users', id, data),
  delete: (id: string) => remove('users', id),
};

// ── Orders ─────────────────────────────────────────────────────────────────

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderItem {
  productId: string;
  productName: string;
  image?: string;
  size?: string;
  color?: string;
  quantity: number;
  price: number;
}

export interface Order {
  id?: string;
  userId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  items: OrderItem[];
  subtotal: number;
  shippingCost: number;
  discount: number;
  promoCode?: string;
  total: number;
  status: OrderStatus;
  shippingAddress: {
    street: string;
    city: string;
    state: string;
    country: string;
  };
  notes?: string;
  paymentMethod?: 'paystack' | 'stripe';
  paymentStatus?: 'pending' | 'paid' | 'failed';
  paymentRef?: string;
  currency?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export const ordersApi = {
  getAll: () => getAll<Order>('orders'),
  getOne: (id: string) => getOne<Order>('orders', id),
  create: (data: Omit<Order, 'id'>) => create('orders', data),
  update: (id: string, data: Partial<Order>) => update('orders', id, data),
  delete: (id: string) => remove('orders', id),
};

// ── Blog Posts ─────────────────────────────────────────────────────────────

export interface BlogPost {
  id?: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string; // HTML from WYSIWYG
  coverImage: string;
  category: string;
  tags: string[];
  author: string;
  authorImage?: string;
  readTime: number;
  isPublished: boolean;
  isFeatured: boolean;
  publishedAt?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export const blogApi = {
  getAll: () => getAll<BlogPost>('blog'),
  getOne: (id: string) => getOne<BlogPost>('blog', id),
  create: (data: Omit<BlogPost, 'id'>) => create('blog', data),
  update: (id: string, data: Partial<BlogPost>) => update('blog', id, data),
  delete: (id: string) => remove('blog', id),
};

// ── Team Members ───────────────────────────────────────────────────────────

export interface TeamMember {
  id?: string;
  name: string;
  role: string;
  bio: string;
  image: string;
  order: number;
  isVisible: boolean;
  createdAt?: Timestamp;
}

export const teamApi = {
  getAll: () => getAll<TeamMember>('team'),
  create: (data: Omit<TeamMember, 'id'>) => create('team', data),
  update: (id: string, data: Partial<TeamMember>) => update('team', id, data),
  delete: (id: string) => remove('team', id),
};

// ── Newsletter Subscribers ─────────────────────────────────────────────────

export interface NewsletterSubscriber {
  id?: string;
  email: string;
  source: 'popup' | 'footer' | 'checkout';
  subscribedAt?: Timestamp;
}

export const newsletterApi = {
  getAll: () => getAll<NewsletterSubscriber>('newsletter'),
  delete: (id: string) => remove('newsletter', id),
};

// ── Admin Profiles ─────────────────────────────────────────────────────────

export interface AdminProfileDoc {
  id?: string;
  uid: string;
  email: string;
  displayName: string;
  role: 'super_admin' | 'admin';
  permissions: string[];
  isActive: boolean;
  createdBy?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

async function upsert<T extends object>(col: string, id: string, data: Partial<T>) {
  await setDoc(doc(db, col, id), { ...data, updatedAt: Timestamp.now() }, { merge: true });
}

export const adminsApi = {
  getAll: () => getAll<AdminProfileDoc>('admins'),
  upsert: (uid: string, data: Partial<AdminProfileDoc>) => upsert('admins', uid, data),
  delete: (uid: string) => remove('admins', uid),
};

// ── Seed helper (one-time import from static data) ─────────────────────────

export async function seedFromStatic(products: Omit<Product, 'id'>[]) {
  await productsApi.bulkCreate(products);
}

// ── Contact Messages ────────────────────────────────────────────────────────

export interface ContactMessage {
  id?: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt?: Timestamp;
}

export const contactMessagesApi = {
  getAll: () => getAll<ContactMessage>('contactMessages'),
  markRead: async (id: string) => {
    await updateDoc(doc(db, 'contactMessages', id), { read: true });
  },
  delete: (id: string) => remove('contactMessages', id),
};
