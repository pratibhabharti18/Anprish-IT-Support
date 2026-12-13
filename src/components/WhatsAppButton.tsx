import { MessageCircle } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

export function WhatsAppButton() {
  const { siteSettings, trackEvent } = useApp();
  const cleanDigits = siteSettings.whatsappNumber.replace(/[^\d]/g, '') || '919336027467';
  const prefilled = encodeURIComponent(
    'Hello Anprish Technology, we would like to discuss IT support and managed technology services for our business.',
  );
  const href = `https://wa.me/${cleanDigits}?text=${prefilled}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp with Anprish Technology"
      onClick={() => trackEvent(window.location.pathname, document.title, 'whatsapp_click')}
      className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#16A34A] text-white text-sm font-semibold shadow-lg hover:bg-[#15803D] transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A1628]"
    >
      <MessageCircle className="w-5 h-5 shrink-0" />
      <span className="hidden sm:inline whitespace-nowrap">WhatsApp Support</span>
    </a>
  );
}
