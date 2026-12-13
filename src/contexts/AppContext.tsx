import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import {
  DEFAULT_BLOG_POSTS,
  DEFAULT_FAQS,
  DEFAULT_MEDIA,
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
} from '../data/defaultCatalog';
import type {
  BlogPost,
  FaqItem,
  MediaItem,
  ProjectItem,
  SeoSetting,
  ServiceItem,
  SiteContentBlock,
  SiteSettings,
  TestimonialItem,
} from '../types/cms';

interface AppContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  adminRole: string | null;
  services: ServiceItem[];
  blogPosts: BlogPost[];
  projects: ProjectItem[];
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
  media: MediaItem[];
  siteContent: Record<string, SiteContentBlock>;
  seoSettings: Record<string, SeoSetting>;
  siteSettings: SiteSettings;
  loadingPublicData: boolean;
  signInAdmin: () => Promise<void>;
  signOutAdmin: () => Promise<void>;
  refreshPublicData: () => Promise<void>;
  trackEvent: (
    path: string,
    pageTitle: string,
    eventType: 'page_view' | 'cta_click' | 'enquiry_submit' | 'quote_submit' | 'whatsapp_click',
  ) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminRole, setAdminRole] = useState<string | null>(null);

  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(DEFAULT_BLOG_POSTS);
  const [projects, setProjects] = useState<ProjectItem[]>(DEFAULT_PROJECTS);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>(DEFAULT_FAQS);
  const [media, setMedia] = useState<MediaItem[]>(DEFAULT_MEDIA);
  const [siteContent, setSiteContent] = useState<Record<string, SiteContentBlock>>({});
  const [seoSettings, setSeoSettings] = useState<Record<string, SeoSetting>>({});
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [loadingPublicData, setLoadingPublicData] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser && currentUser.emailVerified) {
        if (currentUser.email === BOOTSTRAP_ADMIN_EMAIL) {
          setIsAdmin(true);
          setAdminRole('super_admin');
        } else {
          try {
            const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
            if (adminSnap.exists()) {
              setIsAdmin(true);
              setAdminRole((adminSnap.data().role as string) || 'editor');
            } else {
              setIsAdmin(false);
              setAdminRole(null);
            }
          } catch {
            setIsAdmin(false);
            setAdminRole(null);
          }
        }
      } else {
        setIsAdmin(false);
        setAdminRole(null);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const refreshPublicData = useCallback(async () => {
    setLoadingPublicData(true);
    try {
      const [
        srvSnap,
        blogSnap,
        projSnap,
        testSnap,
        faqSnap,
        mediaSnap,
        contentSnap,
        seoSnap,
        settingsSnap,
      ] = await Promise.allSettled([
        getDocs(query(collection(db, 'services'), where('active', '==', true), limit(50))),
        getDocs(query(collection(db, 'blogPosts'), where('published', '==', true), limit(50))),
        getDocs(query(collection(db, 'projects'), where('published', '==', true), limit(50))),
        getDocs(query(collection(db, 'testimonials'), where('published', '==', true), limit(30))),
        getDocs(query(collection(db, 'faqs'), where('published', '==', true), limit(50))),
        getDocs(query(collection(db, 'media'), where('publicVisible', '==', true), limit(50))),
        getDocs(query(collection(db, 'siteContent'), where('publicVisible', '==', true), limit(50))),
        getDocs(query(collection(db, 'seoSettings'), where('publicVisible', '==', true), limit(50))),
        getDocs(query(collection(db, 'siteSettings'), where('publicVisible', '==', true), limit(5))),
      ]);

      if (srvSnap.status === 'fulfilled' && !srvSnap.value.empty) {
        const loaded = srvSnap.value.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceItem, 'id'>) }));
        loaded.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
        setServices(loaded);
      } else {
        setServices(DEFAULT_SERVICES);
      }

      if (blogSnap.status === 'fulfilled' && !blogSnap.value.empty) {
        const loaded = blogSnap.value.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BlogPost, 'id'>) }));
        loaded.sort((a, b) => (b.publishedDate || '').localeCompare(a.publishedDate || ''));
        setBlogPosts(loaded);
      } else {
        setBlogPosts(DEFAULT_BLOG_POSTS);
      }

      if (projSnap.status === 'fulfilled' && !projSnap.value.empty) {
        setProjects(projSnap.value.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectItem, 'id'>) })));
      } else {
        setProjects(DEFAULT_PROJECTS);
      }

      if (testSnap.status === 'fulfilled') {
        const loaded = testSnap.value.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TestimonialItem, 'id'>) }));
        loaded.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
        setTestimonials(loaded);
      }

      if (faqSnap.status === 'fulfilled' && !faqSnap.value.empty) {
        const loaded = faqSnap.value.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<FaqItem, 'id'>) }));
        loaded.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
        setFaqs(loaded);
      } else {
        setFaqs(DEFAULT_FAQS);
      }

      if (mediaSnap.status === 'fulfilled' && !mediaSnap.value.empty) {
        setMedia(mediaSnap.value.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MediaItem, 'id'>) })));
      } else {
        setMedia(DEFAULT_MEDIA);
      }

      if (contentSnap.status === 'fulfilled') {
        const map: Record<string, SiteContentBlock> = {};
        contentSnap.value.docs.forEach((d) => {
          const item = { id: d.id, ...(d.data() as Omit<SiteContentBlock, 'id'>) };
          map[item.pageSlug] = item;
        });
        setSiteContent(map);
      }

      if (seoSnap.status === 'fulfilled') {
        const map: Record<string, SeoSetting> = {};
        seoSnap.value.docs.forEach((d) => {
          const item = { id: d.id, ...(d.data() as Omit<SeoSetting, 'id'>) };
          map[item.pageSlug] = item;
        });
        setSeoSettings(map);
      }

      if (settingsSnap.status === 'fulfilled' && !settingsSnap.value.empty) {
        const data = settingsSnap.value.docs[0].data() as SiteSettings;
        setSiteSettings({ ...DEFAULT_SITE_SETTINGS, ...data });
      }
    } finally {
      setLoadingPublicData(false);
    }
  }, []);

  useEffect(() => {
    void refreshPublicData();
  }, [refreshPublicData]);

  const signInAdmin = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signOutAdmin = useCallback(async () => {
    await signOut(auth);
  }, []);

  const trackEvent = useCallback(
    (
      path: string,
      pageTitle: string,
      eventType: 'page_view' | 'cta_click' | 'enquiry_submit' | 'quote_submit' | 'whatsapp_click',
    ) => {
      void addDoc(collection(db, 'analyticsEvents'), {
        path: path.slice(0, 180) || '/',
        pageTitle: pageTitle.slice(0, 180) || 'Anprish Technology',
        eventType,
        createdAt: serverTimestamp(),
      }).catch(() => {
        // Silent telemetry fallback so visitor UX is never blocked
      });
    },
    [],
  );

  // Keep orderBy referenced cleanly to avoid unused warning if needed later
  void orderBy;
  void OperationType;
  void handleFirestoreError;

  return (
    <AppContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        adminRole,
        services,
        blogPosts,
        projects,
        testimonials,
        faqs,
        media,
        siteContent,
        seoSettings,
        siteSettings,
        loadingPublicData,
        signInAdmin,
        signOutAdmin,
        refreshPublicData,
        trackEvent,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
