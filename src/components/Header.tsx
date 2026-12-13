import { useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';

interface HeaderProps {
  currentPath: string;
  navigate: (path: string) => void;
}

const SERVICE_NAV_GROUPS = [
  {
    heading: 'IT Support & Infrastructure',
    items: [
      { label: 'IT Support Services', path: '/services/it-support' },
      { label: 'Managed IT Services', path: '/services/managed-it' },
      { label: 'Remote IT Support', path: '/services/remote-support' },
      { label: 'On-Site IT Support', path: '/services/onsite-support' },
      { label: 'Network & Infrastructure', path: '/services/network-infrastructure' },
      { label: 'Server Management', path: '/services/server-management' },
      { label: 'IT AMC & Maintenance', path: '/services/it-amc-maintenance' },
    ],
  },
  {
    heading: 'Security, Cloud & Digital',
    items: [
      { label: 'Cybersecurity Solutions', path: '/services/cybersecurity' },
      { label: 'Microsoft 365 Support', path: '/services/microsoft-365' },
      { label: 'Cloud Solutions', path: '/services/cloud-solutions' },
      { label: 'Website Development', path: '/services/website-development' },
      { label: 'Custom Software Development', path: '/services/custom-software' },
      { label: 'Digital Marketing', path: '/services/digital-marketing' },
    ],
  },
];

export function Header({ currentPath, navigate }: HeaderProps) {
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (path: string) => {
    setServicesOpen(false);
    setMobileOpen(false);
    navigate(path);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleNav('/');
          }}
          className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#0A1628] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="32" height="32" rx="7" fill="#0A1628" />
            <path d="M9 23L16 8L23 23H19.8L16 14.4L12.2 23H9Z" fill="#FFFFFF" />
            <rect x="13.5" y="18.5" width="5" height="2.4" rx="1" fill="#3B82F6" />
          </svg>
          <span>Anprish Technology</span>
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-700"
        >
          <div
            className="relative"
            onMouseEnter={() => setServicesOpen(true)}
            onMouseLeave={() => setServicesOpen(false)}
          >
            <button
              type="button"
              onClick={() => setServicesOpen((prev) => !prev)}
              aria-expanded={servicesOpen}
              className={`flex items-center gap-1 py-2 whitespace-nowrap shrink-0 transition-colors hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded ${
                currentPath.startsWith('/services') ? 'text-blue-600 font-semibold' : ''
              }`}
            >
              <span>Services</span>
              <ChevronDown className="w-4 h-4" />
            </button>

            {servicesOpen && (
              <div className="absolute left-0 top-full pt-1 w-[560px]">
                <div className="bg-white border border-slate-200 rounded-xl shadow-lg p-6 grid grid-cols-2 gap-6">
                  {SERVICE_NAV_GROUPS.map((group) => (
                    <div key={group.heading}>
                      <p className="text-xs font-semibold text-slate-500 mb-3">{group.heading}</p>
                      <ul className="space-y-1.5">
                        {group.items.map((item) => (
                          <li key={item.path}>
                            <a
                              href={item.path}
                              onClick={(e) => {
                                e.preventDefault();
                                handleNav(item.path);
                              }}
                              className={`block px-2.5 py-1.5 rounded-md text-sm transition-colors ${
                                currentPath === item.path
                                  ? 'bg-blue-50 text-blue-700 font-medium'
                                  : 'text-slate-700 hover:bg-slate-50 hover:text-blue-600'
                              }`}
                            >
                              {item.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <a
            href="/projects"
            onClick={(e) => {
              e.preventDefault();
              handleNav('/projects');
            }}
            className={`whitespace-nowrap shrink-0 py-2 transition-colors hover:text-blue-600 hover:underline underline-offset-4 ${
              currentPath === '/projects' ? 'text-blue-600 font-semibold' : ''
            }`}
          >
            Projects
          </a>

          <a
            href="/pricing"
            onClick={(e) => {
              e.preventDefault();
              handleNav('/pricing');
            }}
            className={`whitespace-nowrap shrink-0 py-2 transition-colors hover:text-blue-600 hover:underline underline-offset-4 ${
              currentPath === '/pricing' ? 'text-blue-600 font-semibold' : ''
            }`}
          >
            Pricing
          </a>

          <a
            href="/about"
            onClick={(e) => {
              e.preventDefault();
              handleNav('/about');
            }}
            className={`whitespace-nowrap shrink-0 py-2 transition-colors hover:text-blue-600 hover:underline underline-offset-4 ${
              currentPath === '/about' ? 'text-blue-600 font-semibold' : ''
            }`}
          >
            About
          </a>

          <a
            href="/blog"
            onClick={(e) => {
              e.preventDefault();
              handleNav('/blog');
            }}
            className={`whitespace-nowrap shrink-0 py-2 transition-colors hover:text-blue-600 hover:underline underline-offset-4 ${
              currentPath.startsWith('/blog') ? 'text-blue-600 font-semibold' : ''
            }`}
          >
            Resources
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('/request-quote')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            Request Quote
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white max-h-[80vh] overflow-y-auto px-4 py-5 space-y-5">
          <div className="grid grid-cols-1 gap-2">
            <button
              type="button"
              onClick={() => handleNav('/')}
              className="text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => handleNav('/about')}
              className="text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              About Us
            </button>
            <button
              type="button"
              onClick={() => handleNav('/pricing')}
              className="text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              Pricing &amp; Plans
            </button>
            <button
              type="button"
              onClick={() => handleNav('/projects')}
              className="text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              Our Projects
            </button>
            <button
              type="button"
              onClick={() => handleNav('/blog')}
              className="text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              Blog &amp; Knowledge Centre
            </button>
            <button
              type="button"
              onClick={() => handleNav('/contact')}
              className="text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              Contact Us
            </button>
            <button
              type="button"
              onClick={() => handleNav('/request-quote')}
              className="w-full px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700"
            >
              Request Quote
            </button>
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-4">
            {SERVICE_NAV_GROUPS.map((group) => (
              <div key={group.heading}>
                <p className="px-3 text-xs font-semibold text-slate-500 mb-2">{group.heading}</p>
                <div className="grid grid-cols-1 gap-1">
                  {group.items.map((item) => (
                    <button
                      key={item.path}
                      type="button"
                      onClick={() => handleNav(item.path)}
                      className="text-left px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-slate-50"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
