import { type ReactNode } from 'react';
import { usePageSeo } from '@/lib/seo';
import Navbar from './Navbar';
import Footer from './Footer';
import WhatsAppButton from './WhatsAppButton';

export function PageShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  usePageSeo(title, description);
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="bg-gradient-to-b from-brand-50/70 to-white">
      <div className="container-x py-14 text-center sm:py-16">
        {eyebrow && (
          <span className="badge bg-brand-100 text-brand-800 mb-4">{eyebrow}</span>
        )}
        <h1 className="mx-auto max-w-3xl text-4xl font-bold text-ink-900 sm:text-5xl">{title}</h1>
        {description && (
          <p className="mx-auto mt-4 max-w-2xl text-base text-ink-600 sm:text-lg">{description}</p>
        )}
      </div>
    </div>
  );
}
