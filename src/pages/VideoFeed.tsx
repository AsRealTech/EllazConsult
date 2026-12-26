import { useCallback, useEffect, useRef, useState } from 'react';
import { Play, Volume2, VolumeX, Heart, Share2, Eye, X, ChevronUp, ChevronDown } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/components/Toast';
import type { Video } from '@/lib/types';

function VideoCard({ video, active }: { video: Video; active: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [videoError, setVideoError] = useState(false);
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(video.like_count);
  const [views, setViews] = useState(video.view_count);
  const viewCounted = useRef(false);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (active) {
      setVideoError(false);
      el.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
      if (!viewCounted.current) {
        viewCounted.current = true;
        setViews((v) => v + 1);
        void supabase.rpc('increment_video_view', { vid: video.id });
      }
    } else {
      el.pause();
      el.currentTime = 0;
      setPlaying(true);
    }
  }, [active, video.id]);

  const getYouTubeEmbedUrl = (url: string) => {
    if (!url) return '';
    if (url.includes('/embed/')) {
      return url.startsWith('http') ? url : `https://www.youtube.com${url}`;
    }

    let videoId = '';
    try {
      const parsed = new URL(url);
      if (parsed.hostname === 'youtu.be') {
        videoId = parsed.pathname.slice(1);
      } else if (parsed.pathname.startsWith('/shorts/') || parsed.pathname.startsWith('/live/')) {
        videoId = parsed.pathname.split('/')[2];
      } else {
        videoId = parsed.searchParams.get('v') ?? '';
      }
    } catch {
      return url;
    }

    return videoId
      ? `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&playsinline=1`
      : url;
  };

  const getTikTokEmbedUrl = (url: string) => {
    if (!url) return '';
    if (url.includes('/embed/v2/') || url.includes('/embed/')) return url;

    const videoMatch = url.match(/(?:video|photo)\/(\d+)/);
    return videoMatch ? `https://www.tiktok.com/embed/v2/${videoMatch[1]}` : url;
  };

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      void el.play();
      setPlaying(true);
    } else {
      el.pause();
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = !el.muted;
    setMuted(el.muted);
  };

  const toggleLike = () => {
    if (liked) {
      setLiked(false);
      setLikes((n) => Math.max(0, n - 1));
      void supabase.rpc('decrement_video_like', { vid: video.id });
    } else {
      setLiked(true);
      setLikes((n) => n + 1);
      void supabase.rpc('increment_video_like', { vid: video.id });
    }
  };

  const share = async () => {
    const shareUrl = `${window.location.origin}/videos?v=${video.slug}`;
    try {
      if (navigator.share) await navigator.share({ title: video.title, url: shareUrl });
      else {
        await navigator.clipboard.writeText(shareUrl);
        window.dispatchEvent(new CustomEvent('toast', { detail: { message: 'Link copied to clipboard', kind: 'success' } }));
      }
    } catch {
      // share cancelled
    }
  };

  const embed =
    video.embed_type === 'tiktok' && video.embed_url ? (
      <iframe
        src={getTikTokEmbedUrl(video.embed_url)}
        title={video.title}
        className="absolute inset-0 h-full w-full"
        allow="encrypted-media;"
        allowFullScreen
        loading="lazy"
      />
    ) : video.embed_type === 'youtube' && video.embed_url ? (
      <iframe
        src={getYouTubeEmbedUrl(video.embed_url)}
        title={video.title}
        className="absolute inset-0 h-full w-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        loading="lazy"
      />
    ) : (
      <>
        <video
          ref={videoRef}
          src={video.video_url}
          poster={video.thumbnail_url}
          loop
          muted={muted}
          playsInline
          preload={active ? 'metadata' : 'none'}
          onError={() => setVideoError(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
        {videoError && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-ink-950/75 p-6 text-center">
            <p className="max-w-xs text-sm font-semibold text-white">
              This video could not be loaded. The video source may be missing or unavailable.
            </p>
          </div>
        )}
        {!playing && !videoError && (
          <button
            onClick={togglePlay}
            aria-label="Play video"
            className="absolute inset-0 z-10 flex items-center justify-center bg-ink-950/40"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/95 shadow-lift">
              <Play className="ml-1 h-8 w-8 fill-ink-900 text-ink-900" />
            </span>
          </button>
        )}
      </>
    );

  return (
    <div className="relative h-full w-full overflow-hidden bg-ink-950">
      {embed}

      {/* overlay gradient */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/90 via-transparent to-ink-950/30" />

      {/* controls right side */}
      <div className="absolute right-3 top-1/2 z-20 flex -translate-y-1/2 flex-col gap-5">
        <button
          onClick={toggleMute}
          aria-label={muted ? 'Unmute' : 'Mute'}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur transition-colors hover:bg-white/30"
        >
          {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
        </button>
        <button
          onClick={togglePlay}
          aria-label={playing ? 'Pause' : 'Play'}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur transition-colors hover:bg-white/30"
        >
          {playing ? (
            <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor"><rect x="3" y="2" width="4.5" height="14" rx="1" /><rect x="10.5" y="2" width="4.5" height="14" rx="1" /></svg>
          ) : (
            <Play className="ml-0.5 h-5 w-5 fill-white" />
          )}
        </button>
        <button
          onClick={toggleLike}
          aria-label={liked ? 'Unlike' : 'Like'}
          className={`flex h-11 w-11 flex-col items-center justify-center rounded-full backdrop-blur transition-colors ${liked ? 'bg-red-500 text-white' : 'bg-white/20 text-white hover:bg-white/30'}`}
        >
          <Heart className={`h-5 w-5 ${liked ? 'fill-white' : ''}`} />
          <span className="text-[9px] font-bold">{likes}</span>
        </button>
        <button
          onClick={() => void share()}
          aria-label="Share video"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur transition-colors hover:bg-white/30"
        >
          <Share2 className="h-5 w-5" />
        </button>
      </div>

      {/* bottom info */}
      <div className="absolute inset-x-0 bottom-0 z-20 p-4 pb-6">
        <span className="badge bg-white/20 text-white backdrop-blur">{video.category}</span>
        <h3 className="mt-2.5 font-display text-base font-bold leading-snug text-white">{video.title}</h3>
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-white/80">{video.description}</p>
        <div className="mt-3 flex items-center justify-between text-[11px] font-semibold text-white/70">
          <span>@{video.creator_name.replace(/\s+/g, '').toLowerCase()}</span>
          <span className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" /> {views.toLocaleString()} views</span>
        </div>
      </div>
    </div>
  );
}

export default function VideoFeed({ videos, initialIndex, onClose }: {
  videos: Video[];
  initialIndex: number;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(initialIndex);
  const containerRef = useRef<HTMLDivElement>(null);

  const go = useCallback(
    (dir: 1 | -1) => setIndex((i) => Math.min(videos.length - 1, Math.max(0, i + dir))),
    [videos.length]
  );

  // keyboard nav
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowUp') { e.preventDefault(); go(-1); }
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, onClose]);

  // reset scroll when index changes
  useEffect(() => {
    containerRef.current?.scrollTo({ top: index * containerRef.current.clientHeight, behavior: 'smooth' });
  }, [index]);

  const onScroll = () => {
    const el = containerRef.current;
    if (!el) return;
    const idx = Math.round(el.scrollTop / el.clientHeight);
    if (idx !== index && idx >= 0 && idx < videos.length) setIndex(idx);
  };

  return (
    <div className="fixed inset-0 z-[90] bg-ink-950">
      <div className="absolute right-4 top-4 z-30 flex gap-2">
        <button
          onClick={onClose}
          aria-label="Close videos"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition-colors hover:bg-white/25"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="absolute left-4 top-4 z-30 flex gap-2">
        <button
          onClick={() => go(-1)}
          disabled={index === 0}
          aria-label="Previous video"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition-colors hover:bg-white/25 disabled:opacity-30"
        >
          <ChevronUp className="h-5 w-5" />
        </button>
        <button
          onClick={() => go(1)}
          disabled={index === videos.length - 1}
          aria-label="Next video"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition-colors hover:bg-white/25 disabled:opacity-30"
        >
          <ChevronDown className="h-5 w-5" />
        </button>
      </div>
      <div
        ref={containerRef}
        onScroll={onScroll}
        className="h-full w-full snap-y snap-mandatory overflow-y-scroll scroll-smooth"
      >
        {videos.map((v, i) => (
          <div key={v.id} className="h-full w-full snap-start snap-always">
            <div className="mx-auto h-full w-full max-w-[min(100vw,calc(100vh*9/16))]">
              <VideoCard video={v} active={i === index} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
