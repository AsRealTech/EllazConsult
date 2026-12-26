import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Play, MonitorSmartphone, X } from 'lucide-react';
import { PageShell, PageHeader } from '@/components/PageShell';
import { Spinner, EmptyState, SectionHeading } from '@/components/ui';
import VideoFeed from './VideoFeed';
import { useVideos } from '@/lib/hooks';
import { usePageSeo } from '@/lib/seo';
import { VIDEO_CATEGORIES } from '@/lib/constants';
import type { Video } from '@/lib/types';

function VideoGridTile({ video, onOpen }: { video: Video; onOpen: (v: Video) => void }) {
  return (
    <button
      onClick={() => onOpen(video)}
      className="group relative block w-full overflow-hidden rounded-2xl shadow-card transition-shadow hover:shadow-lift focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
    >
      <div className="relative aspect-[9/16] bg-ink-100">
        <img
          src={video.thumbnail_url}
          alt={video.title}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-ink-950/10 to-transparent" />
        <span className="absolute left-3 top-3 badge bg-white/90 text-ink-800">{video.category}</span>
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/95 text-brand-800 shadow-lift transition-transform duration-300 group-hover:scale-110">
            <Play className="ml-1 h-6 w-6 fill-brand-800" />
          </span>
        </span>
        <div className="absolute inset-x-0 bottom-0 p-4 text-left">
          <h3 className="line-clamp-2 font-display text-sm font-bold text-white">{video.title}</h3>
          <p className="mt-1 text-[11px] font-semibold text-white/70">
            {video.like_count.toLocaleString()} likes · {video.view_count.toLocaleString()} views
          </p>
        </div>
      </div>
    </button>
  );
}

export default function VideosPage() {
  usePageSeo(
    'CAC in 60 Seconds',
    'Short, engaging videos that explain CAC registration, compliance, and business tips in under a minute. Swipe through and learn fast.'
  );
  const { videos, loading, error } = useVideos();
  const [params, setParams] = useSearchParams();
  const [category, setCategory] = useState('All');
  const [feedOpen, setFeedOpen] = useState<{ video: Video } | null>(null);

  const filtered = useMemo(
    () => (category === 'All' ? videos : videos.filter((v) => v.category === category)),
    [videos, category]
  );

  // deep link: /videos?v=slug opens the feed directly
  useEffect(() => {
    const slug = params.get('v');
    if (slug && videos.length > 0 && !feedOpen) {
      const target = videos.find((v) => v.slug === slug);
      if (target) setFeedOpen({ video: target });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videos]);

  const openFeed = (v: Video) => {
    setFeedOpen({ video: v });
    setParams({}, { replace: true });
  };

  if (feedOpen) {
    const idx = Math.max(0, videos.findIndex((v) => v.id === feedOpen.video.id));
    return (
      <>
        <VideoFeed videos={videos} initialIndex={idx} onClose={() => setFeedOpen(null)} />
        <button
          onClick={() => setFeedOpen(null)}
          className="fixed bottom-6 left-1/2 z-[95] flex -translate-x-1/2 items-center gap-2 rounded-full bg-white/15 px-5 py-2.5 text-xs font-bold text-white backdrop-blur transition-colors hover:bg-white/25"
        >
          <X className="h-4 w-4" /> Close Videos
        </button>
      </>
    );
  }

  return (
    <PageShell
      title="CAC in 60 Seconds"
      description="Short-form videos explaining CAC registration, compliance, and business tips in under a minute."
    >
      <PageHeader
        eyebrow="CAC in 60 Seconds"
        title="Learn CAC in 60 seconds"
        description="Bite-sized vertical videos on registration, mistakes to avoid, and compliance. Tap any video to enter the full-screen experience."
      />

      <div className="container-x section-pad">
        {/* Category filters */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {['All', ...VIDEO_CATEGORIES].map((c) => (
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

        {loading ? (
          <Spinner label="Loading videos…" />
        ) : error ? (
          <div className="mt-10">
            <EmptyState
              icon={<Play className="h-7 w-7" />}
              title="Videos could not be loaded"
              description={error}
            />
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-10">
            <EmptyState
              icon={<Play className="h-7 w-7" />}
              title="No videos in this category yet"
              description="New videos are added regularly. Try another category or check back soon."
            />
          </div>
        ) : (
          <>
            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {filtered.map((v) => (
                <VideoGridTile key={v.id} video={v} onOpen={openFeed} />
              ))}
            </div>

            {videos.length > 0 && (
              <div className="mt-12 text-center">
                <button onClick={() => openFeed(filtered[0])} className="btn-primary px-8 py-3.5 text-base">
                  <MonitorSmartphone className="h-5 w-5" /> Watch All Videos
                </button>
              </div>
            )}
          </>
        )}

        <div className="mt-16 rounded-2xl border border-ink-100 bg-ink-50 p-6 text-center">
          <p className="text-xs leading-relaxed text-ink-500">
            Videos shown here are original content from our team or properly authorised embeds.
            We never republish copyrighted videos without permission. The videos currently
            available are demonstration placeholders until our full video library is published.
          </p>
        </div>

        <div className="mt-14 text-center">
          <SectionHeading
            title="Want the full detail?"
            description="Read the in-depth guides in our CAC Learning Hub."
          />
        </div>
      </div>
    </PageShell>
  );
}
