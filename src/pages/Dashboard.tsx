import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText, Upload, Receipt, CreditCard, User, CheckCircle2, Clock, Loader2, X, Download, FolderOpen,
} from 'lucide-react';
import { PageShell } from '@/components/PageShell';
import { Spinner, EmptyState, StatusBadge } from '@/components/ui';
import { supabase, getUserRole } from '@/lib/supabase';
import { useAuth } from '@/lib/store';
import { useToast } from '@/components/Toast';
import { usePageSeo } from '@/lib/seo';
import { formatDate, formatNaira } from '@/lib/constants';
import type { Application, ApplicationDocument, Payment, Profile } from '@/lib/types';

type Tab = 'applications' | 'payments' | 'profile';

const STORAGE_BUCKET = 'application-documents';

function UploadDocuments({ application, onUploaded }: {
  application: Application;
  onUploaded: () => void;
}) {
  const { user, toast } = { ...useAuth(), ...useToast() };
  const [docs, setDocs] = useState<ApplicationDocument[]>([]);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const loadDocs = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('application_documents')
      .select('*')
      .eq('application_id', application.id);
    setDocs(data ?? []);
  }, [application.id, user]);

  useEffect(() => {
    void loadDocs();
  }, [loadDocs]);

  const upload = async (files: FileList | null) => {
    if (!files || !user) return;
    setUploading(true);
    for (const file of Array.from(files)) {
      if (file.size > 10 * 1024 * 1024) {
        toast(`"${file.name}" is larger than 10MB.`, 'error');
        continue;
      }
      const path = `${user.id}/${application.id}/${Date.now()}-${file.name}`;
      // eslint-disable-next-line no-await-in-loop
      const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(path, file);
      if (error) {
        toast(`Could not upload "${file.name}".`, 'error');
        continue;
      }
      await supabase.from('application_documents').insert({
        application_id: application.id,
        uploaded_by: user.id,
        file_name: file.name,
        storage_path: path,
        file_size: file.size,
        mime_type: file.type,
      });
    }
    setUploading(false);
    toast('Documents uploaded securely.', 'success');
    onUploaded();
    void loadDocs();
  };

  const download = async (doc: ApplicationDocument) => {
    const { data } = await supabase.storage.from(STORAGE_BUCKET).createSignedUrl(doc.storage_path, 300);
    if (data?.signedUrl) window.open(data.signedUrl, '_blank');
  };

  const remove = async (doc: ApplicationDocument) => {
    await supabase.storage.from(STORAGE_BUCKET).remove([doc.storage_path]);
    await supabase.from('application_documents').delete().eq('id', doc.id);
    void loadDocs();
  };

  return (
    <div className="mt-4 rounded-xl border border-ink-100 bg-ink-50/60 p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-bold uppercase tracking-wide text-ink-500">
          Documents ({docs.length})
        </p>
        <label className="btn-outline !px-3 !py-1.5 text-xs cursor-pointer">
          {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
          {uploading ? 'Uploading…' : 'Upload'}
          <input
            type="file"
            multiple
            accept="image/*,application/pdf"
            className="hidden"
            onChange={(e) => { void upload(e.target.files); e.target.value = ''; }}
          />
        </label>
      </div>
      {docs.length === 0 ? (
        <p className="mt-3 text-xs text-ink-500">
          No documents yet. Upload your ID and supporting files here.
        </p>
      ) : (
        <ul className="mt-3 space-y-2">
          {docs.map((d) => (
            <li key={d.id} className="flex items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-xs">
              <span className="flex min-w-0 items-center gap-2">
                <FolderOpen className="h-3.5 w-3.5 shrink-0 text-brand-600" />
                <span className="truncate text-ink-700">{d.file_name}</span>
              </span>
              <span className="flex shrink-0 items-center gap-1">
                <button onClick={() => void download(d)} aria-label={`Download ${d.file_name}`} className="rounded p-1 text-ink-400 hover:text-brand-700">
                  <Download className="h-3.5 w-3.5" />
                </button>
                <button onClick={() => void remove(d)} aria-label={`Remove ${d.file_name}`} className="rounded p-1 text-ink-400 hover:text-red-600">
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ApplicationCard({ app, onChanged }: { app: Application; onChanged: () => void }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="card p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-xs font-bold text-brand-700">{app.reference_number}</p>
          <h3 className="mt-0.5 font-display text-base font-bold text-ink-900">{app.service_name || app.business_name_first}</h3>
          <p className="text-xs text-ink-500">Submitted {formatDate(app.created_at)}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`badge ${app.payment_status === 'Paid' ? 'bg-brand-100 text-brand-800' : 'bg-gold-100 text-gold-800'}`}>
            {app.payment_status}
          </span>
          <StatusBadge status={app.status} />
        </div>
      </div>
      <button
        onClick={() => setExpanded((v) => !v)}
        className="mt-3 text-xs font-bold text-brand-700 hover:underline"
      >
        {expanded ? 'Hide details' : 'View details & documents'}
      </button>
      {expanded && (
        <div className="animate-fade-in">
          <dl className="mt-4 grid gap-x-6 gap-y-2 rounded-xl bg-ink-50 p-4 text-xs sm:grid-cols-2">
            {[
              ['Business name', app.business_name_first],
              ['Alternative name', app.business_name_alt || '—'],
              ['Business type', app.business_type],
              ['Address', app.business_address],
              ['State', app.state_of_residence],
              ['Nature of business', app.nature_of_business],
            ].map(([k, v]) => (
              <div key={k} className="flex gap-1.5">
                <dt className="shrink-0 font-semibold text-ink-500">{k}:</dt>
                <dd className="text-ink-800">{v}</dd>
              </div>
            ))}
          </dl>
          {app.admin_notes && (
            <p className="mt-3 rounded-xl bg-brand-50 p-3 text-xs text-brand-900">
              <strong>Team note:</strong> {app.admin_notes}
            </p>
          )}
          <UploadDocuments application={app} onUploaded={onChanged} />
        </div>
      )}
    </div>
  );
}

export default function Dashboard() {
  usePageSeo('My Dashboard', 'Manage your applications, payments, documents, and profile.');
  const { user, loading: authLoading, isAdmin } = useAuth();
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>('applications');
  const [apps, setApps] = useState<Application[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);

  const loadAll = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const [appsRes, payRes, profRes] = await Promise.all([
      supabase.from('applications').select('*').order('created_at', { ascending: false }),
      supabase.from('payments').select('*').order('created_at', { ascending: false }),
      supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
    ]);
    setApps(appsRes.data ?? []);
    setPayments(payRes.data ?? []);
    setProfile(profRes.data ?? null);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (!authLoading && user) void loadAll();
    else if (!authLoading && !user) setLoading(false);
  }, [authLoading, user, loadAll]);

  if (authLoading) return <PageShell title="Dashboard" description="Loading…"><Spinner label="Loading…" /></PageShell>;

  if (!user) {
    return (
      <PageShell title="Sign In Required" description="Sign in to view your dashboard.">
        <div className="container-x section-pad">
          <EmptyState
            icon={<User className="h-7 w-7" />}
            title="Sign in to view your dashboard"
            description="Your applications, documents, and receipts live here once you are signed in."
            action={<Link to="/login" className="btn-primary">Sign In</Link>}
          />
        </div>
      </PageShell>
    );
  }

  if (isAdmin) {
    return (
      <PageShell title="Admin Account" description="You are signed in as an administrator.">
        <div className="container-x section-pad">
          <EmptyState
            icon={<User className="h-7 w-7" />}
            title="You are signed in as an administrator"
            description="Admins manage the platform from the Admin Dashboard. Customer applications appear there."
            action={<Link to="/admin" className="btn-primary">Go to Admin Dashboard</Link>}
          />
        </div>
      </PageShell>
    );
  }

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSavingProfile(true);
    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: profile.full_name,
        phone: profile.phone,
        whatsapp_number: profile.whatsapp_number,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id);
    setSavingProfile(false);
    if (error) {
      toast('Could not save your profile. Please try again.', 'error');
      return;
    }
    toast('Profile updated.', 'success');
  };

  const tabBtn = (t: Tab, label: string, Icon: typeof FileText) => (
    <button
      onClick={() => setTab(t)}
      className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
        tab === t ? 'bg-brand-700 text-white shadow-soft' : 'text-ink-600 hover:bg-ink-100'
      }`}
    >
      <Icon className="h-4 w-4" /> {label}
    </button>
  );

  return (
    <PageShell title="My Dashboard" description="Manage your applications, payments, and profile.">
      <div className="container-x py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-ink-900">
              Hello, {(profile?.full_name || user.fullName || user.email).split(' ')[0]}
            </h1>
            <p className="text-sm text-ink-500">Here is everything about your registrations.</p>
          </div>
          <Link to="/apply" className="btn-primary">New Application</Link>
        </div>

        {/* Stats */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            { label: 'Total Applications', value: apps.length, Icon: FileText },
            { label: 'In Progress', value: apps.filter((a) => a.status !== 'Completed' && a.status !== 'Cancelled').length, Icon: Clock },
            { label: 'Completed', value: apps.filter((a) => a.status === 'Completed').length, Icon: CheckCircle2 },
          ].map(({ label, value, Icon }) => (
            <div key={label} className="card flex items-center gap-4 p-5">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">{label}</p>
                <p className="font-display text-2xl font-bold text-ink-900">{value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="mt-8 flex gap-2 overflow-x-auto rounded-2xl bg-ink-50 p-1.5">
          {tabBtn('applications', 'My Applications', FileText)}
          {tabBtn('payments', 'Payments & Receipts', CreditCard)}
          {tabBtn('profile', 'My Profile', User)}
        </div>

        <div className="mt-6">
          {loading ? (
            <Spinner label="Loading your data…" />
          ) : tab === 'applications' ? (
            apps.length === 0 ? (
              <EmptyState
                icon={<FileText className="h-7 w-7" />}
                title="No applications yet"
                description="When you apply for a CAC service, your applications and their status will appear here."
                action={<Link to="/apply" className="btn-primary">Start Your First Application</Link>}
              />
            ) : (
              <div className="space-y-4">
                {apps.map((a) => (
                  <ApplicationCard key={a.id} app={a} onChanged={() => void loadAll()} />
                ))}
              </div>
            )
          ) : tab === 'payments' ? (
            payments.length === 0 ? (
              <EmptyState
                icon={<Receipt className="h-7 w-7" />}
                title="No payments yet"
                description="Payment records and agency-issued receipts for your applications will appear here."
              />
            ) : (
              <div className="card divide-y divide-ink-100">
                {payments.map((p) => (
                  <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 p-5">
                    <div>
                      <p className="font-display text-sm font-bold text-ink-900">{formatNaira(p.amount / 100)}</p>
                      <p className="text-xs text-ink-500">
                        {p.provider.toUpperCase()} · {p.provider_reference}
                      </p>
                      <p className="text-xs text-ink-400">{formatDate(p.created_at)}</p>
                    </div>
                    <span className={`badge ${p.status === 'Paid' ? 'bg-brand-100 text-brand-800' : p.status === 'Failed' ? 'bg-red-50 text-red-700' : 'bg-gold-100 text-gold-800'}`}>
                      {p.status}
                    </span>
                  </div>
                ))}
              </div>
            )
          ) : (
            profile && (
              <form onSubmit={(e) => void saveProfile(e)} className="card max-w-xl space-y-5 p-6 sm:p-8">
                <h2 className="font-display text-lg font-bold text-ink-900">Profile details</h2>
                <div>
                  <label htmlFor="p-name" className="label">Full Name</label>
                  <input id="p-name" className="input" value={profile.full_name} onChange={(e) => setProfile({ ...profile, full_name: e.target.value })} />
                </div>
                <div>
                  <label htmlFor="p-email" className="label">Email (sign-in)</label>
                  <input id="p-email" className="input bg-ink-50" value={profile.email} disabled />
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="p-phone" className="label">Phone</label>
                    <input id="p-phone" className="input" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
                  </div>
                  <div>
                    <label htmlFor="p-wa" className="label">WhatsApp</label>
                    <input id="p-wa" className="input" value={profile.whatsapp_number} onChange={(e) => setProfile({ ...profile, whatsapp_number: e.target.value })} />
                  </div>
                </div>
                <button type="submit" className="btn-primary" disabled={savingProfile}>
                  {savingProfile ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                  {savingProfile ? 'Saving…' : 'Save Changes'}
                </button>
              </form>
            )
          )}
        </div>
      </div>
    </PageShell>
  );
}
