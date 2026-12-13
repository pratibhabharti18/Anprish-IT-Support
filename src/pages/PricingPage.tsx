import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';

interface PricingPageProps {
  navigate: (path: string) => void;
}

const PLANS = [
  {
    name: 'Essential IT Support',
    audience: 'For small teams & growing startups (5–25 endpoints)',
    billingNote: 'Custom monthly or per-incident commercial proposal',
    summary:
      'Reliable remote L1/L2 troubleshooting and scheduled workstation checkups without the cost of an internal IT hire.',
    limits: [
      'Remote desk & software troubleshooting (Windows / macOS)',
      'Microsoft 365 & business email administration',
      'Standard antivirus & browser hygiene configuration',
      'Monthly workstation health & asset summary',
    ],
    recommended: false,
  },
  {
    name: 'Managed IT & Office AMC',
    audience: 'For SMEs & established corporate offices (25–150 endpoints)',
    billingNote: 'Annual Maintenance Contract (Comprehensive or Non-Comprehensive)',
    summary:
      'Proactive infrastructure monitoring, automated patching, scheduled on-site visits, and priority remote helpdesk.',
    limits: [
      'Proactive endpoint & server monitoring with patch management',
      'Combined priority remote helpdesk + scheduled on-site visits',
      'Firewall, Wi-Fi, and LAN/switch administration',
      'Quarterly IT asset audit and verified backup checks',
    ],
    recommended: true,
  },
  {
    name: 'Enterprise Security & Cloud Ops',
    audience: 'For multi-branch organizations & compliance-driven teams',
    billingNote: 'Tailored SLA scope based on infrastructure complexity',
    summary:
      'Dedicated multi-site network governance, layered cybersecurity, cloud workload ops, and custom software integration.',
    limits: [
      'Multi-branch VPN, VLAN segmentation & redundant firewall policy',
      'Managed EDR, email phishing protection & vulnerability assessments',
      'Cloud architecture & disaster recovery testing (Azure / AWS / GCP)',
      'Custom web applications, API workflows & priority escalation',
    ],
    recommended: false,
  },
];

export function PricingPage({ navigate }: PricingPageProps) {
  const [teamSize, setTeamSize] = useState<'5-25' | '25-100' | '100+'>('25-100');

  return (
    <>
      <SeoHead
        pageSlug="pricing"
        title="IT Support & Managed Service Plans | Anprish Technology"
        description="Explore transparent IT Support, Managed IT, and IT AMC service plans for SMEs, startups, and corporate offices in India."
      />

      <section className="bg-[#0A1628] text-white py-16 lg:py-20 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-blue-400 mb-2">Pricing &amp; Engagement Models</p>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white max-w-3xl">
            Predictable IT Service Plans Tailored to Your Team Size
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            Because every business has a distinct mix of laptops, servers, cloud licenses, and
            on-site locations, we scope transparent commercial proposals matched to your exact
            infrastructure—with zero hidden diagnostic fees.
          </p>

          <div className="mt-8 inline-flex items-center gap-1 p-1 bg-[#112340] border border-slate-700 rounded-lg">
            {[
              { id: '5-25', label: '5–25 Endpoints' },
              { id: '25-100', label: '25–100 Endpoints' },
              { id: '100+', label: '100+ Endpoints' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTeamSize(opt.id as '5-25' | '25-100' | '100+')}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  teamSize === opt.id
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {PLANS.map((plan) => (
              <div
                key={plan.name}
                className={`p-7 rounded-xl border flex flex-col justify-between ${
                  plan.recommended
                    ? 'border-blue-600 bg-slate-50'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div>
                  <p className="text-xs font-semibold text-blue-600 mb-2">{plan.audience}</p>
                  <h2 className="text-2xl font-bold text-slate-900">{plan.name}</h2>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{plan.summary}</p>
                  <p className="mt-4 pt-4 border-t border-slate-200 text-xs font-semibold text-slate-800">
                    {plan.billingNote}
                  </p>

                  <ul className="mt-5 space-y-3">
                    {plan.limits.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 pt-5 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        `/request-quote?service=${encodeURIComponent(plan.name)}&size=${encodeURIComponent(teamSize)}`,
                      )
                    }
                    className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold rounded-lg transition-colors ${
                      plan.recommended
                        ? 'bg-blue-600 text-white hover:bg-blue-700'
                        : 'bg-[#0A1628] text-white hover:bg-blue-700'
                    }`}
                  >
                    <span>Request Proposal for {teamSize} Seats</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Scope Comparison Matrix */}
          <div className="mt-16 overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-900">
                  <th className="py-3.5 px-5 font-semibold">Operational Capability</th>
                  <th className="py-3.5 px-5 font-semibold">Essential Support</th>
                  <th className="py-3.5 px-5 font-semibold">Managed IT &amp; AMC</th>
                  <th className="py-3.5 px-5 font-semibold">Enterprise Ops</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700">
                <tr>
                  <td className="py-3.5 px-5 font-medium text-slate-900">Remote Helpdesk Channels</td>
                  <td className="py-3.5 px-5">Email, Ticket &amp; Phone</td>
                  <td className="py-3.5 px-5">Priority Ticket, Phone &amp; WhatsApp</td>
                  <td className="py-3.5 px-5">Dedicated Escalation Desk</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-5 font-medium text-slate-900">On-Site Engineering Visits</td>
                  <td className="py-3.5 px-5">On-demand scheduled</td>
                  <td className="py-3.5 px-5">Scheduled preventive + urgent</td>
                  <td className="py-3.5 px-5">Multi-site priority dispatch</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-5 font-medium text-slate-900">OS &amp; Security Patching</td>
                  <td className="py-3.5 px-5">Advisory checkups</td>
                  <td className="py-3.5 px-5">Automated monthly rollout</td>
                  <td className="py-3.5 px-5">Policy-enforced + EDR</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-5 font-medium text-slate-900">Asset &amp; License Inventory</td>
                  <td className="py-3.5 px-5">Initial baseline list</td>
                  <td className="py-3.5 px-5">Quarterly updated register</td>
                  <td className="py-3.5 px-5">Full lifecycle governance</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-5 font-medium text-slate-900">Backup &amp; Recovery Audits</td>
                  <td className="py-3.5 px-5">Optional add-on</td>
                  <td className="py-3.5 px-5">Included monthly verification</td>
                  <td className="py-3.5 px-5">Scheduled DR restore drills</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
