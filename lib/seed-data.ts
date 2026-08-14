import type {
  AboutContent,
  Category,
  FAQ,
  HeroContent,
  HomepageContent,
  PromoCode,
  SiteSettings,
  TeamMember,
  Testimonial,
} from './firestore';
import { STATIC_PRODUCTS } from './staticProducts';

export type SeedSectionId =
  | 'siteSettings'
  | 'hero'
  | 'homepage'
  | 'about'
  | 'products'
  | 'categories'
  | 'testimonials'
  | 'faqs'
  | 'promoCodes'
  | 'team'
  | 'blog';

export const seedSections: {
  id: SeedSectionId;
  label: string;
  collection: string;
  kind: 'singleton' | 'collection';
  count: number;
}[] = [
  { id: 'siteSettings', label: 'Site Settings', collection: 'content', kind: 'singleton', count: 1 },
  { id: 'hero', label: 'Hero Content', collection: 'content', kind: 'singleton', count: 1 },
  { id: 'homepage', label: 'Homepage', collection: 'content', kind: 'singleton', count: 1 },
  { id: 'about', label: 'About Page', collection: 'content', kind: 'singleton', count: 1 },
  { id: 'products', label: 'Products', collection: 'products', kind: 'collection', count: STATIC_PRODUCTS.length },
  { id: 'categories', label: 'Categories', collection: 'categories', kind: 'collection', count: 4 },
  { id: 'testimonials', label: 'Testimonials', collection: 'testimonials', kind: 'collection', count: 3 },
  { id: 'faqs', label: 'FAQs', collection: 'faqs', kind: 'collection', count: 6 },
  { id: 'promoCodes', label: 'Promo Codes', collection: 'promoCodes', kind: 'collection', count: 1 },
  { id: 'team', label: 'Team', collection: 'team', kind: 'collection', count: 1 },
  { id: 'blog', label: 'Blog Posts', collection: 'blog', kind: 'collection', count: 1 },
];

export const seedSiteSettings: Omit<SiteSettings, 'id'> = {
  siteName: 'BIGBOLD ORIGINAL',
  tagline: 'Confidence, Simplified.',
  email: 'hello@bigboldoriginal.com',
  phone: '',
  location: 'Lagos, Nigeria',
  hours: 'Mon–Fri, 9am–6pm WAT',
  instagram: '@bigboldoriginal_',
  twitter: '@bigboldoriginal',
  tiktok: '@bigboldoriginal_',
  instagramUrl: 'https://instagram.com/bigboldoriginal_',
  twitterUrl: 'https://twitter.com/bigboldoriginal',
  tiktokUrl: 'https://tiktok.com/@bigboldoriginal_',
  promoBarText: 'FREE SHIPPING ON ORDERS OVER ₦50,000 · EST. 2023 · CONFIDENCE, SIMPLIFIED · MORE THAN A BRAND. A LIFESTYLE',
  freeShippingThreshold: 50000,
  shippingCost: 3500,
  shippingDays: '3–5',
  returnDays: 14,
  footerBlurb: 'EST. 2023\nConfidence, Simplified.\nMore than a brand. A Lifestyle.',
  footerCopyright: '© 2026 BIGBOLD ORIGINAL. ALL RIGHTS RESERVED.',
  currencies: [
    { code: 'NGN', symbol: '₦', name: 'Nigerian Naira', rateToNgn: 1, enabled: true },
    { code: 'USD', symbol: '$', name: 'US Dollar', rateToNgn: 1550, enabled: true },
    { code: 'GBP', symbol: '£', name: 'British Pound', rateToNgn: 2050, enabled: true },
    { code: 'EUR', symbol: '€', name: 'Euro', rateToNgn: 1800, enabled: true },
    { code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar', rateToNgn: 1130, enabled: true },
    { code: 'GHS', symbol: 'GH₵', name: 'Ghanaian Cedi', rateToNgn: 100, enabled: true },
  ],
  defaultCurrency: 'NGN',
  paystackPublicKey: '',
  stripePublicKey: '',
  newsletterTitle: 'JOIN THE BOLD\nCOMMUNITY',
  newsletterBody: 'Get early access to drops, exclusive offers, and behind-the-scenes content.',
  sizeGuide: 'BIGBOLD pieces are generally oversized. If you prefer a more fitted look, size down.\n\nTops: XS, S, M, L, XL, XXL\nBottoms: 28, 30, 32, 34, 36\nAccessories: One Size unless noted.\n\nWhen in doubt, reach out to hello@bigboldoriginal.com.',
  privacyContent: '<h2>Privacy Policy</h2><p>BIGBOLD ORIGINAL respects your privacy. We collect only the information needed to process orders, manage your account, and send updates you opt into.</p><p>We do not sell your personal data. Payment details are processed by Paystack (Nigeria) and Stripe (international) and are never stored on our servers.</p><p>Contact hello@bigboldoriginal.com for any privacy request.</p>',
  termsContent: '<h2>Terms of Service</h2><p>By shopping at BIGBOLD ORIGINAL you agree to our shipping, returns, and payment terms. All prices are listed in Nigerian Naira and may be displayed in other currencies for convenience.</p><p>Returns are accepted within the stated return window for unworn, unwashed items in original packaging. Sale items are final sale.</p>',
};

export const seedHero: Omit<HeroContent, 'id'> = {
  tagline: 'EST. 2023 — NIGERIA',
  words: ['CONFIDENCE', 'SIMPLICITY', 'LIFESTYLE', 'BOLDNESS'],
  description: 'Where sophistication meets unapologetic simplicity. More than a brand — a lifestyle built for those who move with quiet confidence.',
  backgroundImage: 'https://images.unsplash.com/photo-1523398002811-999ca8dec234?w=1600&q=80',
  ctaPrimary: 'Shop Now',
  ctaSecondary: 'Our Story',
};

export const seedHomepage: Omit<HomepageContent, 'id'> = {
  tickerText: 'BIGBOLD ORIGINAL · CONFIDENCE SIMPLIFIED · MORE THAN A BRAND · A LIFESTYLE',
  stats: [
    { label: 'Products', target: 50, suffix: '+' },
    { label: 'Customers', target: 2300, suffix: '+' },
    { label: 'Year Strong', target: 1, suffix: '+' },
    { label: 'Made in Nigeria', target: 100, suffix: '%' },
  ],
  whyTitle: 'why BIGBOLD?',
  whyItems: [
    { num: '01', desc: 'Get your order delivered quickly, straight to your door.', title: 'FAST SHIPPING', sub: '3–5 Business Days' },
    { num: '02', desc: 'Return your items hassle-free. Our flexible policy makes it simple.', title: 'EASY RETURNS', sub: '14 Days From Delivery' },
    { num: '03', desc: 'Pay for your order with confidence. Your details are always protected.', title: 'SECURE PAYMENTS', sub: 'Bank-Grade SSL Protection' },
    { num: '04', desc: 'Get the help you need, fast. Our dedicated team is here for you.', title: 'CUSTOMER SUPPORT', sub: 'hello@bigboldoriginal.com' },
  ],
  editorialImage: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=1200&q=85',
  editorialTag: 'DRESS THE UNCONVENTIONAL',
  editorialTitle: 'WEAR THE',
  editorialItalic: 'LIFESTYLE',
  editorialCta: 'SHOP NOW',
  promoNewImage: 'https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=800&q=80',
  promoNewTag: 'New Drop',
  promoNewTitle: 'NEW ARRIVALS\nARE HERE',
  promoNewCta: 'Shop New',
  promoNewHref: '/products?filter=new',
  promoSaleTag: 'Limited Time',
  promoSaleTitle: 'UP TO\n20% OFF\nSELECTED',
  promoSaleCta: 'Shop Sale',
  promoSaleHref: '/products?filter=sale',
  promoShippingLabel: 'Free Shipping',
  promoShippingTitle: 'ORDERS OVER ₦50,000',
  promoCodeLabel: 'Use Code',
  promoCode: 'BOLD10',
  promoCodeSub: '10% off your first order',
  aboutTag: 'Our Story',
  aboutTitle: 'IN A WORLD FULL OF NOISE, WE CHOOSE',
  aboutTitleAccent: 'QUIET CONFIDENCE.',
  aboutBody: 'BIGBOLD was born in 2023 from a simple belief: that true style doesn\'t shout. It whispers. We create pieces for those who understand that confidence is the quietest — and loudest — statement you can make.',
  aboutImage: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=800&q=80',
  aboutCta: 'Read Our Story',
  rewardsTag: 'Member Rewards',
  rewardsTitle: 'SPEND MORE.\nSAVE MORE.',
  rewardsSubtitle: 'Every purchase moves you closer to a reward tier. Unlock exclusive discounts that apply automatically to every order after.',
  rewardsFooter: 'Discounts are applied automatically on your next order once your tier is activated. Tiers are based on a single qualifying order, not cumulative spend.',
  rewardsCta: 'Start Shopping →',
  rewards: [
    {
      tier: 'BOLD',
      range: '₦50,000 – ₦100,000',
      discount: '2%',
      label: 'off every purchase',
      desc: 'Your first step into the BIGBOLD family. Spend between ₦50k and ₦100k in a single order and unlock the Bold Member card.',
      badge: 'ENTRY',
    },
    {
      tier: 'ELITE',
      range: '₦200,000 – ₦990,000',
      discount: '5%',
      label: 'off every purchase',
      desc: 'For those who move with intention. A single order between ₦200k and ₦990k earns you the Elite Member card.',
      badge: 'POPULAR',
    },
    {
      tier: 'GOLD',
      range: '₦1,000,000+',
      discount: '10%',
      label: 'off every purchase',
      desc: 'The pinnacle of the BIGBOLD experience. Spend over ₦1 million in a single order and join the Gold tier — for life.',
      badge: 'EXCLUSIVE',
    },
  ],
  instagramHandle: '@bigboldoriginal_',
  instagramTitle: 'FOLLOW THE MOVEMENT',
  instagramImages: [
    'https://images.unsplash.com/photo-1523398002811-999ca8dec234?w=400&q=80',
    'https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=400&q=80',
    'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&q=80',
    'https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=400&q=80',
    'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=400&q=80',
    'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=400&q=80',
  ],
  ctaTag: 'Ready to be bold?',
  ctaTitle: 'SHOP THE\nCOLLECTION',
  ctaButton: 'Shop Now →',
  featuredTag: 'Best Sellers',
  featuredTitle: 'THE ESSENTIALS',
  newArrivalsTag: 'Just Dropped',
  newArrivalsTitle: 'NEW ARRIVALS',
};

export const seedAbout: Omit<AboutContent, 'id'> = {
  heroTag: 'Our Story',
  heroTitle: 'MORE THAN A BRAND.\nA LIFESTYLE.',
  heroImage: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=1600&q=80',
  missionTitle: 'WHEN A WEIRD SKETCH TURNED INTO STUNNING MERCH.',
  missionBody1: "BIGBOLD ORIGINAL was founded in 2023 with a single, unapologetic belief: that confidence doesn't need to be loud to be felt. It started with a sketch — a weird, imperfect doodle that somehow captured everything we wanted to say.",
  missionBody2: 'That sketch became a tee. That tee became a movement. Today, BIGBOLD is worn by those who understand that the quietest voice in the room is often the most powerful.',
  missionImage: 'https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=800&q=80',
  foundedYear: '2023',
  quote: 'In a world full of noise, sometimes the quietest voice is the loudest.',
  values: [
    { num: '01', title: 'Confidence', desc: "We design for those who don't need validation. Every piece is built to make you feel powerful without trying." },
    { num: '02', title: 'Simplicity', desc: "Sophistication doesn't require complexity. We strip away the noise and let quality speak for itself." },
    { num: '03', title: 'Authenticity', desc: 'Made in Nigeria, for the world. We celebrate our roots and wear them with pride in every stitch.' },
    { num: '04', title: 'Quality', desc: 'We refuse to compromise. Every fabric, every print, every detail is held to the highest standard.' },
  ],
  processSteps: [
    { step: '01', title: 'Concept', desc: 'Every piece starts as an idea — a feeling, a word, a sketch on paper.' },
    { step: '02', title: 'Design', desc: "We refine until it's perfect. No shortcuts, no compromises." },
    { step: '03', title: 'Source', desc: 'Premium fabrics, locally and globally sourced for maximum quality.' },
    { step: '04', title: 'Produce', desc: 'Made in Nigeria with care, precision, and pride.' },
    { step: '05', title: 'Deliver', desc: 'Packaged with intention and delivered to your door.' },
  ],
  galleryImages: [
    'https://images.unsplash.com/photo-1523398002811-999ca8dec234?w=800&q=80',
    'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80',
    'https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=600&q=80',
    'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600&q=80',
    'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=600&q=80',
  ],
  ctaTitle: 'JOIN THE MOVEMENT',
  ctaSubtitle: 'Wear your confidence. Live the lifestyle.',
  ctaButton: 'Shop Now →',
};

export const seedCategories: Omit<Category, 'id'>[] = [
  { name: 'Tops', slug: 'tops', description: 'Tees, hoodies, crewnecks and long sleeves', order: 0 },
  { name: 'Bottoms', slug: 'bottoms', description: 'Pants, cargo and shorts', order: 1 },
  { name: 'Outerwear', slug: 'outerwear', description: 'Jackets and bombers', order: 2 },
  { name: 'Accessories', slug: 'accessories', description: 'Caps, bags, beanies and socks', order: 3 },
];

export const seedTestimonials: Omit<Testimonial, 'id'>[] = [
  { name: 'Adaeze O.', location: 'Lagos', text: "BIGBOLD is not just clothing, it's a whole vibe. The quality is unmatched and the fit is perfect every time.", rating: 5, isVisible: true },
  { name: 'Emeka T.', location: 'Abuja', text: "I've been wearing BIGBOLD since day one. The Quiet Confidence Hoodie is my most-worn piece. Worth every naira.", rating: 5, isVisible: true },
  { name: 'Chisom A.', location: 'Port Harcourt', text: 'Finally a Nigerian brand that gets it. The attention to detail, the quality, the aesthetic — all 10/10.', rating: 5, isVisible: true },
];

export const seedFaqs: Omit<FAQ, 'id'>[] = [
  { question: 'How long does shipping take?', answer: 'Standard shipping within Nigeria takes 3-5 business days. Express shipping (1-2 days) is available at checkout. International shipping takes 7-14 business days.', order: 0, isVisible: true },
  { question: 'What is your return policy?', answer: 'We accept returns within 14 days of delivery. Items must be unworn, unwashed, and in original packaging. Sale items are final sale.', order: 1, isVisible: true },
  { question: 'How do I find my size?', answer: 'Check our size guide on each product page. BIGBOLD pieces are generally oversized — if you prefer a more fitted look, size down. When in doubt, reach out to us.', order: 2, isVisible: true },
  { question: 'Are your products made in Nigeria?', answer: 'Yes. BIGBOLD ORIGINAL is proudly made in Nigeria. We work with local manufacturers who share our commitment to quality and fair practices.', order: 3, isVisible: true },
  { question: 'Do you ship internationally?', answer: 'Yes, we ship worldwide. International orders may be subject to customs duties and taxes, which are the responsibility of the customer.', order: 4, isVisible: true },
  { question: 'How can I track my order?', answer: "Once your order ships, you'll receive a tracking number via email. Sign in to your profile or use the order tracking page with your order ID.", order: 5, isVisible: true },
];

export const seedPromoCodes: Omit<PromoCode, 'id'>[] = [
  { code: 'BOLD10', discount: 10, type: 'percentage', isActive: true, usageCount: 0 },
];

export const seedTeam: Omit<TeamMember, 'id'>[] = [
  {
    name: 'BIGBOLD Founder',
    role: 'Creative Director',
    bio: 'Started with a sketch in 2023. Building a lifestyle brand for those who move with quiet confidence.',
    image: 'https://images.unsplash.com/photo-1523398002811-999ca8dec234?w=600&q=80',
    order: 0,
    isVisible: true,
  },
];

export const seedBlogPosts = [
  {
    slug: 'welcome-to-bigbold',
    title: 'Welcome to BIGBOLD ORIGINAL',
    excerpt: 'Confidence, simplified. The story behind the brand, the sketch, and the lifestyle.',
    content: '<p>BIGBOLD ORIGINAL was founded in 2023 with a single belief: confidence doesn\'t need to shout.</p><p>What started as a weird sketch became a tee, then a movement. This is more than a brand — a lifestyle.</p>',
    coverImage: 'https://images.unsplash.com/photo-1523398002811-999ca8dec234?w=1200&q=80',
    category: 'Brand Story',
    tags: ['brand', 'story', 'nigeria'],
    author: 'BIGBOLD',
    readTime: 3,
    isPublished: true,
    isFeatured: true,
    publishedAt: '2023-01-15',
  },
];

export const seedProducts = STATIC_PRODUCTS;
