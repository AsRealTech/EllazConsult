import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard, Briefcase, FileText, Video as VideoIcon, MessageSquareQuote, HelpCircle,
  Users, Wallet, Settings2, Loader2, Plus, Pencil, Trash2, X, Save, ShieldCheck, Star,
} from 'lucide-react';
import { PageShell } from '@/components/PageShell';
import { Spinner, EmptyState, StatusBadge } from '@/components/ui';
import { supabase, isAdminUser } from '@/lib/supabase';
import { getRoleSync } from '@/lib/supabase';
import { useAuth } from '@/lib/store';
import { useToast } from '@/components/Toast';
import { usePageSeo } from '@/lib/seo';
import { APPLICATION_STATUSES, formatDate, formatNaira, slugify } from '@/lib/constants';
import type { Application, Article, Faq, Payment, Service, Testimonial, Video } from '@/lib/types';

type Tab = 'overview' | 'applications' | 'services' | 'articles' | 'videos' | 'testimonials' | 'faqs' | 'customers' | 'payments' | 'settings';

const TABS: { id: Tab; label: string; Icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', Icon: LayoutDashboard },
  { id: 'applications', label: 'Applications', Icon: FileText },
  { id: 'services', label: 'Services', Icon: Briefcase },
  { id: 'articles', label: 'Articles', Icon: FileText },
  { id: 'videos', label: 'Videos', Icon: VideoIcon },
  { id: 'testimonials', label: 'Testimonials', Icon: MessageSquareQuote },
  { id: 'faqs', label: 'FAQs', Icon: HelpCircle },
  { id: 'customers', label: 'Customers', Icon: Users },
  { id: 'payments', label: 'Payments', Icon: Wallet },
  { id: 'settings', label: 'Site Content', Icon: Settings2 },
];

// ============ Generic modal ============
function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-ink-950/50 p-4 backdrop-blur-sm">
      <div className="card my-8 w-full max-w-2xl p-6 sm:p-8 animate-fade-up">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-ink-900">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-ink-400 hover:bg-ink-100 hover:text-ink-800">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}

// ============ Applications tab ============
function ApplicationsTab() {
  const { toast } = useToast();
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState<Application | null>(null);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from('applications').select('*').order('created_at', { ascending: false });
    setApps(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { void load(); }, [load]);

  const saveStatus = async (app: Application, status: string) => {
    setSaving(true);
    const { error } = await supabase
      .from('applications')
      .update({ status, admin_notes: notes, updated_at: new Date().toISOString() })
      .eq('id', app.id);
    setSaving(false);
    if (error) { toast('Could not update the application.', 'error'); return; }
    toast(`Application ${app.reference_number} updated to "${status}".`, 'success');
    setSelected(null);
    void load();
  };

  const filtered = filter === 'All' ? apps : apps.filter((a) => a.status === filter);

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {['All', ...APPLICATION_STATUSES].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              filter === s ? 'bg-brand-700 text-white' : 'bg-ink-100 text-ink-600 hover:bg-brand-50'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {loading ? (
        <Spinner label="Loading applications…" />
      ) : filtered.length === 0 ? (
        <div className="mt-6"><EmptyState title="No applications" description="Customer applications will appear here as they come in." /></div>
      ) : (
        <div className="mt-6 space-y-3">
          {filtered.map((a) => (
            <div key={a.id} className="card flex flex-wrap items-center justify-between gap-4 p-5">
              <div className="min-w-0">
                <p className="font-mono text-xs font-bold text-brand-700">{a.reference_number}</p>
                <p className="mt-0.5 truncate text-sm font-bold text-ink-900">
                  {a.business_name_first} — {a.service_name || 'No service'}
                </p>
                <p className="text-xs text-ink-500">{a.full_name} · {a.email} · {formatDate(a.created_at)}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`badge ${a.payment_status === 'Paid' ? 'bg-brand-100 text-brand-800' : 'bg-gold-100 text-gold-800'}`}>{a.payment_status}</span>
                <StatusBadge status={a.status} />
                <button
                  onClick={() => { setSelected(a); setNotes(a.admin_notes ?? ''); }}
                  className="btn-outline !px-3 !py-1.5 text-xs"
                >
                  <Pencil className="h-3.5 w-3.5" /> Review
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <Modal title={`Review ${selected.reference_number}`} onClose={() => setSelected(null)}>
          <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
            {[
              ['Applicant', selected.full_name], ['Email', selected.email],
              ['Phone', selected.phone], ['WhatsApp', selected.whatsapp_number],
              ['Business name', selected.business_name_first],
              ['Alternative name', selected.business_name_alt || '—'],
              ['Business type', selected.business_type],
              ['Address', selected.business_address],
              ['State', selected.state_of_residence],
              ['Nature of business', selected.nature_of_business],
              ['Additional info', selected.additional_info || '—'],
            ].map(([k, v]) => (
              <div key={k} className="flex gap-1.5">
                <dt className="shrink-0 font-semibold text-ink-500">{k}:</dt>
                <dd className="text-ink-800">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-5">
            <label htmlFor="a-status" className="label">Application status (agency processing)</label>
            <select
              id="a-status"
              defaultValue={selected.status}
              className="input"
              onChange={(e) => void saveStatus(selected, e.target.value)}
              disabled={saving}
            >
              {APPLICATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="mt-4">
            <label htmlFor="a-notes" className="label">Note for the customer</label>
            <textarea id="a-notes" rows={3} className="input" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. Please upload a valid means of identification." />
          </div>
          <button onClick={() => void saveStatus(selected, selected.status)} className="btn-primary mt-5 w-full" disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {saving ? 'Saving…' : 'Save Note & Status'}
          </button>
        </Modal>
      )}
    </div>
  );
}

// ============ Services tab ============
function ServicesTab() {
  const { toast } = useToast();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Service> | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from('services').select('*').order('sort_order');
    setServices(data ?? []);
    setLoading(false);
  }, []);
  useEffect(() => { void load(); }, [load]);

  const save = async () => {
    if (!editing?.name?.trim()) { toast('Service name is required.', 'error'); return; }
    setSaving(true);
    const payload = {
      name: editing.name.trim(),
      slug: editing.slug?.trim() || slugify(editing.name),
      description: editing.description ?? '',
      price: Number(editing.price) || 0,
      price_display: editing.price_display || (Number(editing.price) > 0 ? `From ₦${Number(editing.price).toLocaleString()}` : 'Request a Quote'),
      category: editing.category || 'Registration',
      icon: editing.icon || 'Briefcase',
      is_active: editing.is_active ?? true,
      sort_order: Number(editing.sort_order) || 0,
    };
    const { error } = editing.id
      ? await supabase.from('services').update(payload).eq('id', editing.id)
      : await supabase.from('services').insert(payload);
    setSaving(false);
    if (error) { toast(`Could not save: ${error.message}`, 'error'); return; }
    toast('Service saved.', 'success');
    setEditing(null);
    void load();
  };

  const remove = async (svc: Service) => {
    if (!window.confirm(`Hide "${svc.name}" from the website? You can re-enable it later.`)) return;
    const { error } = await supabase.from('services').update({ is_active: false }).eq('id', svc.id);
    if (error) { toast('Could not remove the service.', 'error'); return; }
    toast('Service removed from the site.', 'success');
    void load();
  };

  if (loading) return <Spinner label="Loading services…" />;

  return (
    <div>
      <button onClick={() => setEditing({ is_active: true })} className="btn-primary"><Plus className="h-4 w-4" /> Add Service</button>
      <div className="mt-6 card divide-y divide-ink-100">
        {services.map((svc) => (
          <div key={svc.id} className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div className="min-w-0">
              <p className="text-sm font-bold text-ink-900">{svc.name} {!svc.is_active && <span className="badge ml-1 bg-ink-100 text-ink-500">Hidden</span>}</p>
              <p className="text-xs text-ink-500">{svc.category} · {svc.price_display}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setEditing(svc)} className="btn-outline !px-3 !py-1.5 text-xs"><Pencil className="h-3.5 w-3.5" /> Edit</button>
              {svc.is_active && (
                <button onClick={() => void remove(svc)} className="btn-outline !px-3 !py-1.5 text-xs text-red-600 hover:!border-red-300"><Trash2 className="h-3.5 w-3.5" /></button>
              )}
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <Modal title={editing.id ? 'Edit Service' : 'Add Service'} onClose={() => setEditing(null)}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label">Name *</label>
              <input className="input" value={editing.name ?? ''} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Description</label>
              <textarea rows={3} className="input" value={editing.description ?? ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </div>
            <div>
              <label className="label">Price (₦)</label>
              <input type="number" className="input" value={editing.price ?? 0} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })} />
            </div>
            <div>
              <label className="label">Price Label</label>
              <input className="input" value={editing.price_display ?? ''} onChange={(e) => setEditing({ ...editing, price_display: e.target.value })} placeholder="From ₦25,000 or Request a Quote" />
            </div>
            <div>
              <label className="label">Category</label>
              <input className="input" value={editing.category ?? ''} onChange={(e) => setEditing({ ...editing, category: e.target.value })} />
            </div>
            <div>
              <label className="label">Sort Order</label>
              <input type="number" className="input" value={editing.sort_order ?? 0} onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })} />
            </div>
            <label className="flex items-center gap-2 sm:col-span-2">
              <input type="checkbox" checked={editing.is_active ?? true} onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })} className="h-4 w-4 rounded border-ink-300 text-brand-700" />
              <span className="text-sm font-semibold text-ink-700">Visible on the website</span>
            </label>
          </div>
          <button onClick={() => void save()} className="btn-primary mt-6 w-full" disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save Service
          </button>
        </Modal>
      )}
    </div>
  );
}

// ============ Articles tab ============
function ArticlesTab() {
  const { toast } = useToast();
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Article> | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from('articles').select('*').order('created_at', { ascending: false });
    setArticles(data ?? []);
    setLoading(false);
  }, []);
  useEffect(() => { void load(); }, [load]);

  const save = async () => {
    if (!editing?.title?.trim()) { toast('Title is required.', 'error'); return; }
    setSaving(true);
    const payload = {
      title: editing.title.trim(),
      slug: editing.slug?.trim() || slugify(editing.title),
      excerpt: editing.excerpt ?? '',
      content: editing.content ?? '',
      category: editing.category || 'CAC Registration Guide',
      cover_image_url: editing.cover_image_url ?? '',
      reading_time: Number(editing.reading_time) || 5,
      published: editing.published ?? false,
    };
    const { error } = editing.id
      ? await supabase.from('articles').update(payload).eq('id', editing.id)
      : await supabase.from('articles').insert(payload);
    setSaving(false);
    if (error) { toast(`Could not save: ${error.message}`, 'error'); return; }
    toast('Article saved.', 'success');
    setEditing(null);
    void load();
  };

  const remove = async (a: Article) => {
    if (!window.confirm(`Delete "${a.title}"? This cannot be undone.`)) return;
    const { error } = await supabase.from('articles').delete().eq('id', a.id);
    if (error) { toast('Could not delete the article.', 'error'); return; }
    toast('Article deleted.', 'success');
    void load();
  };

  if (loading) return <Spinner label="Loading articles…" />;

  return (
    <div>
      <button onClick={() => setEditing({ published: false, reading_time: 5 })} className="btn-primary"><Plus className="h-4 w-4" /> New Article</button>
      <div className="mt-6 card divide-y divide-ink-100">
        {articles.map((a) => (
          <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div className="min-w-0">
              <p className="text-sm font-bold text-ink-900">{a.title} {!a.published && <span className="badge ml-1 bg-gold-100 text-gold-800">Draft</span>}</p>
              <p className="text-xs text-ink-500">{a.category} · {a.reading_time} min read</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setEditing(a)} className="btn-outline !px-3 !py-1.5 text-xs"><Pencil className="h-3.5 w-3.5" /> Edit</button>
              <button onClick={() => void remove(a)} className="btn-outline !px-3 !py-1.5 text-xs text-red-600 hover:!border-red-300"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <Modal title={editing.id ? 'Edit Article' : 'New Article'} onClose={() => setEditing(null)}>
          <div className="grid gap-4">
            <div>
              <label className="label">Title *</label>
              <input className="input" value={editing.title ?? ''} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Category</label>
                <input className="input" value={editing.category ?? ''} onChange={(e) => setEditing({ ...editing, category: e.target.value })} />
              </div>
              <div>
                <label className="label">Reading Time (minutes)</label>
                <input type="number" className="input" value={editing.reading_time ?? 5} onChange={(e) => setEditing({ ...editing, reading_time: Number(e.target.value) })} />
              </div>
            </div>
            <div>
              <label className="label">Featured Image URL</label>
              <input className="input" value={editing.cover_image_url ?? ''} onChange={(e) => setEditing({ ...editing, cover_image_url: e.target.value })} placeholder="https://…" />
            </div>
            <div>
              <label className="label">Short Description</label>
              <textarea rows={2} className="input" value={editing.excerpt ?? ''} onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })} />
            </div>
            <div>
              <label className="label">Content (use ## for section headings, blank line between paragraphs)</label>
              <textarea rows={10} className="input font-mono text-xs" value={editing.content ?? ''} onChange={(e) => setEditing({ ...editing, content: e.target.value })} />
            </div>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={editing.published ?? false} onChange={(e) => setEditing({ ...editing, published: e.target.checked })} className="h-4 w-4 rounded border-ink-300 text-brand-700" />
              <span className="text-sm font-semibold text-ink-700">Published (visible to everyone)</span>
            </label>
          </div>
          <button onClick={() => void save()} className="btn-primary mt-6 w-full" disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save Article
          </button>
        </Modal>
      )}
    </div>
  );
}

// ============ Videos tab ============
function VideosTab() {
  const { toast } = useToast();
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Video> | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingThumb, setUploadingThumb] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from('videos').select('*').order('created_at', { ascending: false });
    setVideos(data ?? []);
    setLoading(false);
  }, []);
  useEffect(() => { void load(); }, [load]);

  const uploadThumbnail = async (file: File) => {
    if (!editing) return;
    setUploadingThumb(true);
    const path = `thumbnails/${Date.now()}-${file.name}`;
    const { error } = await supabase.storage.from('application-documents').upload(`admin/${path}`, file, { upsert: true });
    setUploadingThumb(false);
    if (error) { toast('Thumbnail upload failed. You can paste a URL instead.', 'error'); return; }
    const { data: urlData } = supabase.storage.from('application-documents').getPublicUrl(`admin/${path}`);
    setEditing({ ...editing, thumbnail_url: urlData.publicUrl });
    toast('Thumbnail uploaded.', 'success');
  };

  const save = async () => {
    if (!editing?.title?.trim()) { toast('Title is required.', 'error'); return; }
    setSaving(true);
    const payload = {
      title: editing.title.trim(),
      slug: editing.slug?.trim() || slugify(editing.title),
      description: editing.description ?? '',
      category: editing.category || 'CAC Registration Tips',
      video_url: editing.video_url ?? '',
      embed_url: editing.embed_url ?? '',
      embed_type: editing.embed_type ?? 'url',
      thumbnail_url: editing.thumbnail_url ?? '',
      creator_name: editing.creator_name || 'Ellazconsult CAC Agents',
      is_published: editing.is_published ?? false,
    };
    const { error } = editing.id
      ? await supabase.from('videos').update(payload).eq('id', editing.id)
      : await supabase.from('videos').insert(payload);
    setSaving(false);
    if (error) { toast(`Could not save: ${error.message}`, 'error'); return; }
    toast('Video saved.', 'success');
    setEditing(null);
    void load();
  };

  const remove = async (v: Video) => {
    if (!window.confirm(`Delete "${v.title}"? This cannot be undone.`)) return;
    const { error } = await supabase.from('videos').delete().eq('id', v.id);
    if (error) { toast('Could not delete the video.', 'error'); return; }
    toast('Video deleted.', 'success');
    void load();
  };

  const togglePublish = async (v: Video) => {
    const { error } = await supabase.from('videos').update({ is_published: !v.is_published }).eq('id', v.id);
    if (error) { toast('Could not update the video.', 'error'); return; }
    void load();
  };

  if (loading) return <Spinner label="Loading videos…" />;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={() => setEditing({ is_published: false, embed_type: 'url' })} className="btn-primary"><Plus className="h-4 w-4" /> Add Video</button>
        <p className="text-xs text-ink-500">Videos are hosted externally (video URL, TikTok or YouTube embed) — never uploaded to the database.</p>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {videos.map((v) => (
          <div key={v.id} className="card flex gap-4 p-4">
            <img src={v.thumbnail_url} alt="" className="h-24 w-16 shrink-0 rounded-xl object-cover bg-ink-100" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-ink-900">{v.title}</p>
              <p className="text-xs text-ink-500">{v.category} · {v.view_count} views · {v.like_count} likes</p>
              <p className={`mt-1 text-xs font-bold ${v.is_published ? 'text-brand-700' : 'text-gold-700'}`}>
                {v.is_published ? 'Published' : 'Unpublished'}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button onClick={() => setEditing(v)} className="btn-outline !px-2.5 !py-1 text-xs"><Pencil className="h-3 w-3" /> Edit</button>
                <button onClick={() => void togglePublish(v)} className="btn-outline !px-2.5 !py-1 text-xs">
                  {v.is_published ? 'Unpublish' : 'Publish'}
                </button>
                <button onClick={() => void remove(v)} className="btn-outline !px-2.5 !py-1 text-xs text-red-600 hover:!border-red-300"><Trash2 className="h-3 w-3" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <Modal title={editing.id ? 'Edit Video' : 'Add Video'} onClose={() => setEditing(null)}>
          <div className="grid gap-4">
            <div>
              <label className="label">Title *</label>
              <input className="input" value={editing.title ?? ''} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            </div>
            <div>
              <label className="label">Description</label>
              <textarea rows={2} className="input" value={editing.description ?? ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </div>
            <div>
              <label className="label">Category</label>
              <select className="input" value={editing.category ?? ''} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
                {['CAC Registration Tips', 'Business Registration Explained', 'CAC Mistakes to Avoid', 'Business Name Registration', 'LTD Registration', 'Business Compliance Tips', 'Entrepreneurship Tips', 'Frequently Asked Questions'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Video Source Type</label>
              <select className="input" value={editing.embed_type ?? 'url'} onChange={(e) => setEditing({ ...editing, embed_type: e.target.value as Video['embed_type'] })}>
                <option value="url">Direct video URL (mp4)</option>
                <option value="tiktok">TikTok embed</option>
                <option value="youtube">YouTube embed</option>
              </select>
            </div>
            {editing.embed_type === 'url' ? (
              <div>
                <label className="label">Video URL (mp4 link)</label>
                <input className="input" value={editing.video_url ?? ''} onChange={(e) => setEditing({ ...editing, video_url: e.target.value })} placeholder="https://…/video.mp4" />
              </div>
            ) : (
              <div>
                <label className="label">Embed URL</label>
                <input className="input" value={editing.embed_url ?? ''} onChange={(e) => setEditing({ ...editing, embed_url: e.target.value })} placeholder="https://www.tiktok.com/embed/… or https://www.youtube.com/embed/…" />
              </div>
            )}
            <div>
              <label className="label">Thumbnail</label>
              <div className="flex gap-2">
                <input className="input" value={editing.thumbnail_url ?? ''} onChange={(e) => setEditing({ ...editing, thumbnail_url: e.target.value })} placeholder="Image URL or upload" />
                <label className="btn-outline shrink-0 cursor-pointer !py-2 text-xs">
                  {uploadingThumb ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Upload'}
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void uploadThumbnail(f); e.target.value = ''; }} />
                </label>
              </div>
            </div>
            <div>
              <label className="label">Creator Name</label>
              <input className="input" value={editing.creator_name ?? ''} onChange={(e) => setEditing({ ...editing, creator_name: e.target.value })} />
            </div>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={editing.is_published ?? false} onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })} className="h-4 w-4 rounded border-ink-300 text-brand-700" />
              <span className="text-sm font-semibold text-ink-700">Published (visible to visitors)</span>
            </label>
          </div>
          <button onClick={() => void save()} className="btn-primary mt-6 w-full" disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save Video
          </button>
        </Modal>
      )}
    </div>
  );
}

// ============ Testimonials tab ============
function TestimonialsTab() {
  const { toast } = useToast();
  const [items, setItems] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Testimonial> | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from('testimonials').select('*').order('sort_order');
    setItems(data ?? []);
    setLoading(false);
  }, []);
  useEffect(() => { void load(); }, [load]);

  const save = async () => {
    if (!editing?.customer_name?.trim() || !editing?.testimonial?.trim()) {
      toast('Customer name and testimonial are required.', 'error');
      return;
    }
    setSaving(true);
    const payload = {
      customer_name: editing.customer_name.trim(),
      customer_photo_url: editing.customer_photo_url ?? '',
      testimonial: editing.testimonial.trim(),
      service_received: editing.service_received ?? '',
      rating: Number(editing.rating) || 5,
      is_sample: editing.is_sample ?? false,
      is_published: editing.is_published ?? true,
      sort_order: Number(editing.sort_order) || 0,
    };
    const { error } = editing.id
      ? await supabase.from('testimonials').update(payload).eq('id', editing.id)
      : await supabase.from('testimonials').insert(payload);
    setSaving(false);
    if (error) { toast(`Could not save: ${error.message}`, 'error'); return; }
    toast('Testimonial saved.', 'success');
    setEditing(null);
    void load();
  };

  const remove = async (t: Testimonial) => {
    if (!window.confirm(`Delete the testimonial from "${t.customer_name}"?`)) return;
    const { error } = await supabase.from('testimonials').delete().eq('id', t.id);
    if (error) { toast('Could not delete.', 'error'); return; }
    toast('Testimonial deleted.', 'success');
    void load();
  };

  if (loading) return <Spinner label="Loading testimonials…" />;

  return (
    <div>
      <p className="mb-4 rounded-xl bg-gold-50 p-3 text-xs text-gold-900">
        Mark testimonials as "sample" unless you have the customer's permission to publish their real words.
      </p>
      <button onClick={() => setEditing({ rating: 5, is_published: true, is_sample: false })} className="btn-primary"><Plus className="h-4 w-4" /> Add Testimonial</button>
      <div className="mt-6 card divide-y divide-ink-100">
        {items.map((t) => (
          <div key={t.id} className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div className="min-w-0">
              <p className="text-sm font-bold text-ink-900">
                {t.customer_name}
                {t.is_sample && <span className="badge ml-2 bg-gold-100 text-gold-800">Sample</span>}
                {!t.is_published && <span className="badge ml-2 bg-ink-100 text-ink-500">Hidden</span>}
              </p>
              <p className="text-xs text-ink-500">{t.service_received}</p>
            </div>
            <div className="flex items-center gap-1">
              {Array.from({ length: t.rating }).map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-gold-500 text-gold-500" />)}
            </div>
            <div className="flex gap-2">
              <button onClick={() => setEditing(t)} className="btn-outline !px-3 !py-1.5 text-xs"><Pencil className="h-3.5 w-3.5" /> Edit</button>
              <button onClick={() => void remove(t)} className="btn-outline !px-3 !py-1.5 text-xs text-red-600 hover:!border-red-300"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <Modal title={editing.id ? 'Edit Testimonial' : 'Add Testimonial'} onClose={() => setEditing(null)}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Customer Name *</label>
              <input className="input" value={editing.customer_name ?? ''} onChange={(e) => setEditing({ ...editing, customer_name: e.target.value })} />
            </div>
            <div>
              <label className="label">Service Received</label>
              <input className="input" value={editing.service_received ?? ''} onChange={(e) => setEditing({ ...editing, service_received: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Testimonial *</label>
              <textarea rows={3} className="input" value={editing.testimonial ?? ''} onChange={(e) => setEditing({ ...editing, testimonial: e.target.value })} />
            </div>
            <div>
              <label className="label">Rating (1-5)</label>
              <input type="number" min={1} max={5} className="input" value={editing.rating ?? 5} onChange={(e) => setEditing({ ...editing, rating: Number(e.target.value) })} />
            </div>
            <div>
              <label className="label">Sort Order</label>
              <input type="number" className="input" value={editing.sort_order ?? 0} onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })} />
            </div>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={editing.is_sample ?? false} onChange={(e) => setEditing({ ...editing, is_sample: e.target.checked })} className="h-4 w-4 rounded border-ink-300 text-brand-700" />
              <span className="text-sm font-semibold text-ink-700">Mark as sample content</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={editing.is_published ?? true} onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })} className="h-4 w-4 rounded border-ink-300 text-brand-700" />
              <span className="text-sm font-semibold text-ink-700">Published</span>
            </label>
          </div>
          <button onClick={() => void save()} className="btn-primary mt-6 w-full" disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save Testimonial
          </button>
        </Modal>
      )}
    </div>
  );
}

// ============ FAQs tab ============
function FaqsTab() {
  const { toast } = useToast();
  const [items, setItems] = useState<Faq[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Faq> | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from('faqs').select('*').order('sort_order');
    setItems(data ?? []);
    setLoading(false);
  }, []);
  useEffect(() => { void load(); }, [load]);

  const save = async () => {
    if (!editing?.question?.trim() || !editing?.answer?.trim()) {
      toast('Question and answer are required.', 'error');
      return;
    }
    setSaving(true);
    const payload = {
      question: editing.question.trim(),
      answer: editing.answer.trim(),
      category: editing.category || 'General',
      sort_order: Number(editing.sort_order) || 0,
      is_published: editing.is_published ?? true,
    };
    const { error } = editing.id
      ? await supabase.from('faqs').update(payload).eq('id', editing.id)
      : await supabase.from('faqs').insert(payload);
    setSaving(false);
    if (error) { toast(`Could not save: ${error.message}`, 'error'); return; }
    toast('FAQ saved.', 'success');
    setEditing(null);
    void load();
  };

  const remove = async (f: Faq) => {
    if (!window.confirm('Delete this FAQ?')) return;
    const { error } = await supabase.from('faqs').delete().eq('id', f.id);
    if (error) { toast('Could not delete.', 'error'); return; }
    toast('FAQ deleted.', 'success');
    void load();
  };

  if (loading) return <Spinner label="Loading FAQs…" />;

  return (
    <div>
      <button onClick={() => setEditing({ is_published: true, category: 'General' })} className="btn-primary"><Plus className="h-4 w-4" /> Add FAQ</button>
      <div className="mt-6 card divide-y divide-ink-100">
        {items.map((f) => (
          <div key={f.id} className="flex items-center justify-between gap-3 p-5">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-ink-900">{f.question}</p>
              <p className="text-xs text-ink-500">{f.category}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setEditing(f)} className="btn-outline !px-3 !py-1.5 text-xs"><Pencil className="h-3.5 w-3.5" /></button>
              <button onClick={() => void remove(f)} className="btn-outline !px-3 !py-1.5 text-xs text-red-600 hover:!border-red-300"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <Modal title={editing.id ? 'Edit FAQ' : 'Add FAQ'} onClose={() => setEditing(null)}>
          <div className="grid gap-4">
            <div>
              <label className="label">Question *</label>
              <input className="input" value={editing.question ?? ''} onChange={(e) => setEditing({ ...editing, question: e.target.value })} />
            </div>
            <div>
              <label className="label">Answer *</label>
              <textarea rows={4} className="input" value={editing.answer ?? ''} onChange={(e) => setEditing({ ...editing, answer: e.target.value })} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Category</label>
                <input className="input" value={editing.category ?? ''} onChange={(e) => setEditing({ ...editing, category: e.target.value })} />
              </div>
              <div>
                <label className="label">Sort Order</label>
                <input type="number" className="input" value={editing.sort_order ?? 0} onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })} />
              </div>
            </div>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={editing.is_published ?? true} onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })} className="h-4 w-4 rounded border-ink-300 text-brand-700" />
              <span className="text-sm font-semibold text-ink-700">Published</span>
            </label>
          </div>
          <button onClick={() => void save()} className="btn-primary mt-6 w-full" disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save FAQ
          </button>
        </Modal>
      )}
    </div>
  );
}

// ============ Customers tab ============
function CustomersTab() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
      setProfiles(data ?? []);
      setLoading(false);
    })();
  }, []);

  if (loading) return <Spinner label="Loading customers…" />;
  if (profiles.length === 0) return <div className="mt-6"><EmptyState title="No customers yet" description="Registered customers appear here." /></div>;

  return (
    <div className="card divide-y divide-ink-100">
      {profiles.map((p) => (
        <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <p className="text-sm font-bold text-ink-900">{p.full_name || 'Unnamed'}</p>
            <p className="text-xs text-ink-500">{p.email} · {p.phone || 'No phone'}</p>
          </div>
          <p className="text-xs text-ink-400">Joined {formatDate(p.created_at)}</p>
        </div>
      ))}
    </div>
  );
}

// ============ Payments tab ============
function PaymentsTab() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      const { data } = await supabase.from('payments').select('*').order('created_at', { ascending: false });
      setPayments(data ?? []);
      setLoading(false);
    })();
  }, []);

  if (loading) return <Spinner label="Loading payments…" />;
  if (payments.length === 0) return <div className="mt-6"><EmptyState title="No payments yet" description="Payment records appear here once customers start paying." /></div>;

  const total = payments.filter((p) => p.status === 'Paid').reduce((sum, p) => sum + p.amount, 0);

  return (
    <div>
      <div className="card flex items-center gap-4 p-5">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700"><Wallet className="h-5 w-5" /></span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">Total collected</p>
          <p className="font-display text-2xl font-bold text-ink-900">{formatNaira(total / 100)}</p>
        </div>
      </div>
      <div className="mt-5 card divide-y divide-ink-100">
        {payments.map((p) => (
          <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <p className="font-display text-sm font-bold text-ink-900">{formatNaira(p.amount / 100)}</p>
              <p className="text-xs text-ink-500">{p.provider.toUpperCase()} · {p.provider_reference}</p>
              <p className="text-xs text-ink-400">{formatDate(p.created_at)}</p>
            </div>
            <span className={`badge ${p.status === 'Paid' ? 'bg-brand-100 text-brand-800' : p.status === 'Failed' ? 'bg-red-50 text-red-700' : 'bg-gold-100 text-gold-800'}`}>{p.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============ Settings tab ============
function SettingsTab() {
  const { toast } = useToast();
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void (async () => {
      const { data } = await supabase.from('site_settings').select('*');
      const map: Record<string, string> = {};
      for (const row of data ?? []) map[row.key] = row.value;
      setSettings(map);
      setLoading(false);
    })();
  }, []);

  const save = async () => {
    setSaving(true);
    const updates = Object.entries(settings).map(([key, value]) => ({ key, value, updated_at: new Date().toISOString() }));
    const { error } = await supabase.from('site_settings').upsert(updates, { onConflict: 'key' });
    setSaving(false);
    if (error) { toast(`Could not save settings: ${error.message}`, 'error'); return; }
    toast('Website content saved. Refresh to see changes everywhere.', 'success');
  };

  if (loading) return <Spinner label="Loading settings…" />;

  const fields: [string, string][] = [
    ['site_name', 'Website Name'],
    ['hero_headline', 'Homepage Headline'],
    ['hero_subheadline', 'Homepage Sub-headline'],
    ['whatsapp_number', 'WhatsApp Number (international format, digits only)'],
    ['contact_email', 'Business Email'],
    ['contact_phone', 'Phone Number'],
    ['office_address', 'Office Address'],
    ['facebook_url', 'Facebook URL'],
    ['instagram_url', 'Instagram URL'],
    ['twitter_url', 'X (Twitter) URL'],
    ['linkedin_url', 'LinkedIn URL'],
    ['youtube_url', 'YouTube URL'],
    ['tiktok_url', 'TikTok URL'],
  ];

  return (
    <div className="max-w-2xl">
      <div className="card grid gap-4 p-6 sm:p-8">
        {fields.map(([key, label]) => (
          <div key={key}>
            <label className="label">{label}</label>
            {key === 'hero_subheadline' || key === 'office_address' ? (
              <textarea rows={2} className="input" value={settings[key] ?? ''} onChange={(e) => setSettings({ ...settings, [key]: e.target.value })} />
            ) : (
              <input className="input" value={settings[key] ?? ''} onChange={(e) => setSettings({ ...settings, [key]: e.target.value })} />
            )}
          </div>
        ))}
        <button onClick={() => void save()} className="btn-primary" disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving ? 'Saving…' : 'Save Website Content'}
        </button>
      </div>
    </div>
  );
}

// ============ Main admin page ============
type Profile = { id: string; full_name: string; email: string; phone: string; created_at: string };

export default function Admin() {
  usePageSeo('Admin Dashboard', 'Manage services, applications, content, and payments.');
  const { user, loading: authLoading } = useAuth();
  const [tab, setTab] = useState<Tab>('overview');
  const [stats, setStats] = useState<{ apps: Application[]; profiles: number; payments: Payment[] } | null>(null);

  useEffect(() => {
    void (async () => {
      const [appsRes, profRes, payRes] = await Promise.all([
        supabase.from('applications').select('*'),
        supabase.from('profiles').select('id', { count: 'exact' }).limit(1),
        supabase.from('payments').select('*'),
      ]);
      const count = profRes.count;
      setStats({ apps: appsRes.data ?? [], profiles: typeof count === 'number' ? count : 0, payments: payRes.data ?? [] });
    })();
  }, [tab]);

  if (authLoading) return <PageShell title="Admin" description="Loading…"><Spinner /></PageShell>;

  const role = getRoleSync();
  if (!user || !isAdminUser(role)) {
    return (
      <PageShell title="Admin Access" description="Sign in with an administrator account to view this page.">
        <div className="container-x section-pad">
          <EmptyState
            icon={<ShieldCheck className="h-7 w-7" />}
            title="Administrator access required"
            description="This area is protected. Sign in with an admin account to manage the platform."
            action={<Link to="/login" className="btn-primary">Sign In</Link>}
          />
        </div>
      </PageShell>
    );
  }

  const pending = stats?.apps.filter((a) => a.status !== 'Completed' && a.status !== 'Cancelled').length ?? 0;
  const completed = stats?.apps.filter((a) => a.status === 'Completed').length ?? 0;
  const paid = stats?.payments.filter((p) => p.status === 'Paid').reduce((s, p) => s + p.amount, 0) ?? 0;

  // simple bar chart: applications per status
  const chartData = APPLICATION_STATUSES.map((s) => ({
    status: s,
    count: stats?.apps.filter((a) => a.status === s).length ?? 0,
  }));
  const maxCount = Math.max(1, ...chartData.map((d) => d.count));

  const statCards = [
    { label: 'Total Customers', value: stats?.profiles ?? 0, Icon: Users },
    { label: 'Total Applications', value: stats?.apps.length ?? 0, Icon: FileText },
    { label: 'Pending', value: pending, Icon: HelpCircle },
    { label: 'Completed', value: completed, Icon: LayoutDashboard },
    { label: 'Revenue (Paid)', value: formatNaira(paid / 100), Icon: Wallet, isText: true },
  ];

  return (
    <PageShell title="Admin Dashboard" description="Manage the platform, applications, and content.">
      <div className="container-x py-10">
        <h1 className="font-display text-2xl font-bold text-ink-900">Admin Dashboard</h1>

        {/* Stats */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {statCards.map(({ label, value, Icon, isText }) => (
            <div key={label} className="card flex items-center gap-4 p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-400">{label}</p>
                <p className={`font-display font-bold text-ink-900 ${isText ? 'text-base' : 'text-2xl'}`}>{value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="mt-8 flex gap-2 overflow-x-auto rounded-2xl bg-ink-50 p-1.5">
          {TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                tab === id ? 'bg-brand-700 text-white shadow-soft' : 'text-ink-600 hover:bg-ink-100'
              }`}
            >
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </div>

        <div className="mt-6">
          {tab === 'overview' && (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="card p-6">
                <h2 className="font-display text-lg font-bold text-ink-900">Applications by status</h2>
                <div className="mt-6 space-y-4">
                  {chartData.map((d) => (
                    <div key={d.status}>
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-ink-600">{d.status}</span>
                        <span className="text-ink-900">{d.count}</span>
                      </div>
                      <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-ink-100">
                        <div className="h-full rounded-full bg-brand-600 transition-all duration-500" style={{ width: `${(d.count / maxCount) * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="card p-6">
                <h2 className="font-display text-lg font-bold text-ink-900">Latest applications</h2>
                {stats && stats.apps.length > 0 ? (
                  <div className="mt-4 divide-y divide-ink-100">
                    {[...stats.apps]
                      .sort((a, b) => b.created_at.localeCompare(a.created_at))
                      .slice(0, 6)
                      .map((a) => (
                        <div key={a.id} className="flex items-center justify-between gap-3 py-3">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-ink-900">{a.business_name_first}</p>
                            <p className="text-xs text-ink-500">{a.reference_number} · {formatDate(a.created_at)}</p>
                          </div>
                          <StatusBadge status={a.status} />
                        </div>
                      ))}
                  </div>
                ) : (
                  <p className="mt-4 text-sm text-ink-500">No applications yet. They will appear here as customers apply.</p>
                )}
              </div>
            </div>
          )}
          {tab === 'applications' && <ApplicationsTab />}
          {tab === 'services' && <ServicesTab />}
          {tab === 'articles' && <ArticlesTab />}
          {tab === 'videos' && <VideosTab />}
          {tab === 'testimonials' && <TestimonialsTab />}
          {tab === 'faqs' && <FaqsTab />}
          {tab === 'customers' && <CustomersTab />}
          {tab === 'payments' && <PaymentsTab />}
          {tab === 'settings' && <SettingsTab />}
        </div>
      </div>
    </PageShell>
  );
}
