import React, { useCallback, useEffect, useRef, useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  Send,
} from 'lucide-react';
import { db } from '../lib/firebase';
import { useApp } from '../contexts/AppContext';
import { ContactForm } from '../components/ContactForm';
import { SeoHead } from '../components/SeoHead';
import { FIELD_LIMITS } from '../types/cms';

export function ContactPage() {
  const { siteSettings, trackEvent } = useApp();
  const cleanDigits = siteSettings.whatsappNumber.replace(/[^\d]/g, '') || '919336027467';

  return (
    <>
      <SeoHead
        pageSlug="contact"
        title="Contact Us – IT Support & Consultation | Anprish Technology"
        description="Get in touch with Anprish Technology for IT support, managed IT services, AMC contracts, cybersecurity, cloud, or software enquiries."
      />

      <section className="bg-[#0A1628] text-white py-16 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-blue-400 mb-2">Contact Anprish Technology</p>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white max-w-3xl">
            Talk With Our IT Engineering &amp; Solutions Team
          </h1>
          <p className="mt-4 text-base text-slate-300 max-w-2xl leading-relaxed">
            Submit an enquiry below for rapid technical assistance, managed IT consultations, or
            service partnerships.
          </p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
              <h2 className="text-lg font-bold text-slate-900">Direct Business Channels</h2>
              <div className="space-y-3 text-sm text-slate-700">
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-blue-600 shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-slate-900">Email Directory</p>
                    <p>General: {siteSettings.infoEmail}</p>
                    <p>Technical Support: {siteSettings.supportEmail}</p>
                    <p>Sales &amp; AMC: {siteSettings.salesEmail}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-blue-600 shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-slate-900">Phone</p>
                    <p>{siteSettings.phoneDisplay}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-blue-600 shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-slate-900">Operating Hours</p>
                    <p>{siteSettings.businessHours}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-blue-600 shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-slate-900">Registered Office</p>
                    <p>{siteSettings.officeLocation}</p>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <a
                  href={`https://wa.me/${cleanDigits}?text=${encodeURIComponent(
                    'Hello Anprish Technology, we need IT support assistance.',
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent('/contact', document.title, 'whatsapp_click')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#16A34A] rounded-lg hover:bg-[#15803D] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Message on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 p-6 sm:p-8 rounded-xl border border-slate-200 bg-white">
            <h2 className="text-xl font-bold text-slate-900 mb-5">Send an Enquiry</h2>
            <ContactForm sourcePage="/contact" />
          </div>
        </div>
      </section>
    </>
  );
}

interface QuoteChallenge {
  challengeId: string;
  question: string;
  expiresAt: number;
  signature: string;
}

export function RequestQuotePage() {
  const { trackEvent } = useApp();
  const params = new URLSearchParams(window.location.search);
  const initialService = params.get('service') || 'Managed IT Services';
  const initialSize = params.get('size') || '10–25 Users';

  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [companySize, setCompanySize] = useState(initialSize);
  const [serviceCategory, setServiceCategory] = useState(initialService);
  const [budgetRange, setBudgetRange] = useState('INR 25,000 – 75,000');
  const [timeline, setTimeline] = useState('Within 2 Weeks');
  const [requirements, setRequirements] = useState('');
  const [websiteHoneypot, setWebsiteHoneypot] = useState('');
  const [challengeAnswer, setChallengeAnswer] = useState('');
  const [challenge, setChallenge] = useState<QuoteChallenge | null>(null);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successNote, setSuccessNote] = useState<string | null>(null);
  const lastHashRef = useRef('');

  const fetchChallenge = useCallback(async () => {
    try {
      const resp = await fetch('/api/security/challenge');
      if (resp.ok) {
        setChallenge((await resp.json()) as QuoteChallenge);
        setChallengeAnswer('');
      }
    } catch {
      // Handled on submit
    }
  }, []);

  useEffect(() => {
    void fetchChallenge();
  }, [fetchChallenge]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessNote(null);

    if (fullName.trim().length < 2 || businessName.trim().length < 2) {
      setErrorMsg('Please enter both your full name and business name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setErrorMsg('Please provide a valid email address.');
      return;
    }
    const digits = phone.replace(/[^\d]/g, '');
    if (digits.length < 7 || digits.length > 15) {
      setErrorMsg('Please enter a valid phone number.');
      return;
    }
    if (requirements.trim().length < 10) {
      setErrorMsg('Please describe your technical requirements (at least 10 characters).');
      return;
    }
    if (!challenge || !challengeAnswer.trim()) {
      setErrorMsg('Please answer the security verification question.');
      return;
    }

    const dedupeSig = `${email.trim().toLowerCase()}|${businessName.trim().toLowerCase()}|${serviceCategory}|${requirements.trim().toLowerCase()}`;
    if (lastHashRef.current === dedupeSig) {
      setErrorMsg('Duplicate quote submission detected. Please wait before resubmitting.');
      return;
    }

    setLoading(true);
    try {
      const resp = await fetch('/api/quotes/submit-notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          businessName: businessName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          companySize,
          serviceCategory,
          budgetRange,
          timeline,
          requirements: requirements.trim(),
          websiteHoneypot,
          challengeId: challenge.challengeId,
          challengeAnswer: challengeAnswer.trim(),
          challengeSignature: challenge.signature,
          expiresAt: challenge.expiresAt,
        }),
      });
      const json = (await resp.json()) as {
        ok?: boolean;
        error?: string;
        emailConfigured?: boolean;
        adminEmailSent?: boolean;
      };
      if (!resp.ok || !json.ok) {
        setErrorMsg(json.error || 'Quote validation failed.');
        void fetchChallenge();
        return;
      }

      await addDoc(collection(db, 'quotes'), {
        fullName: fullName.trim().slice(0, FIELD_LIMITS.fullNameMax),
        businessName: businessName.trim().slice(0, FIELD_LIMITS.businessNameMax),
        email: email.trim().slice(0, FIELD_LIMITS.emailMax),
        phone: phone.trim().slice(0, FIELD_LIMITS.phoneMax),
        companySize,
        serviceCategory,
        budgetRange,
        timeline,
        requirements: requirements.trim().slice(0, FIELD_LIMITS.messageMax),
        status: 'pending',
        estimatedAmount: '',
        notes: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      lastHashRef.current = dedupeSig;
      trackEvent('/request-quote', document.title, 'quote_submit');
      setSuccessNote(
        json.emailConfigured && json.adminEmailSent
          ? 'Your quote request has been saved and confirmation emails have been sent.'
          : 'Your quote request has been securely recorded in our system. Our sales team will prepare your tailored proposal.',
      );
      setFullName('');
      setBusinessName('');
      setEmail('');
      setPhone('');
      setRequirements('');
      void fetchChallenge();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit quote request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SeoHead
        pageSlug="request-quote"
        title="Request a Commercial IT Quote | Anprish Technology"
        description="Request a customized proposal for Managed IT Services, IT AMC, Networking, Cybersecurity, Microsoft 365, or Custom Software."
      />

      <section className="bg-[#0A1628] text-white py-16 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-blue-400 mb-2">Commercial Proposal</p>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white max-w-3xl">
            Request a Tailored IT &amp; Technology Quote
          </h1>
          <p className="mt-4 text-base text-slate-300 max-w-2xl leading-relaxed">
            Share your team size, target timeline, and technical scope to receive an itemized
            commercial proposal.
          </p>
        </div>
      </section>

      <section className="py-16 bg-slate-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200 space-y-5"
          >
            <div className="hidden" aria-hidden="true">
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={websiteHoneypot}
                onChange={(e) => setWebsiteHoneypot(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="rq-name" className="block text-sm font-medium text-slate-800 mb-1.5">
                  Full Name <span className="text-red-600">*</span>
                </label>
                <input
                  id="rq-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div>
                <label htmlFor="rq-biz" className="block text-sm font-medium text-slate-800 mb-1.5">
                  Business Name <span className="text-red-600">*</span>
                </label>
                <input
                  id="rq-biz"
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="Company / Organization"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="rq-email" className="block text-sm font-medium text-slate-800 mb-1.5">
                  Business Email <span className="text-red-600">*</span>
                </label>
                <input
                  id="rq-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div>
                <label htmlFor="rq-phone" className="block text-sm font-medium text-slate-800 mb-1.5">
                  Phone Number <span className="text-red-600">*</span>
                </label>
                <input
                  id="rq-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98XXX XXXXX"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="rq-cat" className="block text-sm font-medium text-slate-800 mb-1.5">
                  Primary Service Scope
                </label>
                <select
                  id="rq-cat"
                  value={serviceCategory}
                  onChange={(e) => setServiceCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option>Managed IT Services</option>
                  <option>IT AMC and Maintenance</option>
                  <option>IT Support Services</option>
                  <option>Network and Infrastructure</option>
                  <option>Server Management</option>
                  <option>Cybersecurity Solutions</option>
                  <option>Microsoft 365 Support</option>
                  <option>Cloud Solutions</option>
                  <option>Website Development</option>
                  <option>Custom Software Development</option>
                  <option>Digital Marketing</option>
                </select>
              </div>
              <div>
                <label htmlFor="rq-size" className="block text-sm font-medium text-slate-800 mb-1.5">
                  Team / Endpoint Count
                </label>
                <select
                  id="rq-size"
                  value={companySize}
                  onChange={(e) => setCompanySize(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option>1–10 Users</option>
                  <option>10–25 Users</option>
                  <option>25–100 Users</option>
                  <option>100+ Users</option>
                  <option>5-25</option>
                  <option>25-100</option>
                  <option>100+</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="rq-budget" className="block text-sm font-medium text-slate-800 mb-1.5">
                  Estimated Budget Range
                </label>
                <select
                  id="rq-budget"
                  value={budgetRange}
                  onChange={(e) => setBudgetRange(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option>Under INR 25,000</option>
                  <option>INR 25,000 – 75,000</option>
                  <option>INR 75,000 – 2,50,000</option>
                  <option>INR 2,50,000+</option>
                  <option>International / USD Engagement</option>
                </select>
              </div>
              <div>
                <label htmlFor="rq-time" className="block text-sm font-medium text-slate-800 mb-1.5">
                  Target Timeline
                </label>
                <select
                  id="rq-time"
                  value={timeline}
                  onChange={(e) => setTimeline(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option>Immediate / Urgent</option>
                  <option>Within 2 Weeks</option>
                  <option>1–2 Months</option>
                  <option>Planning / Exploratory</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="rq-req" className="block text-sm font-medium text-slate-800 mb-1.5">
                Technical Requirements &amp; Office Locations <span className="text-red-600">*</span>
              </label>
              <textarea
                id="rq-req"
                rows={4}
                required
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                placeholder="Describe workstation count, servers, office locations, software deliverables, or SLA priorities..."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-slate-800">
                  {challenge ? challenge.question : 'Loading security check...'}
                </span>
                <button
                  type="button"
                  onClick={() => void fetchChallenge()}
                  aria-label="Refresh security challenge"
                  className="p-1.5 text-slate-500 hover:text-blue-600 rounded"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
              <input
                type="text"
                inputMode="numeric"
                required
                aria-label="Security verification answer"
                value={challengeAnswer}
                onChange={(e) => setChallengeAnswer(e.target.value)}
                placeholder="Enter answer"
                className="w-full sm:w-36 px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg font-mono tabular-nums"
              />
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800 flex items-start gap-2.5"
              >
                <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successNote && (
              <div
                role="status"
                className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 flex items-start gap-2.5"
              >
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <span>{successNote}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60 transition-colors"
            >
              <Send className="w-4 h-4" />
              <span>{loading ? 'Submitting Quote Request...' : 'Submit Quote Request'}</span>
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
