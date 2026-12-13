import { ArrowRight, CheckCircle2, Globe2, Shield, Users } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { BRAND_IMAGES } from '../data/defaultCatalog';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';

interface AboutPageProps {
  navigate: (path: string) => void;
}

export function AboutPage({ navigate }: AboutPageProps) {
  const { siteContent, siteSettings } = useApp();
  const override = siteContent['about'];

  return (
    <>
      <SeoHead
        pageSlug="about"
        title="About Anprish Technology – IT Support & Managed Technology Partner"
        description="Learn about Anprish Technology, our mission, core engineering values, and how we deliver reliable IT support and digital solutions in India and internationally."
      />

      <section className="bg-[#0A1628] text-white py-16 lg:py-20 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <p className="text-sm font-semibold text-blue-400 mb-2">About Anprish Technology</p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
              {override?.headline || 'Innovate with Purpose. Connect with Trust. Grow Together.'}
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
              {override?.subheadline ||
                'Anprish Technology is a commercial IT support, managed services, cybersecurity, and digital solutions partner committed to keeping growing businesses resilient, secure, and productive.'}
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="aspect-[4/3] rounded-xl overflow-hidden border border-slate-800">
              <SafeImage
                src={BRAND_IMAGES.teamCollab}
                alt="Anprish Technology IT systems architects collaborating"
                className="w-full h-full object-cover"
                fallbackTitle="Anprish Technology Team"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Who We Are &amp; How We Serve Businesses
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              {override?.bodyText ||
                'Small and mid-sized businesses, startups, and corporate offices often struggle between two extremes: unreliable freelance technicians who only respond after systems crash, or rigid enterprise consultancies priced out of reach. Anprish Technology bridges that gap with disciplined engineering, transparent communication, and practical technology governance.'}
            </p>
            <p className="text-base text-slate-600 leading-relaxed">
              Headquartered for Pan-India business delivery and architected for international
              remote operations, we manage daily IT helpdesk support, Annual Maintenance Contracts
              (AMC), LAN/Wi-Fi networks, servers, cybersecurity hardening, Microsoft 365
              administration, custom software, and digital growth.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
              {[
                'Practical, vendor-neutral engineering recommendations',
                'Clear documentation of every network, server, and asset',
                'Combined remote responsiveness and on-site execution',
                'Honest commercial proposals without hidden clauses',
              ].map((point) => (
                <div key={point} className="flex items-start gap-2.5 p-4 rounded-lg bg-slate-50 border border-slate-200">
                  <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-800">{point}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 rounded-xl border border-slate-200 bg-slate-50">
              <div className="flex items-center gap-2.5 mb-3">
                <Shield className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-bold text-slate-900">Our Mission</h3>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                To eliminate technology friction for businesses by delivering dependable IT support,
                proactive infrastructure care, and secure digital systems that teams can trust every
                working day.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-slate-200 bg-slate-50">
              <div className="flex items-center gap-2.5 mb-3">
                <Globe2 className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-bold text-slate-900">Market Focus</h3>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                Primary Market: Businesses across India (SMEs, startups, corporate offices,
                professional services). Future &amp; Remote Market: International organizations seeking
                dedicated remote managed IT and software engineering.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-slate-200 bg-white">
              <div className="flex items-center gap-2.5 mb-3">
                <Users className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-bold text-slate-900">Company Information (Editable)</h3>
              </div>
              <div className="space-y-2 text-sm text-slate-600">
                <p>
                  <strong className="text-slate-900">Location:</strong> {siteSettings.officeLocation}
                </p>
                <p>
                  <strong className="text-slate-900">Support Hours:</strong> {siteSettings.businessHours}
                </p>
                <p>
                  <strong className="text-slate-900">Registration:</strong> {siteSettings.registrationNotice}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Looking for a Long-Term IT Partner?
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Schedule an infrastructure consultation or request a tailored proposal for your team.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <span>Contact Our Team</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/request-quote')}
              className="px-5 py-2.5 text-sm font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors"
            >
              Request a Quote
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
