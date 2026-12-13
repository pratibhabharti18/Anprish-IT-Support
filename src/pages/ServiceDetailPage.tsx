import { useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronDown, ShieldCheck } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { BRAND_IMAGES } from '../data/defaultCatalog';
import { ContactForm } from '../components/ContactForm';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';

interface ServiceDetailPageProps {
  slug: string;
  navigate: (path: string) => void;
}

export function ServiceDetailPage({ slug, navigate }: ServiceDetailPageProps) {
  const { services, faqs, siteContent } = useApp();
  const service = services.find((s) => s.slug === slug);
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  if (!service) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="text-3xl font-bold text-slate-900">Service Not Found</h1>
        <p className="mt-3 text-slate-600">
          The requested service page could not be located. Browse our active IT services below.
        </p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="mt-6 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
        >
          Return Home
        </button>
      </div>
    );
  }

  const contentOverride = siteContent[`service-${slug}`];
  const serviceFaqs = faqs.filter((f) => f.serviceSlug === slug || f.serviceSlug === '').slice(0, 5);
  const relatedServices = services.filter((s) => s.slug !== slug).slice(0, 4);

  return (
    <>
      <SeoHead
        pageSlug={`service-${slug}`}
        title={service.seoTitle}
        description={service.seoDescription}
      />

      {/* Service Hero */}
      <section className="bg-[#0A1628] text-white py-16 lg:py-20 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <p className="text-sm font-semibold text-blue-400 mb-2">
              {service.category} · Anprish Technology
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
              {contentOverride?.headline || service.title}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
              {contentOverride?.subheadline || service.shortSummary}
            </p>
            <div className="mt-8 flex flex-wrap gap-3.5">
              <button
                type="button"
                onClick={() => navigate(`/request-quote?service=${encodeURIComponent(service.title)}`)}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
              >
                <span>{contentOverride?.ctaLabel || 'Request a Consultation'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#service-enquiry"
                className="inline-flex items-center px-5 py-3 text-sm font-semibold text-white bg-white/10 border border-white/20 rounded-lg hover:bg-white/15 transition-colors"
              >
                Submit Service Enquiry
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="aspect-[4/3] rounded-xl overflow-hidden border border-slate-800 bg-[#112340]">
              <SafeImage
                src={service.imageUrl || BRAND_IMAGES.cloudNetwork}
                alt={service.title}
                className="w-full h-full object-cover"
                fallbackTitle={service.title}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Overview & Problems We Solve */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-6 space-y-5">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Service Overview
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              {contentOverride?.bodyText || service.overview}
            </p>

            <div className="pt-4">
              <h3 className="text-lg font-bold text-slate-900 mb-3">Business Benefits</h3>
              <ul className="space-y-3">
                {service.businessBenefits.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-8">
            <div className="p-6 sm:p-7 rounded-xl bg-slate-50 border border-slate-200">
              <h2 className="text-xl font-bold text-slate-900 mb-4">Problems We Solve</h2>
              <ul className="space-y-3">
                {service.problemsSolved.map((problem) => (
                  <li key={problem} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <span className="font-mono text-xs font-semibold text-blue-600 mt-1">•</span>
                    <span>{problem}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-6 sm:p-7 rounded-xl bg-white border border-slate-200">
              <h2 className="text-xl font-bold text-slate-900 mb-4">Key Capabilities &amp; Features</h2>
              <ul className="space-y-3">
                {service.keyFeatures.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Our Approach */}
      <section className="py-16 bg-slate-50 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-sm font-semibold text-blue-600 mb-2">Delivery Methodology</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Our Approach to {service.title}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {service.approachSteps.map((step) => {
              const [heading, detail] = step.split('—').map((s) => s.trim());
              return (
                <div key={step} className="bg-white p-6 rounded-xl border border-slate-200">
                  <h3 className="text-base font-bold text-slate-900">{heading}</h3>
                  {detail && <p className="mt-2 text-sm text-slate-600 leading-relaxed">{detail}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Service FAQs */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-8 text-center">
            Frequently Asked Questions
          </h2>
          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {serviceFaqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id} className="py-4">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="w-full flex items-center justify-between gap-4 text-left py-1"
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

      {/* Inline Service Enquiry Form */}
      <section id="service-enquiry" className="py-16 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5">
            <p className="text-sm font-semibold text-blue-600 mb-2">Consult Our Specialists</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Request {service.title}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              Submit your business requirements and our team will prepare an actionable roadmap
              for your organization.
            </p>

            <div className="mt-8 pt-6 border-t border-slate-200">
              <h3 className="text-sm font-bold text-slate-900 mb-3">Related Services</h3>
              <div className="space-y-2">
                {relatedServices.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => navigate(`/services/${rel.slug}`)}
                    className="w-full text-left px-3.5 py-2.5 rounded-lg bg-white border border-slate-200 text-sm font-medium text-slate-800 hover:border-blue-400 hover:text-blue-700 transition-colors flex items-center justify-between"
                  >
                    <span>{rel.title}</span>
                    <ArrowRight className="w-4 h-4 text-slate-400" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-xl border border-slate-200">
            <ContactForm
              defaultService={service.title}
              sourcePage={`/services/${service.slug}`}
            />
          </div>
        </div>
      </section>
    </>
  );
}
