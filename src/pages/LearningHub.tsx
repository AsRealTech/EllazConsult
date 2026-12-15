import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Clock, Search, CalendarDays, Info } from 'lucide-react';
import { PageShell, PageHeader } from '@/components/PageShell';
import { Spinner, EmptyState, SectionHeading } from '@/components/ui';
import { useArticles } from '@/lib/hooks';
import { usePageSeo } from '@/lib/seo';
import { formatDate } from '@/lib/constants';

export default function LearningHub() {
  usePageSeo(
    'CAC Learning Hub',
    'Free educational guides on CAC registration, business compliance, annual returns, certificates, and everything Nigerian business owners need to know.'
  );
  const { articles, loading } = useArticles();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(articles.map((a) => a.category)))],
    [articles]
  );

  const filtered = useMemo(
    () =>
      articles.filter((a) => {
        const matchesCat = category === 'All' || a.category === category;
        const q = query.trim().toLowerCase();
        const matchesQuery =
          !q ||
          a.title.toLowerCase().includes(q) ||
          a.excerpt.toLowerCase().includes(q) ||
          a.content.toLowerCase().includes(q);
        return matchesCat && matchesQuery;
      }),
    [articles, category, query]
  );

  return (
    <PageShell
      title="CAC Learning Hub"
      description="Free educational guides on CAC registration, compliance, and doing business formally in Nigeria."
    >
      <PageHeader
        eyebrow="CAC Learning Hub"
        title="Understand CAC before you register"
        description="Plain-language guides on registration, compliance, certificates, and costs — written for Nigerian entrepreneurs."
      />

      <div className="container-x section-pad">
        {/* Search + filters */}
        <div className="sticky top-16 z-30 -mx-4 bg-white/95 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
              <input
                className="input !pl-11"
                placeholder="Search articles…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search articles"
              />
            </div>
          </div>
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  category === c
                    ? 'bg-brand-700 text-white'
                    : 'bg-ink-100 text-ink-600 hover:bg-brand-50 hover:text-brand-700'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <Spinner label="Loading articles…" />
        ) : filtered.length === 0 ? (
          <div className="mt-10">
            <EmptyState
              icon={<BookOpen className="h-7 w-7" />}
              title="No articles found"
              description={query ? `Nothing matches "${query}". Try a different search.` : 'Check back soon for new guides.'}
              action={query ? <button onClick={() => setQuery('')} className="btn-outline">Clear Search</button> : undefined}
            />
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((a) => (
              <article key={a.id} className="card group flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
                <div className="relative aspect-[16/9] overflow-hidden bg-ink-100">
                  {a.cover_image_url ? (
                    <img src={a.cover_image_url} alt={a.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-brand-300">
                      <BookOpen className="h-10 w-10" />
                    </div>
                  )}
                  <span className="absolute left-3 top-3 badge bg-white/95 text-ink-800">{a.category}</span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="font-display text-base font-bold leading-snug text-ink-900 group-hover:text-brand-700">
                    <Link to={`/learning-hub/${a.slug}`}>{a.title}</Link>
                  </h2>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-600 line-clamp-3">{a.excerpt}</p>
                  <div className="mt-4 flex items-center gap-4 text-xs text-ink-500">
                    <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {a.reading_time} min read</span>
                    <span className="flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" /> {formatDate(a.published_at)}</span>
                  </div>
                  <Link to={`/learning-hub/${a.slug}`} className="btn-outline mt-4 w-full !py-2.5 text-xs">Read More</Link>
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="mt-14 flex items-start gap-3 rounded-2xl border border-gold-200 bg-gold-50 p-5">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-gold-700" />
          <p className="text-xs leading-relaxed text-gold-900">
            <strong>Disclaimer:</strong> CAC procedures, fees, and requirements may change without
            notice. Articles here are for general education. Always verify current information with
            the official CAC portal at{' '}
            <a href="https://www.cac.gov.ng" target="_blank" rel="noopener noreferrer" className="font-bold underline">
              www.cac.gov.ng
            </a>{' '}
            before making decisions.
          </p>
        </div>

        <div className="mt-14 text-center">
          <SectionHeading
            title="Prefer watching to reading?"
            description="Our CAC in 60 Seconds videos explain the same topics in under a minute."
          />
          <Link to="/videos" className="btn-primary mt-6">Watch the Videos</Link>
        </div>
      </div>
    </PageShell>
  );
}
