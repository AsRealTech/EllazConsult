import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, FileText, Info } from 'lucide-react';
import { PageShell, PageHeader } from '@/components/PageShell';
import { Spinner, EmptyState, StatusBadge } from '@/components/ui';
import { supabase } from '@/lib/supabase';
import { usePageSeo } from '@/lib/seo';
import { formatDate } from '@/lib/constants';

interface TrackResult {
  reference_number: string;
  service_name: string;
  status: string;
  payment_status: string;
  admin_notes: string;
  created_at: string;
  updated_at: string;
}

const ALL_STATUSES = ['Submitted', 'Under Review', 'Awaiting Documents', 'Processing', 'Approved', 'Completed'];

function StatusTimeline({ current }: { current: string }) {
  if (current === 'Cancelled') {
    return <p className="text-sm font-semibold text-red-700">This application was cancelled. Contact us on WhatsApp if this is unexpected.</p>;
  }
  const idx = ALL_STATUSES.indexOf(current);
  return (
    <ol className="space-y-0">
      {ALL_STATUSES.map((s, i) => {
        const done = i <= idx;
        return (
          <li key={s} className="relative flex gap-4 pb-6 last:pb-0">
            {i < ALL_STATUSES.length - 1 && (
              <span className={`absolute left-[11px] top-6 h-full w-0.5 ${i < idx ? 'bg-brand-600' : 'bg-ink-200'}`} />
            )}
            <span className={`relative z-10 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${done ? 'border-brand-600 bg-brand-600' : 'border-ink-200 bg-white'}`}>
              {done && <span className="h-2 w-2 rounded-full bg-white" />}
            </span>
            <div>
              <p className={`text-sm font-bold ${done ? 'text-ink-900' : 'text-ink-400'}`}>{s}</p>
              {i === idx && <p className="text-xs text-ink-500">Current stage</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export default function Track() {
  usePageSeo('Track Your Application', 'Check the status of your CAC registration application with your reference number.');
  const [params] = useSearchParams();
  const [ref, setRef] = useState(params.get('ref') ?? '');
  const [result, setResult] = useState<TrackResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const lookup = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!ref.trim()) return;
    setLoading(true);
    setResult(null);
    const { data, error } = await supabase.rpc('get_application_status', { ref_number: ref.trim() });
    setResult(error ? null : (data as TrackResult[])[0] ?? null);
    setSearched(true);
    setLoading(false);
  };

  // Pre-fill from query param on first mount
  useEffect(() => {
    const initial = params.get('ref');
    if (initial) void lookup();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <PageShell
      title="Track Your Application"
      description="Check the progress of your CAC registration application using your unique reference number."
    >
      <PageHeader
        eyebrow="Application Tracking"
        title="Where is my application?"
        description="Enter the reference number from your submission confirmation."
      />
      <div className="container-x max-w-2xl py-12">
        <form onSubmit={(e) => void lookup(e)} className="card flex gap-2 p-3">
          <input
            className="input border-0 focus:ring-0"
            value={ref}
            onChange={(e) => setRef(e.target.value.toUpperCase())}
            placeholder="e.g. CAC-A1B2-C3D4"
            aria-label="Application reference number"
          />
          <button type="submit" className="btn-primary shrink-0" disabled={loading}>
            <Search className="h-4 w-4" /> Track
          </button>
        </form>

        {loading && <Spinner label="Searching…" />}

        {!loading && searched && !result && (
          <div className="mt-8">
            <EmptyState
              icon={<FileText className="h-7 w-7" />}
              title="No application found"
              description={`We could not find an application with reference "${ref}". Check the number and try again, or contact us on WhatsApp for help.`}
              action={<Link to="/contact" className="btn-outline">Contact Support</Link>}
            />
          </div>
        )}

        {result && (
          <div className="card mt-8 p-6 sm:p-8 animate-fade-up">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">Reference</p>
                <p className="font-display text-xl font-bold text-ink-900">{result.reference_number}</p>
              </div>
              <StatusBadge status={result.status} />
            </div>
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              <div>
                <h2 className="text-sm font-bold text-ink-900">Progress</h2>
                <div className="mt-4"><StatusTimeline current={result.status} /></div>
              </div>
              <div className="space-y-4 text-sm">
                <div>
                  <p className="font-semibold text-ink-500">Service</p>
                  <p className="font-bold text-ink-900">{result.service_name || '—'}</p>
                </div>
                <div>
                  <p className="font-semibold text-ink-500">Payment status</p>
                  <p className="font-bold text-ink-900">{result.payment_status}</p>
                </div>
                <div>
                  <p className="font-semibold text-ink-500">Submitted</p>
                  <p className="font-bold text-ink-900">{formatDate(result.created_at)}</p>
                </div>
                <div>
                  <p className="font-semibold text-ink-500">Last update</p>
                  <p className="font-bold text-ink-900">{formatDate(result.updated_at)}</p>
                </div>
                {result.admin_notes && (
                  <div className="rounded-xl bg-brand-50 p-4">
                    <p className="font-semibold text-brand-800">Note from our team</p>
                    <p className="mt-1 text-ink-700">{result.admin_notes}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-4">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
          <p className="text-xs leading-relaxed text-blue-900">
            The status shown reflects our agency's internal processing of your application. It is
            not an official CAC approval status. CAC procedures, fees, and requirements may change;
            verify official information at www.cac.gov.ng.
          </p>
        </div>
      </div>
    </PageShell>
  );
}
