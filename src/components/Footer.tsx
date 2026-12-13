import { useApp } from '../contexts/AppContext';

interface FooterProps {
  navigate: (path: string) => void;
}

export function Footer({ navigate }: FooterProps) {
  const { siteSettings } = useApp();

  const link = (label: string, path: string) => (
    <li key={path}>
      <a
        href={path}
        onClick={(e) => {
          e.preventDefault();
          navigate(path);
        }}
        className="text-sm text-slate-300 hover:text-white transition-colors"
      >
        {label}
      </a>
    </li>
  );

  return (
    <footer className="bg-[#0A1628] text-slate-200 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                <rect width="32" height="32" rx="7" fill="#1E3A8A" />
                <path d="M9 23L16 8L23 23H19.8L16 14.4L12.2 23H9Z" fill="#FFFFFF" />
                <rect x="13.5" y="18.5" width="5" height="2.4" rx="1" fill="#60A5FA" />
              </svg>
              <span className="text-lg font-bold text-white tracking-tight">
                {siteSettings.companyName}
              </span>
            </div>
            <p className="text-sm text-blue-200 font-medium">{siteSettings.tagline}</p>
            <p className="text-sm text-slate-300 max-w-md leading-relaxed">
              Commercial IT Support, Managed IT Services, Networking, Cybersecurity, Microsoft 365,
              Cloud, and Digital Solutions serving businesses across India and globally.
            </p>
            <div className="text-xs text-slate-400 space-y-1 pt-2">
              <p>{siteSettings.officeLocation}</p>
              <p>
                Support: {siteSettings.supportEmail} · Sales: {siteSettings.salesEmail}
              </p>
              <p>{siteSettings.businessHours}</p>
              <p>{siteSettings.registrationNotice}</p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">IT &amp; Infrastructure</h3>
            <ul className="space-y-2.5">
              {link('IT Support Services', '/services/it-support')}
              {link('Managed IT Services', '/services/managed-it')}
              {link('Remote IT Support', '/services/remote-support')}
              {link('On-Site IT Support', '/services/onsite-support')}
              {link('Network & Infrastructure', '/services/network-infrastructure')}
              {link('Server Management', '/services/server-management')}
              {link('IT AMC & Maintenance', '/services/it-amc-maintenance')}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Security, Cloud &amp; Web</h3>
            <ul className="space-y-2.5">
              {link('Cybersecurity Solutions', '/services/cybersecurity')}
              {link('Microsoft 365 Support', '/services/microsoft-365')}
              {link('Cloud Solutions', '/services/cloud-solutions')}
              {link('Website Development', '/services/website-development')}
              {link('Custom Software', '/services/custom-software')}
              {link('Digital Marketing', '/services/digital-marketing')}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Company &amp; Legal</h3>
            <ul className="space-y-2.5">
              {link('About Us', '/about')}
              {link('Pricing & Service Plans', '/pricing')}
              {link('Our Projects', '/projects')}
              {link('Knowledge Centre', '/blog')}
              {link('Contact Us', '/contact')}
              {link('Request a Quote', '/request-quote')}
              {link('Privacy Policy', '/privacy-policy')}
              {link('Terms & Conditions', '/terms-and-conditions')}
              {link('Cookie Policy', '/cookie-policy')}
              {link('Refund & Cancellation', '/refund-policy')}
              {link('Admin Portal', '/admin')}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            &copy; {new Date().getFullYear()} {siteSettings.companyName}. All rights reserved.
          </p>
          <p>Primary Market: India · International Remote Delivery</p>
        </div>
      </div>
    </footer>
  );
}
