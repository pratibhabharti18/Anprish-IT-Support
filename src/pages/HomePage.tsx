import { useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Globe2,
  Laptop,
  Lock,
  MessageCircle,
  Network,
  Server,
  ShieldCheck,
  Code2,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { BRAND_IMAGES } from '../data/defaultCatalog';
import { ContactForm } from '../components/ContactForm';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';

interface HomePageProps {
  navigate: (path: string) => void;
}

const INDUSTRIES = [
  { name: 'Small & Medium Businesses', desc: 'Predictable IT support and workstation AMC without full-time overhead.' },
  { name: 'High-Growth Startups', desc: 'Rapid onboarding, cloud infrastructure, and device readiness for scaling teams.' },
  { name: 'Corporate & Multi-Branch Offices', desc: 'Standardized networking, VPNs, server management, and endpoint governance.' },
  { name: 'Professional Service Firms', desc: 'Secure Microsoft 365, document governance, and reliable collaboration for CA, legal, and consulting teams.' },
  { name: 'Healthcare & Diagnostic Clinics', desc: 'Stable LAN connectivity, data backup hygiene, and protected local systems.' },
  { name: 'Retail, Logistics & Warehousing', desc: 'Resilient Wi-Fi, billing workstation continuity, and multi-site VPN access.' },
];

const TECH_STACK = [
  { group: 'Operating Systems & Endpoints', items: 'Windows 10/11 · Windows Server · macOS · Ubuntu / RHEL Linux' },
  { group: 'Cloud & Productivity', items: 'Microsoft 365 · Exchange Online · SharePoint · Azure · AWS · Google Cloud' },
  { group: 'Networking & Perimeter', items: 'Managed VLAN Switching · Enterprise Wi-Fi · IPSec & SSL VPN · Next-Gen Firewalls' },
  { group: 'Security & Continuity', items: 'Endpoint Detection (EDR) · MFA · SPF/DKIM/DMARC · 3-2-1 Immutable Backups' },
  { group: 'Web, Apps & Growth', items: 'React & TypeScript · Node.js & REST APIs · Cloud Databases · Technical SEO & Google Ads' },
];

export function HomePage({ navigate }: HomePageProps) {
  const { services, projects, testimonials, faqs, siteContent, siteSettings, trackEvent } = useApp();
  const [openFaqId, setOpenFaqId] = useState<string | null>(faqs[0]?.id || null);

  const homeOverride = siteContent['home'];
  const featuredServices = services.slice(0, 6);
  const featuredProjects = projects.slice(0, 3);
  const cleanDigits = siteSettings.whatsappNumber.replace(/[^\d]/g, '') || '919336027467';
  const whatsappUrl = `https://wa.me/${cleanDigits}?text=${encodeURIComponent(
    'Hello Anprish Technology, we would like to request an IT consultation.',
  )}`;

  return (
    <>
      <SeoHead
        pageSlug="home"
        title="Anprish Technology – Reliable IT Support & Managed IT Services"
        description="Empowering businesses with reliable IT support, managed services, networking, cybersecurity, cloud solutions, and custom software across India."
      />

      {/* Hero Section */}
      <section className="bg-[#0A1628] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-sm font-medium text-blue-400 mb-3">
                Anprish Technology · {siteSettings.tagline}
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-[52px] font-bold tracking-tight leading-[1.12] text-white">
                {homeOverride?.headline || 'Reliable IT Support. Smarter Technology. Stronger Businesses.'}
              </h1>
              <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
                {homeOverride?.subheadline ||
                  'Empowering businesses with reliable IT support, managed services, networking, cybersecurity and digital transformation solutions.'}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => {
                    trackEvent('/', 'Home', 'cta_click');
                    navigate('/contact');
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                >
                  <span>{homeOverride?.ctaLabel || 'Get Free Consultation'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/services/it-support')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-white/10 border border-white/20 rounded-lg hover:bg-white/15 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Request IT Support</span>
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent('/', 'Home', 'whatsapp_click')}
                  className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-emerald-300 hover:text-emerald-200 transition-colors whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp Us</span>
                </a>
              </div>

              <div className="mt-10 pt-6 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-slate-300">
                <div>
                  <p className="font-semibold text-white">Primary Market: India</p>
                  <p className="text-xs text-slate-400 mt-0.5">Remote &amp; On-Site Business Coverage</p>
                </div>
                <div>
                  <p className="font-semibold text-white">End-to-End Accountability</p>
                  <p className="text-xs text-slate-400 mt-0.5">Hardware, Network, Cloud &amp; Software</p>
                </div>
                <div>
                  <p className="font-semibold text-white">International Readiness</p>
                  <p className="text-xs text-slate-400 mt-0.5">Encrypted Remote Operations</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="h-full min-h-[280px] rounded-xl overflow-hidden border border-slate-800 bg-[#112340]">
                <SafeImage
                  src={BRAND_IMAGES.hero}
                  alt="Anprish Technology corporate IT operations center and server corridor"
                  className="w-full h-full object-cover"
                  fallbackTitle="Anprish Technology Operations Center"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Services Overview */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-blue-600 mb-2">Core Capabilities</p>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight">
                Comprehensive IT Support &amp; Technology Solutions
              </h2>
              <p className="mt-3 text-base text-slate-600 leading-relaxed">
                From daily workstation troubleshooting and office networking to cybersecurity,
                Microsoft 365, and custom software development—one trusted partner for your full stack.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/pricing')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0"
            >
              <span>Compare Service Plans</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredServices.map((srv, idx) => (
              <div
                key={srv.id}
                className={`group flex flex-col justify-between p-7 rounded-xl border border-slate-200 bg-white hover:border-blue-300 transition-colors ${
                  idx === 0 || idx === 3 ? 'md:col-span-2 lg:col-span-1' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-4">
                    <span className="font-mono tabular-nums font-semibold text-blue-600">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span>{srv.category}</span>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                    {srv.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">{srv.shortSummary}</p>
                  <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                    {srv.keyFeatures.slice(0, 3).map((feat) => (
                      <li key={feat} className="flex items-start gap-2 text-xs text-slate-700">
                        <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => navigate(`/services/${srv.slug}`)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-800"
                  >
                    <span>Explore {srv.title}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Full 13-Service Quick Directory */}
          <div className="mt-10 p-6 sm:p-8 rounded-xl bg-slate-50 border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-4">
              Complete Service Directory ({services.length} Specialized Practice Areas)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {services.map((srv) => (
                <button
                  key={srv.id}
                  type="button"
                  onClick={() => navigate(`/services/${srv.slug}`)}
                  className="text-left px-3.5 py-2.5 rounded-lg bg-white border border-slate-200 text-sm font-medium text-slate-800 hover:border-blue-400 hover:text-blue-700 transition-colors flex items-center justify-between gap-2"
                >
                  <span className="truncate">{srv.title}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Anprish Technology */}
      <section className="py-16 lg:py-24 bg-slate-50 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-sm font-semibold text-blue-600 mb-2">Why Choose Anprish Technology</p>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight">
              Built for Operational Reliability and Commercial Clarity
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: Laptop,
                title: 'Single-Point Accountability',
                text: 'No finger-pointing between ISP, hardware vendor, email admin, and web developer—we coordinate your entire stack.',
              },
              {
                icon: ShieldCheck,
                title: 'Security-First Operations',
                text: 'MFA, SPF/DKIM/DMARC email authentication, endpoint hardening, and tested backups built into daily operations.',
              },
              {
                icon: Network,
                title: 'Remote Speed + On-Site Depth',
                text: 'Encrypted remote troubleshooting resolves software faults fast, backed by hands-on field engineers when hardware needs care.',
              },
              {
                icon: Globe2,
                title: 'Transparent Commercial Terms',
                text: 'Clear scope definitions, documented asset logs, and honest advisory tailored for Indian SMEs and global teams.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="bg-white p-6 rounded-xl border border-slate-200">
                  <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Industries & Working Process */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-6">
            <p className="text-sm font-semibold text-blue-600 mb-2">Industries We Serve</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-6">
              Tailored Support Across Modern Business Sectors
            </h2>
            <div className="divide-y divide-slate-200 border-y border-slate-200">
              {INDUSTRIES.map((ind) => (
                <div key={ind.name} className="py-4">
                  <h3 className="text-base font-semibold text-slate-900">{ind.name}</h3>
                  <p className="mt-1 text-sm text-slate-600">{ind.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <p className="text-sm font-semibold text-blue-600 mb-2">Our Working Process</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-6">
              Structured Engagement From Audit to Ongoing Care
            </h2>
            <div className="space-y-4">
              {[
                {
                  step: '01. Infrastructure & Requirement Audit',
                  body: 'We inspect your endpoints, network topology, Microsoft 365/cloud accounts, and security gaps before recommending any changes.',
                },
                {
                  step: '02. Clear Scope & Commercial Proposal',
                  body: 'You receive a transparent plan detailing preventive schedules, support channels, and exact deliverables.',
                },
                {
                  step: '03. Onboarding, Stabilization & Hardening',
                  body: 'We resolve pre-existing bottlenecks, standardize backups and security baselines, and document your IT inventory.',
                },
                {
                  step: '04. Proactive Support & Growth Advisory',
                  body: 'Ongoing remote/on-site support paired with periodic technology reviews as your team expands.',
                },
              ].map((proc) => (
                <div key={proc.step} className="p-5 rounded-xl border border-slate-200 bg-slate-50">
                  <h3 className="text-base font-bold text-slate-900">{proc.step}</h3>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{proc.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Technology Expertise */}
      <section className="py-16 bg-[#0A1628] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <p className="text-sm font-semibold text-blue-400 mb-2">Technology Expertise</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mb-6">
                Platforms &amp; Infrastructure We Manage Daily
              </h2>
              <div className="divide-y divide-slate-800 border-y border-slate-800">
                {TECH_STACK.map((row) => (
                  <div
                    key={row.group}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <span className="text-sm font-semibold text-white">{row.group}</span>
                    <span className="text-sm text-slate-300">{row.items}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              <div className="rounded-xl overflow-hidden border border-slate-800 aspect-[4/3]">
                <SafeImage
                  src={BRAND_IMAGES.cybersecurity}
                  alt="Cybersecurity monitoring workspace"
                  className="w-full h-full object-cover"
                  fallbackTitle="Cybersecurity"
                />
              </div>
              <div className="rounded-xl overflow-hidden border border-slate-800 aspect-[4/3]">
                <SafeImage
                  src={BRAND_IMAGES.cloudNetwork}
                  alt="Structured enterprise server rack"
                  className="w-full h-full object-cover"
                  fallbackTitle="Networking"
                />
              </div>
              <div className="col-span-2 p-5 rounded-xl bg-[#112340] border border-slate-800 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Server className="w-6 h-6 text-blue-400 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-white">Infrastructure + Custom Software</p>
                    <p className="text-xs text-slate-300">End-to-end engineering under one roof</p>
                  </div>
                </div>
                <Code2 className="w-5 h-5 text-blue-400 shrink-0" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Projects */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-sm font-semibold text-blue-600 mb-2">Solution Blueprints &amp; Projects</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Featured Infrastructure &amp; Digital Implementations
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/projects')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0"
            >
              <span>View All Projects</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredProjects.map((proj) => (
              <article
                key={proj.id}
                className="rounded-xl border border-slate-200 overflow-hidden bg-white flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                    <SafeImage
                      src={proj.imageUrl}
                      alt={proj.title}
                      className="w-full h-full object-cover"
                      fallbackTitle={proj.serviceCategory}
                    />
                  </div>
                  <div className="p-6">
                    <p className="text-xs text-slate-500 mb-2">
                      {proj.serviceCategory} · {proj.clientSector}
                    </p>
                    <h3 className="text-lg font-bold text-slate-900">{proj.title}</h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">{proj.summary}</p>
                  </div>
                </div>
                <div className="px-6 pb-6">
                  <button
                    type="button"
                    onClick={() => navigate('/projects')}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-800"
                  >
                    <span>Read Implementation Details</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Editable Customer Testimonials */}
      <section className="py-16 bg-slate-50 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-sm font-semibold text-blue-600 mb-2">Client Feedback</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Verified Client Testimonials
            </h2>
          </div>

          {testimonials.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {testimonials.map((t) => (
                <blockquote
                  key={t.id}
                  className="bg-white p-6 rounded-xl border border-slate-200 flex flex-col justify-between"
                >
                  <p className="text-sm text-slate-700 leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                  <footer className="mt-5 pt-4 border-t border-slate-100">
                    <p className="text-sm font-bold text-slate-900">{t.clientName}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {t.role} · {t.company} · {t.serviceUsed}
                    </p>
                  </footer>
                </blockquote>
              ))}
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="max-w-2xl">
                <h3 className="text-base font-bold text-slate-900">
                  Genuine Client Testimonials Section (Editable in Admin Dashboard)
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  In accordance with our transparency standards, Anprish Technology does not display
                  fabricated reviews. Verified client testimonials published via the Admin Dashboard
                  appear automatically in this section.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-800 bg-slate-100 border border-slate-200 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
              >
                <Lock className="w-4 h-4 text-blue-600" />
                <span>Manage in Admin</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-sm font-semibold text-blue-600 mb-2">Frequently Asked Questions</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Answers to Common Business IT Questions
            </h2>
          </div>

          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {faqs.slice(0, 6).map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id} className="py-4">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="w-full flex items-center justify-between gap-4 text-left py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
                  >
                    <span className="text-base font-semibold text-slate-900">{faq.question}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-500 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-blue-600' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2.5 text-sm text-slate-600 leading-relaxed pr-8">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final Contact CTA */}
      <section className="py-16 lg:py-24 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5">
            <p className="text-sm font-semibold text-blue-600 mb-2">Start a Conversation</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Ready for Dependable Business IT Support?
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              Share your current infrastructure challenges, workstation count, or software goals.
              Our solutions specialists respond with clear recommendations and zero sales pressure.
            </p>
            <div className="mt-6 space-y-3 text-sm text-slate-700">
              <p>
                <span className="font-semibold text-slate-900">General Enquiries:</span>{' '}
                {siteSettings.infoEmail}
              </p>
              <p>
                <span className="font-semibold text-slate-900">Technical Helpdesk:</span>{' '}
                {siteSettings.supportEmail}
              </p>
              <p>
                <span className="font-semibold text-slate-900">Commercial &amp; AMC Sales:</span>{' '}
                {siteSettings.salesEmail}
              </p>
            </div>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => navigate('/request-quote')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors"
              >
                <span>Need a Detailed Project Quote?</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-xl border border-slate-200">
            <ContactForm sourcePage="/" compact />
          </div>
        </div>
      </section>
    </>
  );
}
