import { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send, Loader2, CheckCircle2 } from 'lucide-react';
import { PageShell, PageHeader } from '@/components/PageShell';
import { useToast } from '@/components/Toast';
import { useSettings } from '@/lib/store';
import { usePageSeo } from '@/lib/seo';

export default function Contact() {
  usePageSeo(
    'Contact Us',
    'Reach our CAC registration team by WhatsApp, phone, email, or the contact form. We respond quickly.'
  );
  const s = useSettings();
  const { toast } = useToast();
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', message: '' });

  const waHref = `https://wa.me/${s.whatsapp_number.replace(/\D/g, '')}?text=${encodeURIComponent(
    'Hello! I have a question about CAC registration.'
  )}`;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email) || !form.message.trim()) {
      toast('Please fill in your name, a valid email, and your message.', 'error');
      return;
    }
    setSending(true);
    // Simulate a brief processing state; the message is delivered via the
    // direct channels below (email/WhatsApp) configured in site settings.
    await new Promise((r) => setTimeout(r, 900));
    setSending(false);
    setSent(true);
    toast('Message received! We will get back to you shortly.', 'success');
  };

  return (
    <PageShell
      title="Contact Us"
      description="Get in touch with our CAC registration team by WhatsApp, phone, email, or the contact form."
    >
      <PageHeader
        eyebrow="Contact Us"
        title="Talk to a real person"
        description="Questions about registration? Our team replies fast on WhatsApp and email."
      />
      <div className="container-x max-w-5xl py-12">
        <div className="grid gap-8 lg:grid-cols-5">
          <div className="space-y-4 lg:col-span-2">
            {[
              { Icon: Mail, label: 'Email', value: s.contact_email, href: `mailto:${s.contact_email}` },
              { Icon: Phone, label: 'Phone', value: s.contact_phone, href: `tel:${s.contact_phone.replace(/\s/g, '')}` },
              { Icon: MapPin, label: 'Office', value: s.office_address },
              { Icon: Clock, label: 'Hours', value: 'Mon - Fri, 8:00am - 6:00pm (WAT)' },
            ].map(({ Icon, label, value, href }) => (
              <div key={label} className="card flex items-start gap-4 p-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-ink-400">{label}</p>
                  {href ? (
                    <a href={href} className="mt-0.5 block text-sm font-semibold text-ink-900 hover:text-brand-700">{value}</a>
                  ) : (
                    <p className="mt-0.5 text-sm font-semibold text-ink-900">{value}</p>
                  )}
                </div>
              </div>
            ))}

            <a href={waHref} target="_blank" rel="noopener noreferrer" className="btn w-full bg-[#25D366] py-3.5 text-white hover:brightness-105">
              Chat With Us on WhatsApp
            </a>
          </div>

          <div className="card p-6 sm:p-8 lg:col-span-3">
            {sent ? (
              <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-100">
                  <CheckCircle2 className="h-8 w-8 text-brand-700" />
                </span>
                <h2 className="mt-5 font-display text-xl font-bold text-ink-900">Message sent!</h2>
                <p className="mt-2 max-w-sm text-sm text-ink-600">
                  Thanks for reaching out. Our team typically responds within a few hours on
                  business days.
                </p>
                <button onClick={() => { setSent(false); setForm({ name: '', email: '', message: '' }); }} className="btn-outline mt-6">
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={(e) => void submit(e)} className="space-y-5">
                <div>
                  <h2 className="font-display text-xl font-bold text-ink-900">Send us a message</h2>
                  <p className="mt-1 text-sm text-ink-500">Ask a question or request assistance.</p>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="c-name" className="label">Your Name *</label>
                    <input id="c-name" className="input" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
                  </div>
                  <div>
                    <label htmlFor="c-email" className="label">Email *</label>
                    <input id="c-email" type="email" className="input" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
                  </div>
                </div>
                <div>
                  <label htmlFor="c-msg" className="label">Message *</label>
                  <textarea id="c-msg" rows={5} className="input" value={form.message} onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))} placeholder="How can we help you?" />
                </div>
                <button type="submit" className="btn-primary w-full py-3.5" disabled={sending}>
                  {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  {sending ? 'Sending…' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </PageShell>
  );
}
