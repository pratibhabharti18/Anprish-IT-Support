import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { SeoHead } from '../components/SeoHead';

function LegalShell({
  pageSlug,
  title,
  description,
  children,
}: {
  pageSlug: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <SeoHead
        pageSlug={pageSlug}
        title={`${title} | Anprish Technology`}
        description={description}
      />
      <section className="bg-[#0A1628] text-white py-14 border-b border-slate-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-blue-400 mb-2">Legal &amp; Compliance</p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">{title}</h1>
          <p className="mt-2 text-sm text-slate-400">Effective Date: 2026 · Anprish Technology</p>
        </div>
      </section>
      <section className="py-14 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 text-sm sm:text-base text-slate-700 leading-relaxed">
          {children}
        </div>
      </section>
    </>
  );
}

export function PrivacyPolicyPage() {
  const { siteSettings } = useApp();
  return (
    <LegalShell
      pageSlug="privacy-policy"
      title="Privacy Policy"
      description="How Anprish Technology collects, uses, secures, and protects personal and business contact information."
    >
      <h2 className="text-xl font-bold text-slate-900">1. Information We Collect</h2>
      <p>
        When you submit a contact enquiry or quote request on Anprish Technology, we collect the
        information you voluntarily provide: your full name, business name, email address, phone
        number, selected service scope, and technical message details.
      </p>
      <h2 className="text-xl font-bold text-slate-900">2. How We Use Information</h2>
      <p>
        Submitted contact and quote details are used strictly to respond to your service request,
        prepare technical proposals, deliver contracted IT support, and send requested confirmation
        notices. We do not sell, rent, or trade client data to third-party marketers.
      </p>
      <h2 className="text-xl font-bold text-slate-900">3. Data Storage &amp; Security Controls</h2>
      <p>
        Records are stored using encrypted transport (HTTPS) and role-restricted cloud database
        controls accessible only to authorized Anprish Technology administrators.
      </p>
      <h2 className="text-xl font-bold text-slate-900">4. Your Rights &amp; Contact</h2>
      <p>
        You may request access, correction, or deletion of your contact records at any time by
        emailing <strong>{siteSettings.infoEmail}</strong>.
      </p>
    </LegalShell>
  );
}

export function TermsPage() {
  const { siteSettings } = useApp();
  return (
    <LegalShell
      pageSlug="terms-and-conditions"
      title="Terms and Conditions"
      description="Commercial terms governing website usage, IT support engagements, and managed service proposals with Anprish Technology."
    >
      <h2 className="text-xl font-bold text-slate-900">1. Scope of Website &amp; Proposals</h2>
      <p>
        Information presented on this website describes the general capabilities of Anprish
        Technology. Formal service-level commitments, pricing, and deliverables are governed by the
        signed commercial proposal, Master Service Agreement (MSA), or Annual Maintenance Contract
        (AMC) executed between Anprish Technology and the client organization.
      </p>
      <h2 className="text-xl font-bold text-slate-900">2. Client Responsibilities</h2>
      <p>
        Clients agree to provide authorized system access, accurate hardware/software licensing
        details, and timely points of contact when engaging remote or on-site engineering teams.
      </p>
      <h2 className="text-xl font-bold text-slate-900">3. Intellectual Property</h2>
      <p>
        All website content, architectural blueprints, and branding remain the property of Anprish
        Technology unless explicitly assigned under a custom software development agreement.
      </p>
      <h2 className="text-xl font-bold text-slate-900">4. Governing Contact</h2>
      <p>
        Questions regarding these terms may be directed to <strong>{siteSettings.salesEmail}</strong>.
      </p>
    </LegalShell>
  );
}

export function CookiePolicyPage() {
  return (
    <LegalShell
      pageSlug="cookie-policy"
      title="Cookie Policy"
      description="Cookie and browser storage usage policy for Anprish Technology."
    >
      <h2 className="text-xl font-bold text-slate-900">1. Essential Functionality</h2>
      <p>
        Anprish Technology uses strictly necessary browser storage and authentication tokens solely to
        support secure administrator login sessions, anti-spam form verification, and reliable page
        navigation.
      </p>
      <h2 className="text-xl font-bold text-slate-900">2. First-Party Usage Telemetry</h2>
      <p>
        We log anonymized page-navigation events to understand which IT services visitors explore
        most frequently. We do not embed invasive cross-site advertising trackers.
      </p>
      <h2 className="text-xl font-bold text-slate-900">3. Managing Browser Preferences</h2>
      <p>
        You may clear or restrict cookies and site data at any time through your web browser privacy
        settings.
      </p>
    </LegalShell>
  );
}

export function RefundPolicyPage() {
  const { siteSettings } = useApp();
  return (
    <LegalShell
      pageSlug="refund-policy"
      title="Refund and Cancellation Policy"
      description="Commercial refund, cancellation, and AMC/project milestone terms for Anprish Technology."
    >
      <h2 className="text-xl font-bold text-slate-900">1. Managed IT &amp; AMC Retainers</h2>
      <p>
        Recurring Managed IT and Annual Maintenance Contract (AMC) agreements may be cancelled with
        written advance notice as specified in your signed service schedule (typically 30 days).
        Unused prepaid full-month retainer periods beyond the notice period are evaluated on a
        pro-rata basis excluding already procured third-party licenses.
      </p>
      <h2 className="text-xl font-bold text-slate-900">2. Software, Cloud &amp; Third-Party Licenses</h2>
      <p>
        Third-party software subscriptions (such as Microsoft 365 licenses, SSL certificates, domain
        registrations, cloud compute charges, or hardware components) are non-refundable once
        provisioned in the vendor portal.
      </p>
      <h2 className="text-xl font-bold text-slate-900">3. Custom Development Milestones</h2>
      <p>
        Custom website and software projects are billed against completed discovery and delivery
        milestones. Work already delivered and approved is non-refundable.
      </p>
      <h2 className="text-xl font-bold text-slate-900">4. Billing Enquiries</h2>
      <p>
        For invoice or cancellation queries, contact <strong>{siteSettings.salesEmail}</strong>.
      </p>
    </LegalShell>
  );
}

export function NotFoundPage({ navigate }: { navigate: (path: string) => void }) {
  return (
    <>
      <SeoHead
        pageSlug="404"
        title="Page Not Found (404) | Anprish Technology"
        description="The requested page could not be found on Anprish Technology."
      />
      <section className="py-24 bg-white">
        <div className="max-w-xl mx-auto px-4 text-center">
          <p className="text-sm font-mono font-semibold text-blue-600 mb-2">Error 404</p>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            Page Not Found
          </h1>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            The page you requested may have been moved or does not exist. Explore our IT services or
            return to the homepage.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="px-5 py-2.5 text-sm font-semibold text-slate-800 border border-slate-300 rounded-lg hover:bg-slate-50"
            >
              Contact Support
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
