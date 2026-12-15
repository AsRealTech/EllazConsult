import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { PageShell, PageHeader } from '@/components/PageShell';
import { Spinner, EmptyState } from '@/components/ui';
import { useFaqs } from '@/lib/hooks';
import { usePageSeo } from '@/lib/seo';

export default function FaqPage() {
  usePageSeo(
    'Frequently Asked Questions',
    'Answers to common questions about CAC registration, documents, timelines, annual returns, and changing business details.'
  );
  const { faqs, loading } = useFaqs();
  const [openId, setOpenId] = useState<string | null>(null);

  const categories = Array.from(new Set(faqs.map((f) => f.category)));

  return (
    <PageShell
      title="Frequently Asked Questions"
      description="Common questions about CAC registration in Nigeria, answered clearly."
    >
      <PageHeader
        eyebrow="Help Centre"
        title="Frequently asked questions"
        description="Everything Nigerians ask us about CAC registration and compliance."
      />
      <div className="container-x max-w-3xl py-12">
        {loading ? (
          <Spinner label="Loading questions…" />
        ) : faqs.length === 0 ? (
          <EmptyState title="No questions yet" description="Check back soon." />
        ) : (
          categories.map((cat) => (
            <div key={cat} className="mb-10">
              <h2 className="font-display text-lg font-bold text-ink-900">{cat}</h2>
              <div className="mt-4 space-y-3">
                {faqs.filter((f) => f.category === cat).map((f) => {
                  const open = openId === f.id;
                  return (
                    <div key={f.id} className="card overflow-hidden">
                      <button
                        onClick={() => setOpenId(open ? null : f.id)}
                        className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left"
                        aria-expanded={open}
                      >
                        <span className="text-sm font-bold text-ink-900">{f.question}</span>
                        <ChevronDown className={`h-5 w-5 shrink-0 text-brand-600 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
                      </button>
                      <div className={`grid transition-all duration-300 ${open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                        <div className="overflow-hidden">
                          <p className="px-6 pb-5 text-sm leading-relaxed text-ink-600">{f.answer}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </PageShell>
  );
}
