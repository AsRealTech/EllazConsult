import { MessageCircle } from 'lucide-react';
import { useSettings } from '@/lib/store';

export default function WhatsAppButton() {
  const settings = useSettings();
  const number = settings.whatsapp_number.replace(/\D/g, '');
  const href = `https://wa.me/${number}?text=${encodeURIComponent(
    'Hello! I would like to enquire about CAC business registration.'
  )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="group fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-[#25D366] py-3 pl-3.5 pr-4 text-white shadow-lift transition-transform hover:scale-105"
    >
      <MessageCircle className="h-6 w-6 fill-white" />
      <span className="hidden text-sm font-bold sm:block">Chat with us</span>
      <span className="absolute -right-0.5 -top-0.5 flex h-3 w-3">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
        <span className="relative inline-flex h-3 w-3 rounded-full bg-brand-400" />
      </span>
    </a>
  );
}
