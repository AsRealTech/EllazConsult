import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, CreditCard, ExternalLink, Loader2, ShieldCheck } from 'lucide-react';
import { PageShell } from '@/components/PageShell';
import { EmptyState, Spinner, StatusBadge } from '@/components/ui';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/store';
import { useToast } from '@/components/Toast';
import { usePageSeo } from '@/lib/seo';
import { formatNaira } from '@/lib/constants';
import { isPaystackConfigured, startPaystackCheckout } from '@/lib/payments';
import type { Application } from '@/lib/types';

export default function Payments() {
  usePageSeo('Pay for Your Application', 'Complete payment for your CAC registration application securely with Paystack.');
  const [params] = useSearchParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState<string | null>(null);

  const ref = params.get('ref');
  const app = apps.find((a) => a.reference_number === ref) ?? null;

  const load = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    const { data } = await supabase
      .from('applications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    setApps(data ?? []);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (!user) setLoading(false);
    else void load();
  }, [user, load]);

  const pay = async () => {
    if (!app) return;
    setPaying(app.id);
    try {
      const { authorizationUrl } = await startPaystackCheckout({
        email: app.email,
        amountNaira: app.service_price_naira,
        reference: app.reference_number,
        name: app.full_name,
        phone: app.phone,
      });
      window.location.href = authorizationUrl;
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Could not start checkout. Please try again.', 'error');
      setPaying(null);
    }
  };

  if (loading) {
    return <PageShell title="Payments" description="Loading…"><Spinner label="Loading…" /></PageShell>;
  }

  if (!user) {
    return (
      <PageShell title="Sign In Required" description="Sign in to pay for your application.">
        <div className="container-x section-pad">
          <EmptyState
            icon={<CreditCard className="h-7 w-7" />}
            title="Sign in to pay"
            description="Payments are tied to your account so your receipts stay in one place."
            action={<Link to="/login" className="btn-primary">Sign In</Link>}
          />
        </div>
      </PageShell>
    );
  }

  if (!app) {
    return (
      <PageShell title="Application Not Found" description="We could not find that application.">
        <div className="container-x section-pad">
          <EmptyState
            title="Application not found"
            description={ref ? `No application with reference "${ref}" was found on your account.` : 'Open this page from your dashboard by choosing an application to pay for.'}
            action={<Link to="/dashboard" className="btn-primary">Go to Dashboard</Link>}
          />
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell title="Complete Payment" description="Pay securely for your application with Paystack.">
      <div className="container-x max-w-xl py-12">
        {!isPaystackConfigured() && (
          <div className="mb-6 rounded-2xl border border-gold-200 bg-gold-50 p-5 text-xs leading-relaxed text-gold-900">
            Online payment is not enabled yet. Our team will send you payment instructions on
            WhatsApp after reviewing your application.
          </div>
        )}
        <div className="card p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-mono text-xs font-bold text-brand-700">{app.reference_number}</p>
              <h1 className="mt-1 font-display text-xl font-bold text-ink-900">{app.service_name || app.business_name_first}</h1>
            </div>
            <StatusBadge status={app.payment_status} />
          </div>

          <div className="mt-6 flex items-center justify-between rounded-2xl bg-brand-50 p-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-brand-800">Amount due</p>
              <p className="font-display text-2xl font-bold text-ink-900">{formatNaira(app.service_price_naira)}</p>
              <p className="mt-0.5 text-xs text-ink-500">Final amount is confirmed by our team after review.</p>
            </div>
            <ShieldCheck className="h-8 w-8 text-brand-600" />
          </div>

          {app.payment_status === 'Paid' ? (
            <div className="mt-6 flex items-center gap-3 rounded-2xl bg-brand-50 p-5">
              <CheckCircle2 className="h-6 w-6 shrink-0 text-brand-600" />
              <p className="text-sm font-semibold text-brand-800">
                This application is already marked as paid. Agency-issued receipts appear in your dashboard.
              </p>
            </div>
          ) : (
            <button onClick={() => void pay()} className="btn-primary mt-6 w-full py-3.5" disabled={!isPaystackConfigured() || paying === app.id}>
              {paying === app.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <ExternalLink className="h-4 w-4" />}
              {paying === app.id ? 'Opening secure checkout…' : 'Pay Securely with Paystack'}
            </button>
          )}

          <p className="mt-4 text-center text-xs text-ink-400">
            Payments are processed by Paystack. Card details are never visible to us. Transactions
            are verified on our server before your application is marked as paid.
          </p>
          <Link to="/dashboard" className="btn-outline mt-5 w-full">Back to Dashboard</Link>
        </div>
      </div>
    </PageShell>
  );
}
