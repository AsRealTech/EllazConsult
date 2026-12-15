import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Clock, CalendarDays, Info, Share2 } from 'lucide-react';
import { PageShell } from '@/components/PageShell';
import { Spinner, EmptyState } from '@/components/ui';
import { useArticles } from '@/lib/hooks';
import { usePageSeo } from '@/lib/seo';
import { formatDate } from '@/lib/constants';
import { useToast } from '@/components/Toast';

/** Renders simple markdown-ish content: ## headings, paragraphs, lists. */
function ArticleBody({ content }: { content: string }) {
  const blocks = content.split('\n\n');
  return (
    <div className="prose-article">
      {blocks.map((block, i) => {
        const trimmed = block.trim();
        if (trimmed.startsWith('## ')) return <h2 key={i}>{trimmed.slice(3)}</h2>;
        if (trimmed.startsWith('### ')) return <h3 key={i}>{trimmed.slice(4)}</h3>;
        if (trimmed.startsWith('- ') || /^\d+\.\s/.test(trimmed)) {
          const items = trimmed.split('\n').map((l) => l.replace(/^([-*]|\d+\.)\s*/, ''));
          return (
            <ul key={i}>
              {items.map((item, j) => <li key={j}>{item}</li>)}
            </ul>
          );
        }
        // bold **text**
        const withBold = trimmed.split(/(\*\*[^*]+\*\*)/g).map((part, j) =>
          part.startsWith('**') && part.endsWith('**') ? <strong key={j}>{part.slice(2, -2)}</strong> : part
        );
        return <p key={i}>{withBold}</p>;
      })}
    </div>
  );
}

export default function ArticlePage() {
  const { slug } = useParams<{ slug: string }>();
  const { articles, loading } = useArticles();
  const { toast } = useToast();
  const article = articles.find((a) => a.slug === slug);
  usePageSeo(
    article?.title ?? 'Article',
    article?.excerpt ?? 'Educational article from the Ellazconsult CAC Learning Hub.'
  );

  if (loading) {
    return (
      <PageShell title="Article" description="Loading article…">
        <div className="container-x py-24"><Spinner label="Loading article…" /></div>
      </PageShell>
    );
  }

  if (!article || !article.published) {
    return (
      <PageShell title="Article Not Found" description="The article you are looking for does not exist.">
        <div className="container-x section-pad">
          <EmptyState
            icon={<BookOpen className="h-7 w-7" />}
            title="Article not found"
            description="This article may have been moved or unpublished."
            action={<Link to="/learning-hub" className="btn-primary">Back to Learning Hub</Link>}
          />
        </div>
      </PageShell>
    );
  }

  const related = articles.filter((a) => a.id !== article.id && a.category === article.category).slice(0, 3);

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: article.title, url });
      } else {
        await navigator.clipboard.writeText(url);
        toast('Link copied to clipboard', 'success');
      }
    } catch {
      // user cancelled share
    }
  };

  return (
    <PageShell title={article.title} description={article.excerpt}>
      <article className="container-x max-w-3xl py-12">
        <Link to="/learning-hub" className="btn-ghost mb-8 !pl-2">
          <ArrowLeft className="h-4 w-4" /> Back to Learning Hub
        </Link>

        <span className="badge bg-brand-100 text-brand-800">{article.category}</span>
        <h1 className="mt-4 text-3xl font-bold leading-tight text-ink-900 sm:text-4xl">{article.title}</h1>
        <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-ink-500">
          <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> {article.reading_time} min read</span>
          <span className="flex items-center gap-1.5"><CalendarDays className="h-4 w-4" /> {formatDate(article.published_at)}</span>
          <button onClick={() => void share()} className="flex items-center gap-1.5 font-semibold text-brand-700 hover:underline">
            <Share2 className="h-4 w-4" /> Share
          </button>
        </div>

        {article.cover_image_url && (
          <img
            src={article.cover_image_url}
            alt={article.title}
            className="mt-8 aspect-[16/8] w-full rounded-2xl object-cover shadow-card"
          />
        )}

        <div className="mt-10">
          <ArticleBody content={article.content} />
        </div>

        <div className="mt-12 flex items-start gap-3 rounded-2xl border border-gold-200 bg-gold-50 p-5">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-gold-700" />
          <p className="text-xs leading-relaxed text-gold-900">
            <strong>Disclaimer:</strong> CAC procedures, fees, and requirements may change. This
            article is for general education only — verify current details at{' '}
            <a href="https://www.cac.gov.ng" target="_blank" rel="noopener noreferrer" className="font-bold underline">www.cac.gov.ng</a>.
          </p>
        </div>

        <div className="mt-12 rounded-2xl bg-brand-800 p-8 text-center">
          <h2 className="font-display text-xl font-bold text-white">Ready to register your business?</h2>
          <p className="mt-2 text-sm text-brand-100">Start your application today — it takes about 5 minutes.</p>
          <Link to="/apply" className="btn-gold mt-5">Start Application</Link>
        </div>

        {related.length > 0 && (
          <div className="mt-14">
            <h2 className="font-display text-xl font-bold text-ink-900">Related articles</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              {related.map((r) => (
                <Link key={r.id} to={`/learning-hub/${r.slug}`} className="card group p-5 transition-shadow hover:shadow-lift">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-brand-700">{r.category}</span>
                  <p className="mt-1.5 text-sm font-bold leading-snug text-ink-900 group-hover:text-brand-700">{r.title}</p>
                  <p className="mt-2 text-xs text-ink-500">{r.reading_time} min read</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </article>
    </PageShell>
  );
}
