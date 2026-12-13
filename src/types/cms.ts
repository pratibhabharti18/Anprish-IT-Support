export type EnquiryStatus = 'new' | 'in_review' | 'contacted' | 'resolved' | 'archived';
export type QuoteStatus = 'pending' | 'quoted' | 'approved' | 'declined';
export type CustomerStatus = 'active' | 'onboarding' | 'paused' | 'churned';
export type PaymentStatus = 'paid' | 'pending' | 'refunded' | 'failed';
export type AdminRole = 'super_admin' | 'editor';

export const FIELD_LIMITS = {
  fullNameMax: 120,
  businessNameMax: 160,
  emailMax: 200,
  phoneMax: 30,
  subjectMax: 200,
  messageMax: 4000,
  notesMax: 2000,
  titleMax: 180,
  summaryMax: 500,
  contentMax: 15000,
} as const;

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface EnquiryRecord {
  id: string;
  fullName: string;
  businessName: string;
  email: string;
  phone: string;
  serviceRequired: string;
  subject: string;
  message: string;
  sourcePage: string;
  status: EnquiryStatus;
  notes: string;
  emailNotificationSent: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface QuoteRecord {
  id: string;
  fullName: string;
  businessName: string;
  email: string;
  phone: string;
  companySize: string;
  serviceCategory: string;
  budgetRange: string;
  timeline: string;
  requirements: string;
  status: QuoteStatus;
  estimatedAmount: string;
  notes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  shortSummary: string;
  overview: string;
  problemsSolved: string[];
  keyFeatures: string[];
  businessBenefits: string[];
  approachSteps: string[];
  seoTitle: string;
  seoDescription: string;
  featured: boolean;
  active: boolean;
  sortOrder: number;
  imageUrl?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  content: string;
  author: string;
  readTime: string;
  publishedDate: string;
  coverImage: string;
  seoTitle: string;
  seoDescription: string;
  published: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  clientSector: string;
  serviceCategory: string;
  summary: string;
  challenge: string;
  solution: string;
  outcome: string;
  deliverables: string[];
  imageUrl: string;
  featured: boolean;
  published: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TestimonialItem {
  id: string;
  clientName: string;
  role: string;
  company: string;
  quote: string;
  serviceUsed: string;
  published: boolean;
  sortOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  serviceSlug: string;
  published: boolean;
  sortOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CustomerRecord {
  id: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  industry: string;
  planTier: string;
  status: CustomerStatus;
  notes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PaymentRecord {
  id: string;
  invoiceNumber: string;
  customerName: string;
  customerEmail: string;
  servicePlan: string;
  amountInr: number;
  currency: string;
  paymentMethod: string;
  status: PaymentStatus;
  transactionDate: string;
  notes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MediaItem {
  id: string;
  title: string;
  url: string;
  altText: string;
  category: string;
  publicVisible: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SiteContentBlock {
  id: string;
  pageSlug: string;
  headline: string;
  subheadline: string;
  bodyText: string;
  ctaLabel: string;
  publicVisible: boolean;
  updatedAt?: unknown;
}

export interface SeoSetting {
  id: string;
  pageSlug: string;
  seoTitle: string;
  seoDescription: string;
  ogTitle: string;
  ogDescription: string;
  publicVisible: boolean;
  updatedAt?: unknown;
}

export interface SiteSettings {
  companyName: string;
  tagline: string;
  supportEmail: string;
  salesEmail: string;
  infoEmail: string;
  phoneDisplay: string;
  whatsappNumber: string;
  officeLocation: string;
  businessHours: string;
  registrationNotice: string;
  publicVisible: boolean;
  updatedAt?: unknown;
}

export interface AnalyticsEvent {
  id: string;
  path: string;
  pageTitle: string;
  eventType: 'page_view' | 'cta_click' | 'enquiry_submit' | 'quote_submit' | 'whatsapp_click';
  createdAt?: unknown;
}
