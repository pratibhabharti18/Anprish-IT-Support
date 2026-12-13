import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  BarChart3,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  CreditCard,
  Download,
  FileText,
  Globe,
  HelpCircle,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageSquareQuote,
  Plus,
  Search,
  ServerCog,
  Settings,
  Shield,
  Trash2,
  X,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useApp } from '../contexts/AppContext';
import {
  DEFAULT_BLOG_POSTS,
  DEFAULT_FAQS,
  DEFAULT_MEDIA,
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
} from '../data/defaultCatalog';
import type {
  AdminUser,
  AnalyticsEvent,
  BlogPost,
  CustomerRecord,
  EnquiryRecord,
  EnquiryStatus,
  FaqItem,
  MediaItem,
  PaymentRecord,
  ProjectItem,
  QuoteRecord,
  QuoteStatus,
  SeoSetting,
  ServiceItem,
  SiteContentBlock,
  SiteSettings,
  TestimonialItem,
} from '../types/cms';
import { SeoHead } from '../components/SeoHead';

type AdminTab =
  | 'overview'
  | 'enquiries'
  | 'quotes'
  | 'services'
  | 'blog'
  | 'projects'
  | 'testimonials'
  | 'faqs'
  | 'customers'
  | 'payments'
  | 'content'
  | 'seo'
  | 'media'
  | 'settings'
  | 'analytics'
  | 'admins';

interface AdminDashboardProps {
  navigate: (path: string) => void;
}

const TABS: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'enquiries', label: 'Enquiries', icon: Inbox },
  { id: 'quotes', label: 'Quote Requests', icon: FileText },
  { id: 'customers', label: 'Customers', icon: Building2 },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'services', label: 'Services', icon: ServerCog },
  { id: 'blog', label: 'Blog / Knowledge', icon: BookOpen },
  { id: 'projects', label: 'Projects', icon: Briefcase },
  { id: 'testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { id: 'faqs', label: 'FAQs', icon: HelpCircle },
  { id: 'content', label: 'Page Content', icon: Globe },
  { id: 'seo', label: 'SEO Metadata', icon: Search },
  { id: 'media', label: 'Media Library', icon: ImageIcon },
  { id: 'settings', label: 'Website Settings', icon: Settings },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'admins', label: 'Admin Access', icon: Shield },
];

function downloadCsv(filename: string, headers: string[], rows: (string | number | boolean)[][]) {
  const escapeCell = (val: string | number | boolean) =>
    `"${String(val ?? '').replaceAll('"', '""')}"`;
  const csv = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join(
    '\n',
  );
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function formatTs(ts: unknown): string {
  if (!ts) return '—';
  if (typeof ts === 'object' && ts !== null && 'toDate' in ts && typeof (ts as { toDate: () => Date }).toDate === 'function') {
    return (ts as { toDate: () => Date }).toDate().toISOString().slice(0, 10);
  }
  return String(ts).slice(0, 10);
}

export function AdminDashboard({ navigate }: AdminDashboardProps) {
  const { user, authReady, isAdmin, adminRole, signInAdmin, signOutAdmin, refreshPublicData, siteSettings } =
    useApp();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [emailConfigured, setEmailConfigured] = useState<boolean | null>(null);

  // Collections state
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [quotes, setQuotes] = useState<QuoteRecord[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [contentBlocks, setContentBlocks] = useState<SiteContentBlock[]>([]);
  const [seoList, setSeoList] = useState<SeoSetting[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsEvent[]>([]);
  const [adminsList, setAdminsList] = useState<AdminUser[]>([]);
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(siteSettings);

  // Delete confirmation dialog
  const [deleteTarget, setDeleteTarget] = useState<{
    col: string;
    id: string;
    label: string;
  } | null>(null);

  // Inline create/edit modal state
  const [modalMode, setModalMode] = useState<{
    type:
      | 'service'
      | 'blog'
      | 'project'
      | 'testimonial'
      | 'faq'
      | 'customer'
      | 'payment'
      | 'media'
      | 'content'
      | 'seo'
      | 'admin'
      | null;
    editingId?: string;
    data: Record<string, string | number | boolean>;
  }>({ type: null, data: {} });

  const loadAllAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setErrorBanner(null);
    try {
      const fetchCol = async <T,>(colName: string, orderField?: string): Promise<(T & { id: string })[]> => {
        try {
          const q = orderField
            ? query(collection(db, colName), orderBy(orderField, 'desc'), limit(100))
            : query(collection(db, colName), limit(100));
          const snap = await getDocs(q);
          return snap.docs.map((d) => ({ id: d.id, ...(d.data() as T) }));
        } catch (err) {
          handleFirestoreError(err, OperationType.LIST, colName);
        }
      };

      const [
        enq,
        qts,
        srv,
        blg,
        prj,
        tst,
        fq,
        cst,
        pay,
        med,
        cnt,
        seo,
        anl,
        adm,
      ] = await Promise.all([
        fetchCol<Omit<EnquiryRecord, 'id'>>('enquiries', 'createdAt'),
        fetchCol<Omit<QuoteRecord, 'id'>>('quotes', 'createdAt'),
        fetchCol<Omit<ServiceItem, 'id'>>('services'),
        fetchCol<Omit<BlogPost, 'id'>>('blogPosts'),
        fetchCol<Omit<ProjectItem, 'id'>>('projects'),
        fetchCol<Omit<TestimonialItem, 'id'>>('testimonials'),
        fetchCol<Omit<FaqItem, 'id'>>('faqs'),
        fetchCol<Omit<CustomerRecord, 'id'>>('customers', 'createdAt'),
        fetchCol<Omit<PaymentRecord, 'id'>>('payments', 'createdAt'),
        fetchCol<Omit<MediaItem, 'id'>>('media'),
        fetchCol<Omit<SiteContentBlock, 'id'>>('siteContent'),
        fetchCol<Omit<SeoSetting, 'id'>>('seoSettings'),
        fetchCol<Omit<AnalyticsEvent, 'id'>>('analyticsEvents', 'createdAt'),
        fetchCol<Omit<AdminUser, 'id'>>('admins'),
      ]);

      setEnquiries(enq);
      setQuotes(qts);
      setServices(srv.sort((a, b) => a.sortOrder - b.sortOrder));
      setBlogPosts(blg);
      setProjects(prj);
      setTestimonials(tst.sort((a, b) => a.sortOrder - b.sortOrder));
      setFaqs(fq.sort((a, b) => a.sortOrder - b.sortOrder));
      setCustomers(cst);
      setPayments(pay);
      setMediaItems(med);
      setContentBlocks(cnt);
      setSeoList(seo);
      setAnalytics(anl);
      setAdminsList(adm);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to load admin records.');
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    setSettingsForm(siteSettings);
  }, [siteSettings]);

  useEffect(() => {
    if (isAdmin) {
      void loadAllAdminData();
      void fetch('/api/health')
        .then((r) => r.json())
        .then((d: { emailConfigured?: boolean }) => setEmailConfigured(Boolean(d.emailConfigured)))
        .catch(() => setEmailConfigured(false));
    }
  }, [isAdmin, loadAllAdminData]);

  const seedDefaultsToFirestore = async () => {
    setLoading(true);
    setBanner(null);
    setErrorBanner(null);
    try {
      for (const s of DEFAULT_SERVICES) {
        await setDoc(doc(db, 'services', s.id), {
          slug: s.slug,
          title: s.title,
          category: s.category,
          shortSummary: s.shortSummary,
          overview: s.overview,
          problemsSolved: s.problemsSolved,
          keyFeatures: s.keyFeatures,
          businessBenefits: s.businessBenefits,
          approachSteps: s.approachSteps,
          seoTitle: s.seoTitle,
          seoDescription: s.seoDescription,
          featured: s.featured,
          active: s.active,
          sortOrder: s.sortOrder,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const p of DEFAULT_PROJECTS) {
        await setDoc(doc(db, 'projects', p.id), {
          slug: p.slug,
          title: p.title,
          clientSector: p.clientSector,
          serviceCategory: p.serviceCategory,
          summary: p.summary,
          challenge: p.challenge,
          solution: p.solution,
          outcome: p.outcome,
          deliverables: p.deliverables,
          imageUrl: p.imageUrl,
          featured: p.featured,
          published: p.published,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const b of DEFAULT_BLOG_POSTS) {
        await setDoc(doc(db, 'blogPosts', b.id), {
          slug: b.slug,
          title: b.title,
          category: b.category,
          excerpt: b.excerpt,
          content: b.content,
          author: b.author,
          readTime: b.readTime,
          publishedDate: b.publishedDate,
          coverImage: b.coverImage,
          seoTitle: b.seoTitle,
          seoDescription: b.seoDescription,
          published: b.published,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const f of DEFAULT_FAQS) {
        await setDoc(doc(db, 'faqs', f.id), {
          question: f.question,
          answer: f.answer,
          category: f.category,
          serviceSlug: f.serviceSlug,
          published: f.published,
          sortOrder: f.sortOrder,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const m of DEFAULT_MEDIA) {
        await setDoc(doc(db, 'media', m.id), {
          title: m.title,
          url: m.url,
          altText: m.altText,
          category: m.category,
          publicVisible: m.publicVisible,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await setDoc(doc(db, 'siteSettings', 'main'), {
        ...DEFAULT_SITE_SETTINGS,
        updatedAt: serverTimestamp(),
      });
      await Promise.all([loadAllAdminData(), refreshPublicData()]);
      setBanner('Default commercial catalog, FAQs, media, and settings synced to Firestore.');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to initialize catalog.');
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const { col, id } = deleteTarget;
    try {
      await deleteDoc(doc(db, col, id));
      setDeleteTarget(null);
      setBanner('Record deleted.');
      await Promise.all([loadAllAdminData(), refreshPublicData()]);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `${col}/${id}`);
    }
  };

  const updateEnquiryStatus = async (item: EnquiryRecord, status: EnquiryStatus, notes?: string) => {
    try {
      await updateDoc(doc(db, 'enquiries', item.id), {
        status,
        notes: notes ?? item.notes,
        updatedAt: serverTimestamp(),
      });
      setBanner(`Enquiry from ${item.fullName} updated to "${status}".`);
      await loadAllAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `enquiries/${item.id}`);
    }
  };

  const updateQuoteStatus = async (
    item: QuoteRecord,
    status: QuoteStatus,
    estimatedAmount?: string,
    notes?: string,
  ) => {
    try {
      await updateDoc(doc(db, 'quotes', item.id), {
        status,
        estimatedAmount: estimatedAmount ?? item.estimatedAmount,
        notes: notes ?? item.notes,
        updatedAt: serverTimestamp(),
      });
      setBanner(`Quote for ${item.businessName} updated.`);
      await loadAllAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `quotes/${item.id}`);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, 'siteSettings', 'main'), {
        ...settingsForm,
        publicVisible: true,
        updatedAt: serverTimestamp(),
      });
      setBanner('Website settings saved.');
      await refreshPublicData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'siteSettings/main');
    }
  };

  const handleModalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { type, editingId, data } = modalMode;
    if (!type) return;

    const splitLines = (val: unknown) =>
      String(val || '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

    try {
      if (type === 'service') {
        const payload = {
          slug: String(data.slug || '').trim(),
          title: String(data.title || '').trim(),
          category: String(data.category || 'IT Support').trim(),
          shortSummary: String(data.shortSummary || '').trim(),
          overview: String(data.overview || '').trim(),
          problemsSolved: splitLines(data.problemsSolved),
          keyFeatures: splitLines(data.keyFeatures),
          businessBenefits: splitLines(data.businessBenefits),
          approachSteps: splitLines(data.approachSteps),
          seoTitle: String(data.seoTitle || data.title || '').trim(),
          seoDescription: String(data.seoDescription || data.shortSummary || '').trim(),
          featured: Boolean(data.featured),
          active: data.active !== false,
          sortOrder: Number(data.sortOrder || 10),
          updatedAt: serverTimestamp(),
        };
        if (editingId) {
          await updateDoc(doc(db, 'services', editingId), payload);
        } else {
          await addDoc(collection(db, 'services'), { ...payload, createdAt: serverTimestamp() });
        }
      } else if (type === 'blog') {
        const payload = {
          slug: String(data.slug || '').trim(),
          title: String(data.title || '').trim(),
          category: String(data.category || 'IT Advisory').trim(),
          excerpt: String(data.excerpt || '').trim(),
          content: String(data.content || '').trim(),
          author: String(data.author || 'Anprish Engineering Desk').trim(),
          readTime: String(data.readTime || '4 min read').trim(),
          publishedDate: String(data.publishedDate || new Date().toISOString().slice(0, 10)).trim(),
          coverImage: String(data.coverImage || '').trim(),
          seoTitle: String(data.seoTitle || data.title || '').trim(),
          seoDescription: String(data.seoDescription || data.excerpt || '').trim(),
          published: Boolean(data.published),
          updatedAt: serverTimestamp(),
        };
        if (editingId) await updateDoc(doc(db, 'blogPosts', editingId), payload);
        else await addDoc(collection(db, 'blogPosts'), { ...payload, createdAt: serverTimestamp() });
      } else if (type === 'project') {
        const payload = {
          slug: String(data.slug || '').trim(),
          title: String(data.title || '').trim(),
          clientSector: String(data.clientSector || '').trim(),
          serviceCategory: String(data.serviceCategory || '').trim(),
          summary: String(data.summary || '').trim(),
          challenge: String(data.challenge || '').trim(),
          solution: String(data.solution || '').trim(),
          outcome: String(data.outcome || '').trim(),
          deliverables: splitLines(data.deliverables),
          imageUrl: String(data.imageUrl || '').trim(),
          featured: Boolean(data.featured),
          published: data.published !== false,
          updatedAt: serverTimestamp(),
        };
        if (editingId) await updateDoc(doc(db, 'projects', editingId), payload);
        else await addDoc(collection(db, 'projects'), { ...payload, createdAt: serverTimestamp() });
      } else if (type === 'testimonial') {
        const payload = {
          clientName: String(data.clientName || '').trim(),
          role: String(data.role || '').trim(),
          company: String(data.company || '').trim(),
          quote: String(data.quote || '').trim(),
          serviceUsed: String(data.serviceUsed || '').trim(),
          published: data.published !== false,
          sortOrder: Number(data.sortOrder || 1),
          updatedAt: serverTimestamp(),
        };
        if (editingId) await updateDoc(doc(db, 'testimonials', editingId), payload);
        else await addDoc(collection(db, 'testimonials'), { ...payload, createdAt: serverTimestamp() });
      } else if (type === 'faq') {
        const payload = {
          question: String(data.question || '').trim(),
          answer: String(data.answer || '').trim(),
          category: String(data.category || 'General').trim(),
          serviceSlug: String(data.serviceSlug || '').trim(),
          published: data.published !== false,
          sortOrder: Number(data.sortOrder || 1),
          updatedAt: serverTimestamp(),
        };
        if (editingId) await updateDoc(doc(db, 'faqs', editingId), payload);
        else await addDoc(collection(db, 'faqs'), { ...payload, createdAt: serverTimestamp() });
      } else if (type === 'customer') {
        const payload = {
          companyName: String(data.companyName || '').trim(),
          contactName: String(data.contactName || '').trim(),
          email: String(data.email || '').trim(),
          phone: String(data.phone || '').trim(),
          industry: String(data.industry || '').trim(),
          planTier: String(data.planTier || 'Managed IT & AMC').trim(),
          status: String(data.status || 'active'),
          notes: String(data.notes || '').trim(),
          updatedAt: serverTimestamp(),
        };
        if (editingId) await updateDoc(doc(db, 'customers', editingId), payload);
        else await addDoc(collection(db, 'customers'), { ...payload, createdAt: serverTimestamp() });
      } else if (type === 'payment') {
        const payload = {
          invoiceNumber: String(data.invoiceNumber || '').trim(),
          customerName: String(data.customerName || '').trim(),
          customerEmail: String(data.customerEmail || '').trim(),
          servicePlan: String(data.servicePlan || '').trim(),
          amountInr: Number(data.amountInr || 0),
          currency: String(data.currency || 'INR').trim(),
          paymentMethod: String(data.paymentMethod || 'Bank Transfer / NEFT').trim(),
          status: String(data.status || 'pending'),
          transactionDate: String(data.transactionDate || new Date().toISOString().slice(0, 10)).trim(),
          notes: String(data.notes || '').trim(),
          updatedAt: serverTimestamp(),
        };
        if (editingId) await updateDoc(doc(db, 'payments', editingId), payload);
        else await addDoc(collection(db, 'payments'), { ...payload, createdAt: serverTimestamp() });
      } else if (type === 'media') {
        const payload = {
          title: String(data.title || '').trim(),
          url: String(data.url || '').trim(),
          altText: String(data.altText || '').trim(),
          category: String(data.category || 'General').trim(),
          publicVisible: data.publicVisible !== false,
          updatedAt: serverTimestamp(),
        };
        if (editingId) await updateDoc(doc(db, 'media', editingId), payload);
        else await addDoc(collection(db, 'media'), { ...payload, createdAt: serverTimestamp() });
      } else if (type === 'content') {
        const pageSlug = String(data.pageSlug || 'home').trim();
        await setDoc(doc(db, 'siteContent', pageSlug), {
          pageSlug,
          headline: String(data.headline || '').trim(),
          subheadline: String(data.subheadline || '').trim(),
          bodyText: String(data.bodyText || '').trim(),
          ctaLabel: String(data.ctaLabel || '').trim(),
          publicVisible: true,
          updatedAt: serverTimestamp(),
        });
      } else if (type === 'seo') {
        const pageSlug = String(data.pageSlug || 'home').trim();
        await setDoc(doc(db, 'seoSettings', pageSlug), {
          pageSlug,
          seoTitle: String(data.seoTitle || '').trim(),
          seoDescription: String(data.seoDescription || '').trim(),
          ogTitle: String(data.ogTitle || data.seoTitle || '').trim(),
          ogDescription: String(data.ogDescription || data.seoDescription || '').trim(),
          publicVisible: true,
          updatedAt: serverTimestamp(),
        });
      } else if (type === 'admin') {
        const uid = String(data.uid || editingId || '').trim();
        const payload = {
          email: String(data.email || '').trim(),
          name: String(data.name || '').trim(),
          role: String(data.role || 'editor') === 'super_admin' ? 'super_admin' : 'editor',
          updatedAt: serverTimestamp(),
        };
        if (editingId) {
          await updateDoc(doc(db, 'admins', editingId), {
            name: payload.name,
            role: payload.role,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(doc(db, 'admins', uid), { ...payload, createdAt: serverTimestamp() });
        }
      }

      setModalMode({ type: null, data: {} });
      setBanner('Record saved successfully.');
      await Promise.all([loadAllAdminData(), refreshPublicData()]);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Save failed. Check field formats.');
    }
  };

  // Filtered Enquiries & Quotes
  const filteredEnquiries = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();
    return enquiries.filter((item) => {
      const statusOk = statusFilter === 'all' || item.status === statusFilter;
      const textOk =
        !q ||
        item.fullName.toLowerCase().includes(q) ||
        item.businessName.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.serviceRequired.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q);
      return statusOk && textOk;
    });
  }, [enquiries, searchTerm, statusFilter]);

  const filteredQuotes = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();
    return quotes.filter((item) => {
      const statusOk = statusFilter === 'all' || item.status === statusFilter;
      const textOk =
        !q ||
        item.fullName.toLowerCase().includes(q) ||
        item.businessName.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.serviceCategory.toLowerCase().includes(q);
      return statusOk && textOk;
    });
  }, [quotes, searchTerm, statusFilter]);

  const analyticsBreakdown = useMemo(() => {
    const byType: Record<string, number> = {};
    const byPath: Record<string, number> = {};
    analytics.forEach((ev) => {
      byType[ev.eventType] = (byType[ev.eventType] || 0) + 1;
      byPath[ev.path] = (byPath[ev.path] || 0) + 1;
    });
    const topPaths = Object.entries(byPath)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
    return { byType, topPaths };
  }, [analytics]);

  if (!authReady) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-slate-50">
        <p className="text-sm text-slate-600">Verifying authentication session...</p>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <>
        <SeoHead
          pageSlug="admin"
          title="Admin Portal | Anprish Technology"
          description="Protected administrator portal for Anprish Technology operations and content management."
        />
        <div className="min-h-[75vh] bg-slate-50 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8">
            <div className="w-11 h-11 rounded-lg bg-[#0A1628] text-white flex items-center justify-center mb-5">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Anprish Admin Console</h1>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Sign in with an authorized administrator Google account to manage enquiries, quotes,
              services, projects, knowledge articles, SEO, customers, and billing records.
            </p>

            {user && !isAdmin && (
              <div className="mt-4 p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
                Signed in as <strong>{user.email}</strong>, which does not have administrator
                permissions. Sign out or contact a Super Admin to grant access.
              </div>
            )}

            <div className="mt-6 space-y-3">
              <button
                type="button"
                onClick={() => void signInAdmin()}
                className="w-full px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Sign In with Google
              </button>
              {user && (
                <button
                  type="button"
                  onClick={() => void signOutAdmin()}
                  className="w-full px-4 py-2.5 text-sm font-semibold text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50"
                >
                  Sign Out ({user.email})
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate('/')}
                className="w-full px-4 py-2 text-xs font-medium text-slate-500 hover:text-slate-800"
              >
                Return to Public Website
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  const totalRevenueInr = payments
    .filter((p) => p.status === 'paid')
    .reduce((sum, p) => sum + (Number(p.amountInr) || 0), 0);

  return (
    <>
      <SeoHead
        pageSlug="admin"
        title="Operations Console | Anprish Technology"
        description="Anprish Technology Administrator Dashboard"
      />

      <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className="w-full lg:w-64 bg-[#0A1628] text-slate-200 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-800">
          <div className="p-5 border-b border-slate-800 flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-white">Anprish Admin</p>
              <p className="text-xs text-slate-400 truncate max-w-[180px]">
                {user.email} · {adminRole}
              </p>
            </div>
          </div>

          <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setSearchTerm('');
                    setStatusFilter('all');
                  }}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:bg-[#112340] hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="p-4 border-t border-slate-800 hidden lg:block space-y-2">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="w-full px-3 py-2 text-xs font-medium text-slate-300 border border-slate-700 rounded-lg hover:bg-[#112340]"
            >
              View Public Website
            </button>
            <button
              type="button"
              onClick={() => void signOutAdmin()}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-red-300 border border-slate-700 rounded-lg hover:bg-red-950/40"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex-1 min-w-0">
          {/* Top Breadcrumb Bar */}
          <div className="bg-white border-b border-slate-200 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
            <div className="text-sm text-slate-600">
              <span>Admin Console</span>
              <span className="mx-2">/</span>
              <span className="font-semibold text-slate-900">
                {TABS.find((t) => t.id === activeTab)?.label}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => void seedDefaultsToFirestore()}
                disabled={loading}
                className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200 rounded-lg hover:bg-slate-200 whitespace-nowrap shrink-0"
              >
                Sync Default Catalog to DB
              </button>
              <button
                type="button"
                onClick={() => void loadAllAdminData()}
                disabled={loading}
                className="px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 whitespace-nowrap shrink-0"
              >
                {loading ? 'Refreshing...' : 'Refresh Data'}
              </button>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {banner && (
              <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{banner}</span>
                </div>
                <button type="button" onClick={() => setBanner(null)} className="text-emerald-700">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {errorBanner && (
              <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-900 flex items-center justify-between gap-3">
                <span>{errorBanner}</span>
                <button type="button" onClick={() => setErrorBanner(null)} className="text-red-700">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  {[
                    { label: 'Total Enquiries', value: enquiries.length, sub: `${enquiries.filter((e) => e.status === 'new').length} new` },
                    { label: 'Quote Requests', value: quotes.length, sub: `${quotes.filter((q) => q.status === 'pending').length} pending` },
                    { label: 'Active Customers', value: customers.length, sub: 'CRM accounts' },
                    { label: 'Paid Revenue (INR)', value: `₹${totalRevenueInr.toLocaleString('en-IN')}`, sub: `${payments.length} invoices` },
                  ].map((kpi) => (
                    <div key={kpi.label} className="bg-white p-5 rounded-xl border border-slate-200">
                      <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
                      <p className="mt-2 text-2xl font-bold text-slate-900 font-mono tabular-nums">
                        {kpi.value}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">{kpi.sub}</p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-white p-6 rounded-xl border border-slate-200">
                    <h2 className="text-base font-bold text-slate-900 mb-4">Recent Enquiries</h2>
                    {enquiries.length === 0 ? (
                      <p className="text-sm text-slate-500">No enquiries submitted yet.</p>
                    ) : (
                      <div className="divide-y divide-slate-100">
                        {enquiries.slice(0, 5).map((e) => (
                          <div key={e.id} className="py-3 flex items-center justify-between gap-4">
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-900 truncate">
                                {e.fullName} · {e.businessName || 'Individual'}
                              </p>
                              <p className="text-xs text-slate-500 truncate">
                                {e.serviceRequired} — {e.subject}
                              </p>
                            </div>
                            <span className="text-xs font-medium text-blue-700 capitalize shrink-0">
                              {e.status.replace('_', ' ')}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-3">
                    <h2 className="text-base font-bold text-slate-900">Email &amp; Catalog Status</h2>
                    <p className="text-sm text-slate-600">
                      Transactional Email Provider (Resend):{' '}
                      <strong className="text-slate-900">
                        {emailConfigured === null
                          ? 'Checking...'
                          : emailConfigured
                            ? 'Configured'
                            : 'Not Configured (Add RESEND_API_KEY in Secrets)'}
                      </strong>
                    </p>
                    <p className="text-sm text-slate-600">
                      Firestore Services: <strong className="font-mono tabular-nums">{services.length}</strong> · Blog
                      Posts: <strong className="font-mono tabular-nums">{blogPosts.length}</strong> · Projects:{' '}
                      <strong className="font-mono tabular-nums">{projects.length}</strong>
                    </p>
                    {services.length === 0 && (
                      <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 p-3 rounded-lg">
                        Firestore catalog collections are currently empty (the public site shows built-in defaults).
                        Click &ldquo;Sync Default Catalog to DB&rdquo; above to populate editable Firestore records.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ENQUIRIES */}
            {activeTab === 'enquiries' && (
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      type="search"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search name, email, subject..."
                      className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg w-64"
                    />
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="all">All Statuses</option>
                      <option value="new">New</option>
                      <option value="in_review">In Review</option>
                      <option value="contacted">Contacted</option>
                      <option value="resolved">Resolved</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      downloadCsv(
                        'anprish-enquiries.csv',
                        ['Date', 'Name', 'Business', 'Email', 'Phone', 'Service', 'Subject', 'Status', 'Message', 'Notes'],
                        filteredEnquiries.map((e) => [
                          formatTs(e.createdAt),
                          e.fullName,
                          e.businessName,
                          e.email,
                          e.phone,
                          e.serviceRequired,
                          e.subject,
                          e.status,
                          e.message,
                          e.notes,
                        ]),
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200 rounded-lg hover:bg-slate-200"
                  >
                    <Download className="w-4 h-4" />
                    <span>Export CSV</span>
                  </button>
                </div>

                {filteredEnquiries.length === 0 ? (
                  <div className="p-10 text-center text-sm text-slate-500">
                    No enquiries match your current filter.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                          <th className="py-3 px-4">Date</th>
                          <th className="py-3 px-4">Contact</th>
                          <th className="py-3 px-4">Service &amp; Subject</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {filteredEnquiries.map((item) => (
                          <tr key={item.id} className="hover:bg-slate-50 align-top">
                            <td className="py-3 px-4 font-mono text-xs text-slate-500 whitespace-nowrap">
                              {formatTs(item.createdAt)}
                            </td>
                            <td className="py-3 px-4">
                              <p className="font-semibold text-slate-900">{item.fullName}</p>
                              <p className="text-xs text-slate-600">{item.businessName}</p>
                              <p className="text-xs text-slate-500">
                                {item.email} · {item.phone}
                              </p>
                            </td>
                            <td className="py-3 px-4 max-w-md">
                              <p className="text-xs font-semibold text-blue-700">{item.serviceRequired}</p>
                              <p className="font-medium text-slate-900">{item.subject}</p>
                              <p className="text-xs text-slate-600 mt-1 whitespace-pre-wrap">{item.message}</p>
                            </td>
                            <td className="py-3 px-4">
                              <select
                                aria-label={`Status for ${item.fullName}`}
                                value={item.status}
                                onChange={(e) =>
                                  void updateEnquiryStatus(item, e.target.value as EnquiryStatus)
                                }
                                className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                              >
                                <option value="new">New</option>
                                <option value="in_review">In Review</option>
                                <option value="contacted">Contacted</option>
                                <option value="resolved">Resolved</option>
                                <option value="archived">Archived</option>
                              </select>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <button
                                type="button"
                                onClick={() =>
                                  setDeleteTarget({
                                    col: 'enquiries',
                                    id: item.id,
                                    label: `enquiry from ${item.fullName}`,
                                  })
                                }
                                aria-label={`Delete enquiry from ${item.fullName}`}
                                className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* QUOTES */}
            {activeTab === 'quotes' && (
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      type="search"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search business, name, scope..."
                      className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg w-64"
                    />
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="all">All Statuses</option>
                      <option value="pending">Pending</option>
                      <option value="quoted">Quoted</option>
                      <option value="approved">Approved</option>
                      <option value="declined">Declined</option>
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      downloadCsv(
                        'anprish-quotes.csv',
                        ['Date', 'Business', 'Contact', 'Email', 'Phone', 'Scope', 'Team Size', 'Budget', 'Timeline', 'Status', 'Estimate'],
                        filteredQuotes.map((q) => [
                          formatTs(q.createdAt),
                          q.businessName,
                          q.fullName,
                          q.email,
                          q.phone,
                          q.serviceCategory,
                          q.companySize,
                          q.budgetRange,
                          q.timeline,
                          q.status,
                          q.estimatedAmount,
                        ]),
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200 rounded-lg hover:bg-slate-200"
                  >
                    <Download className="w-4 h-4" />
                    <span>Export CSV</span>
                  </button>
                </div>

                {filteredQuotes.length === 0 ? (
                  <div className="p-10 text-center text-sm text-slate-500">
                    No quote requests match your filter.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                          <th className="py-3 px-4">Date</th>
                          <th className="py-3 px-4">Organization</th>
                          <th className="py-3 px-4">Scope &amp; Requirements</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {filteredQuotes.map((item) => (
                          <tr key={item.id} className="hover:bg-slate-50 align-top">
                            <td className="py-3 px-4 font-mono text-xs text-slate-500 whitespace-nowrap">
                              {formatTs(item.createdAt)}
                            </td>
                            <td className="py-3 px-4">
                              <p className="font-semibold text-slate-900">{item.businessName}</p>
                              <p className="text-xs text-slate-700">{item.fullName}</p>
                              <p className="text-xs text-slate-500">
                                {item.email} · {item.phone}
                              </p>
                            </td>
                            <td className="py-3 px-4 max-w-md">
                              <p className="text-xs font-semibold text-blue-700">
                                {item.serviceCategory} · {item.companySize} · {item.budgetRange}
                              </p>
                              <p className="text-xs text-slate-600 mt-1">{item.requirements}</p>
                            </td>
                            <td className="py-3 px-4">
                              <select
                                value={item.status}
                                onChange={(e) =>
                                  void updateQuoteStatus(item, e.target.value as QuoteStatus)
                                }
                                className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                              >
                                <option value="pending">Pending</option>
                                <option value="quoted">Quoted</option>
                                <option value="approved">Approved</option>
                                <option value="declined">Declined</option>
                              </select>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <button
                                type="button"
                                onClick={() =>
                                  setDeleteTarget({
                                    col: 'quotes',
                                    id: item.id,
                                    label: `quote for ${item.businessName}`,
                                  })
                                }
                                className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* SERVICES */}
            {activeTab === 'services' && (
              <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-slate-900">Managed Services Catalog</h2>
                  <button
                    type="button"
                    onClick={() =>
                      setModalMode({
                        type: 'service',
                        data: {
                          slug: '',
                          title: '',
                          category: 'IT Support',
                          shortSummary: '',
                          overview: '',
                          problemsSolved: '',
                          keyFeatures: '',
                          businessBenefits: '',
                          approachSteps: '',
                          seoTitle: '',
                          seoDescription: '',
                          featured: false,
                          active: true,
                          sortOrder: services.length + 1,
                        },
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Service</span>
                  </button>
                </div>

                {services.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No services stored in Firestore yet. Click &ldquo;Sync Default Catalog to DB&rdquo; or add a service.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-200 border-t border-slate-200">
                    {services.map((srv) => (
                      <div key={srv.id} className="py-3.5 flex items-center justify-between gap-4">
                        <div>
                          <p className="text-sm font-semibold text-slate-900">
                            {srv.title}{' '}
                            <span className="text-xs font-normal text-slate-500">
                              ({srv.category} · /{srv.slug})
                            </span>
                          </p>
                          <p className="text-xs text-slate-600 mt-0.5">{srv.shortSummary}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              setModalMode({
                                type: 'service',
                                editingId: srv.id,
                                data: {
                                  slug: srv.slug,
                                  title: srv.title,
                                  category: srv.category,
                                  shortSummary: srv.shortSummary,
                                  overview: srv.overview,
                                  problemsSolved: srv.problemsSolved.join('\n'),
                                  keyFeatures: srv.keyFeatures.join('\n'),
                                  businessBenefits: srv.businessBenefits.join('\n'),
                                  approachSteps: srv.approachSteps.join('\n'),
                                  seoTitle: srv.seoTitle,
                                  seoDescription: srv.seoDescription,
                                  featured: srv.featured,
                                  active: srv.active,
                                  sortOrder: srv.sortOrder,
                                },
                              })
                            }
                            className="px-3 py-1.5 text-xs font-medium border border-slate-300 rounded-md hover:bg-slate-50"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteTarget({ col: 'services', id: srv.id, label: srv.title })
                            }
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* BLOG */}
            {activeTab === 'blog' && (
              <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-slate-900">Blog &amp; Knowledge Centre</h2>
                  <button
                    type="button"
                    onClick={() =>
                      setModalMode({
                        type: 'blog',
                        data: {
                          slug: '',
                          title: '',
                          category: 'Cybersecurity',
                          excerpt: '',
                          content: '',
                          author: 'Anprish Engineering Desk',
                          readTime: '4 min read',
                          publishedDate: new Date().toISOString().slice(0, 10),
                          coverImage: '',
                          seoTitle: '',
                          seoDescription: '',
                          published: true,
                        },
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                  >
                    <Plus className="w-4 h-4" />
                    <span>New Article</span>
                  </button>
                </div>

                <div className="divide-y divide-slate-200 border-t border-slate-200">
                  {blogPosts.map((post) => (
                    <div key={post.id} className="py-3.5 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{post.title}</p>
                        <p className="text-xs text-slate-500">
                          {post.category} · {post.publishedDate} ·{' '}
                          {post.published ? 'Published' : 'Draft'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setModalMode({
                              type: 'blog',
                              editingId: post.id,
                              data: {
                                slug: post.slug,
                                title: post.title,
                                category: post.category,
                                excerpt: post.excerpt,
                                content: post.content,
                                author: post.author,
                                readTime: post.readTime,
                                publishedDate: post.publishedDate,
                                coverImage: post.coverImage,
                                seoTitle: post.seoTitle,
                                seoDescription: post.seoDescription,
                                published: post.published,
                              },
                            })
                          }
                          className="px-3 py-1.5 text-xs font-medium border border-slate-300 rounded-md hover:bg-slate-50"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteTarget({ col: 'blogPosts', id: post.id, label: post.title })
                          }
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* PROJECTS */}
            {activeTab === 'projects' && (
              <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-slate-900">Portfolio Projects</h2>
                  <button
                    type="button"
                    onClick={() =>
                      setModalMode({
                        type: 'project',
                        data: {
                          slug: '',
                          title: '',
                          clientSector: '',
                          serviceCategory: 'Network and Infrastructure',
                          summary: '',
                          challenge: '',
                          solution: '',
                          outcome: '',
                          deliverables: '',
                          imageUrl: '',
                          featured: true,
                          published: true,
                        },
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Project</span>
                  </button>
                </div>

                <div className="divide-y divide-slate-200 border-t border-slate-200">
                  {projects.map((proj) => (
                    <div key={proj.id} className="py-3.5 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{proj.title}</p>
                        <p className="text-xs text-slate-500">
                          {proj.serviceCategory} · {proj.clientSector}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setModalMode({
                              type: 'project',
                              editingId: proj.id,
                              data: {
                                slug: proj.slug,
                                title: proj.title,
                                clientSector: proj.clientSector,
                                serviceCategory: proj.serviceCategory,
                                summary: proj.summary,
                                challenge: proj.challenge,
                                solution: proj.solution,
                                outcome: proj.outcome,
                                deliverables: proj.deliverables.join('\n'),
                                imageUrl: proj.imageUrl,
                                featured: proj.featured,
                                published: proj.published,
                              },
                            })
                          }
                          className="px-3 py-1.5 text-xs font-medium border border-slate-300 rounded-md hover:bg-slate-50"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteTarget({ col: 'projects', id: proj.id, label: proj.title })
                          }
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TESTIMONIALS */}
            {activeTab === 'testimonials' && (
              <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-slate-900">
                    Verified Client Testimonials
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      setModalMode({
                        type: 'testimonial',
                        data: {
                          clientName: '',
                          role: '',
                          company: '',
                          quote: '',
                          serviceUsed: 'Managed IT Services',
                          published: true,
                          sortOrder: testimonials.length + 1,
                        },
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Testimonial</span>
                  </button>
                </div>

                {testimonials.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No testimonials published yet. Add verified client feedback here when received.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-200 border-t border-slate-200">
                    {testimonials.map((t) => (
                      <div key={t.id} className="py-3.5 flex items-center justify-between gap-4">
                        <div>
                          <p className="text-sm font-semibold text-slate-900">
                            {t.clientName} — {t.role}, {t.company}
                          </p>
                          <p className="text-xs text-slate-600 mt-1">{t.quote}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              setModalMode({
                                type: 'testimonial',
                                editingId: t.id,
                                data: {
                                  clientName: t.clientName,
                                  role: t.role,
                                  company: t.company,
                                  quote: t.quote,
                                  serviceUsed: t.serviceUsed,
                                  published: t.published,
                                  sortOrder: t.sortOrder,
                                },
                              })
                            }
                            className="px-3 py-1.5 text-xs font-medium border border-slate-300 rounded-md"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteTarget({
                                col: 'testimonials',
                                id: t.id,
                                label: t.clientName,
                              })
                            }
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* FAQS */}
            {activeTab === 'faqs' && (
              <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-slate-900">FAQ Management</h2>
                  <button
                    type="button"
                    onClick={() =>
                      setModalMode({
                        type: 'faq',
                        data: {
                          question: '',
                          answer: '',
                          category: 'General',
                          serviceSlug: '',
                          published: true,
                          sortOrder: faqs.length + 1,
                        },
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add FAQ</span>
                  </button>
                </div>

                <div className="divide-y divide-slate-200 border-t border-slate-200">
                  {faqs.map((f) => (
                    <div key={f.id} className="py-3.5 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{f.question}</p>
                        <p className="text-xs text-slate-600 mt-1">{f.answer}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setModalMode({
                              type: 'faq',
                              editingId: f.id,
                              data: {
                                question: f.question,
                                answer: f.answer,
                                category: f.category,
                                serviceSlug: f.serviceSlug,
                                published: f.published,
                                sortOrder: f.sortOrder,
                              },
                            })
                          }
                          className="px-3 py-1.5 text-xs font-medium border border-slate-300 rounded-md"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteTarget({ col: 'faqs', id: f.id, label: f.question })
                          }
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* CUSTOMERS */}
            {activeTab === 'customers' && (
              <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-slate-900">Customer Accounts</h2>
                  <button
                    type="button"
                    onClick={() =>
                      setModalMode({
                        type: 'customer',
                        data: {
                          companyName: '',
                          contactName: '',
                          email: '',
                          phone: '',
                          industry: 'Corporate Services',
                          planTier: 'Managed IT & AMC',
                          status: 'active',
                          notes: '',
                        },
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Customer</span>
                  </button>
                </div>

                {customers.length === 0 ? (
                  <p className="text-sm text-slate-500">No customer accounts recorded yet.</p>
                ) : (
                  <div className="overflow-x-auto border-t border-slate-200">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                          <th className="py-3 px-4">Company</th>
                          <th className="py-3 px-4">Contact</th>
                          <th className="py-3 px-4">Plan</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {customers.map((c) => (
                          <tr key={c.id}>
                            <td className="py-3 px-4 font-semibold text-slate-900">
                              {c.companyName}
                            </td>
                            <td className="py-3 px-4 text-xs text-slate-600">
                              {c.contactName} · {c.email}
                            </td>
                            <td className="py-3 px-4 text-xs text-slate-700">{c.planTier}</td>
                            <td className="py-3 px-4 text-xs capitalize text-blue-700">{c.status}</td>
                            <td className="py-3 px-4 text-right space-x-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setModalMode({
                                    type: 'customer',
                                    editingId: c.id,
                                    data: {
                                      companyName: c.companyName,
                                      contactName: c.contactName,
                                      email: c.email,
                                      phone: c.phone,
                                      industry: c.industry,
                                      planTier: c.planTier,
                                      status: c.status,
                                      notes: c.notes,
                                    },
                                  })
                                }
                                className="px-2.5 py-1 text-xs border border-slate-300 rounded"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setDeleteTarget({
                                    col: 'customers',
                                    id: c.id,
                                    label: c.companyName,
                                  })
                                }
                                className="p-1 text-red-600"
                              >
                                <Trash2 className="w-4 h-4 inline" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* PAYMENTS */}
            {activeTab === 'payments' && (
              <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-base font-bold text-slate-900">Payment &amp; Invoice Records</h2>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        downloadCsv(
                          'anprish-payments.csv',
                          ['Invoice', 'Customer', 'Email', 'Plan', 'Amount', 'Currency', 'Method', 'Status', 'Date'],
                          payments.map((p) => [
                            p.invoiceNumber,
                            p.customerName,
                            p.customerEmail,
                            p.servicePlan,
                            p.amountInr,
                            p.currency,
                            p.paymentMethod,
                            p.status,
                            p.transactionDate,
                          ]),
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200 rounded-lg"
                    >
                      <Download className="w-4 h-4" />
                      <span>Export CSV</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setModalMode({
                          type: 'payment',
                          data: {
                            invoiceNumber: `INV-${new Date().getFullYear()}-`,
                            customerName: '',
                            customerEmail: '',
                            servicePlan: 'Managed IT & AMC',
                            amountInr: 0,
                            currency: 'INR',
                            paymentMethod: 'Bank Transfer / NEFT',
                            status: 'paid',
                            transactionDate: new Date().toISOString().slice(0, 10),
                            notes: '',
                          },
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Log Payment</span>
                    </button>
                  </div>
                </div>

                {payments.length === 0 ? (
                  <p className="text-sm text-slate-500">No payment transaction records logged yet.</p>
                ) : (
                  <div className="overflow-x-auto border-t border-slate-200">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                          <th className="py-3 px-4">Invoice</th>
                          <th className="py-3 px-4">Customer</th>
                          <th className="py-3 px-4">Plan</th>
                          <th className="py-3 px-4 text-right">Amount</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {payments.map((p) => (
                          <tr key={p.id}>
                            <td className="py-3 px-4 font-mono text-xs text-slate-800">
                              {p.invoiceNumber}
                            </td>
                            <td className="py-3 px-4">
                              <p className="font-medium text-slate-900">{p.customerName}</p>
                              <p className="text-xs text-slate-500">{p.transactionDate}</p>
                            </td>
                            <td className="py-3 px-4 text-xs text-slate-700">{p.servicePlan}</td>
                            <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold">
                              {p.currency} {Number(p.amountInr).toLocaleString('en-IN')}
                            </td>
                            <td className="py-3 px-4 text-xs capitalize text-blue-700">{p.status}</td>
                            <td className="py-3 px-4 text-right space-x-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setModalMode({
                                    type: 'payment',
                                    editingId: p.id,
                                    data: {
                                      invoiceNumber: p.invoiceNumber,
                                      customerName: p.customerName,
                                      customerEmail: p.customerEmail,
                                      servicePlan: p.servicePlan,
                                      amountInr: p.amountInr,
                                      currency: p.currency,
                                      paymentMethod: p.paymentMethod,
                                      status: p.status,
                                      transactionDate: p.transactionDate,
                                      notes: p.notes,
                                    },
                                  })
                                }
                                className="px-2.5 py-1 text-xs border border-slate-300 rounded"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setDeleteTarget({
                                    col: 'payments',
                                    id: p.id,
                                    label: p.invoiceNumber,
                                  })
                                }
                                className="p-1 text-red-600"
                              >
                                <Trash2 className="w-4 h-4 inline" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* WEBSITE CONTENT */}
            {activeTab === 'content' && (
              <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Website Content Overrides</h2>
                    <p className="text-xs text-slate-500">
                      Customize headlines, subheadlines, and CTA labels for pages such as `home`, `about`, or `service-it-support`.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setModalMode({
                        type: 'content',
                        data: {
                          pageSlug: 'home',
                          headline: 'Reliable IT Support. Smarter Technology. Stronger Businesses.',
                          subheadline: '',
                          bodyText: '',
                          ctaLabel: 'Get Free Consultation',
                        },
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Edit / Add Page Content</span>
                  </button>
                </div>

                <div className="divide-y divide-slate-200 border-t border-slate-200">
                  {contentBlocks.map((b) => (
                    <div key={b.id} className="py-3 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-mono text-blue-700">{b.pageSlug}</p>
                        <p className="text-sm font-semibold text-slate-900">{b.headline}</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setModalMode({
                              type: 'content',
                              editingId: b.id,
                              data: {
                                pageSlug: b.pageSlug,
                                headline: b.headline,
                                subheadline: b.subheadline,
                                bodyText: b.bodyText,
                                ctaLabel: b.ctaLabel,
                              },
                            })
                          }
                          className="px-3 py-1 text-xs border border-slate-300 rounded"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteTarget({ col: 'siteContent', id: b.id, label: b.pageSlug })
                          }
                          className="p-1.5 text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SEO SETTINGS */}
            {activeTab === 'seo' && (
              <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">SEO Title &amp; Description Overrides</h2>
                    <p className="text-xs text-slate-500">
                      Set custom Meta Title, Meta Description, and OpenGraph cards per page slug (`home`, `about`, `pricing`, `contact`, `service-cybersecurity`).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setModalMode({
                        type: 'seo',
                        data: {
                          pageSlug: 'home',
                          seoTitle: '',
                          seoDescription: '',
                          ogTitle: '',
                          ogDescription: '',
                        },
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add SEO Rule</span>
                  </button>
                </div>

                <div className="divide-y divide-slate-200 border-t border-slate-200">
                  {seoList.map((s) => (
                    <div key={s.id} className="py-3 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-mono text-blue-700">{s.pageSlug}</p>
                        <p className="text-sm font-semibold text-slate-900">{s.seoTitle}</p>
                        <p className="text-xs text-slate-600">{s.seoDescription}</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setModalMode({
                              type: 'seo',
                              editingId: s.id,
                              data: {
                                pageSlug: s.pageSlug,
                                seoTitle: s.seoTitle,
                                seoDescription: s.seoDescription,
                                ogTitle: s.ogTitle,
                                ogDescription: s.ogDescription,
                              },
                            })
                          }
                          className="px-3 py-1 text-xs border border-slate-300 rounded"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteTarget({ col: 'seoSettings', id: s.id, label: s.pageSlug })
                          }
                          className="p-1.5 text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* MEDIA */}
            {activeTab === 'media' && (
              <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-slate-900">Image &amp; Media Library</h2>
                  <button
                    type="button"
                    onClick={() =>
                      setModalMode({
                        type: 'media',
                        data: { title: '', url: '', altText: '', category: 'Services', publicVisible: true },
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Register Media URL</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {mediaItems.map((m) => (
                    <div key={m.id} className="border border-slate-200 rounded-lg overflow-hidden">
                      <img
                        src={m.url}
                        alt={m.altText}
                        referrerPolicy="no-referrer"
                        className="w-full h-36 object-cover bg-slate-100"
                      />
                      <div className="p-3 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-900 truncate">{m.title}</p>
                          <p className="text-[11px] text-slate-500 truncate font-mono">{m.url}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget({ col: 'media', id: m.id, label: m.title })}
                          className="p-1 text-red-600 shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* WEBSITE SETTINGS */}
            {activeTab === 'settings' && (
              <form
                onSubmit={handleSaveSettings}
                className="bg-white rounded-xl border border-slate-200 p-6 max-w-3xl space-y-4"
              >
                <h2 className="text-base font-bold text-slate-900">Global Website Settings</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Company Name</label>
                    <input
                      type="text"
                      value={settingsForm.companyName}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, companyName: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Tagline</label>
                    <input
                      type="text"
                      value={settingsForm.tagline}
                      onChange={(e) => setSettingsForm({ ...settingsForm, tagline: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Info Email</label>
                    <input
                      type="email"
                      value={settingsForm.infoEmail}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, infoEmail: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Support Email</label>
                    <input
                      type="email"
                      value={settingsForm.supportEmail}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, supportEmail: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Sales Email</label>
                    <input
                      type="email"
                      value={settingsForm.salesEmail}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, salesEmail: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      WhatsApp International Number (digits only, e.g. 919336027467)
                    </label>
                    <input
                      type="text"
                      value={settingsForm.whatsappNumber}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Display Phone</label>
                    <input
                      type="text"
                      value={settingsForm.phoneDisplay}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, phoneDisplay: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Business Hours</label>
                    <input
                      type="text"
                      value={settingsForm.businessHours}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, businessHours: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Office Address</label>
                  <input
                    type="text"
                    value={settingsForm.officeLocation}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, officeLocation: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Registration / GSTIN Notice
                  </label>
                  <input
                    type="text"
                    value={settingsForm.registrationNotice}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, registrationNotice: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                >
                  Save Website Settings
                </button>
              </form>
            )}

            {/* ANALYTICS */}
            {activeTab === 'analytics' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-xl border border-slate-200">
                  <h2 className="text-base font-bold text-slate-900 mb-4">
                    Conversion &amp; Interaction Events (Last 100)
                  </h2>
                  <div className="divide-y divide-slate-200 text-sm">
                    {Object.entries(analyticsBreakdown.byType).length === 0 ? (
                      <p className="text-slate-500">No analytics events recorded yet.</p>
                    ) : (
                      Object.entries(analyticsBreakdown.byType).map(([evType, count]) => (
                        <div key={evType} className="py-2.5 flex justify-between">
                          <span className="capitalize text-slate-700">{evType.replaceAll('_', ' ')}</span>
                          <span className="font-mono tabular-nums font-bold text-slate-900">{count}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200">
                  <h2 className="text-base font-bold text-slate-900 mb-4">Top Visited Pages</h2>
                  <div className="divide-y divide-slate-200 text-sm">
                    {analyticsBreakdown.topPaths.length === 0 ? (
                      <p className="text-slate-500">No page views logged yet.</p>
                    ) : (
                      analyticsBreakdown.topPaths.map(([p, count]) => (
                        <div key={p} className="py-2.5 flex justify-between">
                          <span className="font-mono text-xs text-slate-700">{p}</span>
                          <span className="font-mono tabular-nums font-bold text-slate-900">{count}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ADMIN RBAC */}
            {activeTab === 'admins' && (
              <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Administrator Role Access</h2>
                    <p className="text-xs text-slate-500">
                      Super Admins can grant `super_admin` or `editor` roles by Firebase Auth UID.
                    </p>
                  </div>
                  {adminRole === 'super_admin' && (
                    <button
                      type="button"
                      onClick={() =>
                        setModalMode({
                          type: 'admin',
                          data: { uid: '', email: '', name: '', role: 'editor' },
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Admin Role</span>
                    </button>
                  )}
                </div>

                <div className="divide-y divide-slate-200 border-t border-slate-200">
                  {adminsList.map((adm) => (
                    <div key={adm.id} className="py-3 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{adm.name}</p>
                        <p className="text-xs text-slate-500">
                          {adm.email} · Role: {adm.role} · UID: {adm.id}
                        </p>
                      </div>
                      {adminRole === 'super_admin' && adm.id !== user.uid && (
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteTarget({ col: 'admins', id: adm.id, label: adm.email })
                          }
                          className="p-1.5 text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-sm w-full p-6">
            <h3 className="text-lg font-bold text-slate-900">Confirm Deletion</h3>
            <p className="mt-2 text-sm text-slate-600">
              Are you sure you want to permanently delete <strong>{deleteTarget.label}</strong>?
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-sm font-medium border border-slate-300 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void confirmDelete()}
                className="px-4 py-2 text-sm font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700"
              >
                Delete Record
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Generic Create/Edit Modal */}
      {modalMode.type && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleModalSubmit}
            className="bg-white rounded-xl border border-slate-200 max-w-xl w-full p-6 space-y-4 my-8 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-lg font-bold text-slate-900 capitalize">
                {modalMode.editingId ? 'Edit' : 'Create'} {modalMode.type}
              </h3>
              <button
                type="button"
                onClick={() => setModalMode({ type: null, data: {} })}
                className="text-slate-500 hover:text-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {Object.entries(modalMode.data).map(([key, val]) => {
              if (typeof val === 'boolean') {
                return (
                  <label key={key} className="flex items-center gap-2 text-sm text-slate-800">
                    <input
                      type="checkbox"
                      checked={val}
                      onChange={(e) =>
                        setModalMode((prev) => ({
                          ...prev,
                          data: { ...prev.data, [key]: e.target.checked },
                        }))
                      }
                    />
                    <span className="capitalize">{key}</span>
                  </label>
                );
              }
              const isMultiline = [
                'overview',
                'content',
                'problemsSolved',
                'keyFeatures',
                'businessBenefits',
                'approachSteps',
                'deliverables',
                'challenge',
                'solution',
                'outcome',
                'answer',
                'quote',
                'notes',
                'bodyText',
              ].includes(key);
              return (
                <div key={key}>
                  <label className="block text-xs font-semibold text-slate-700 mb-1 capitalize">
                    {key}
                  </label>
                  {isMultiline ? (
                    <textarea
                      rows={3}
                      value={String(val)}
                      onChange={(e) =>
                        setModalMode((prev) => ({
                          ...prev,
                          data: { ...prev.data, [key]: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  ) : (
                    <input
                      type={typeof val === 'number' ? 'number' : 'text'}
                      value={String(val)}
                      onChange={(e) =>
                        setModalMode((prev) => ({
                          ...prev,
                          data: {
                            ...prev.data,
                            [key]: typeof val === 'number' ? Number(e.target.value) : e.target.value,
                          },
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  )}
                </div>
              );
            })}

            <div className="pt-3 border-t border-slate-200 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setModalMode({ type: null, data: {} })}
                className="px-4 py-2 text-sm border border-slate-300 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                Save Record
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
