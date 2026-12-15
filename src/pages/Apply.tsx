import { useMemo, useState, useRef, useCallback } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, CheckCircle2, Copy, FileUp, Info, Loader2, PartyPopper, ShieldCheck, X,
} from 'lucide-react';
import { PageShell } from '@/components/PageShell';
import { useToast } from '@/components/Toast';
import { supabase } from '@/lib/supabase';
import { useServices } from '@/lib/hooks';
import { useAuth } from '@/lib/store';
import { usePageSeo } from '@/lib/seo';
import { NIGERIAN_STATES, BUSINESS_TYPES, formatNaira } from '@/lib/constants';

interface FormState {
  full_name: string;
  email: string;
  phone: string;
  whatsapp_number: string;
  business_name_first: string;
  business_name_alt: string;
  business_type: string;
  business_address: string;
  state_of_residence: string;
  nature_of_business: string;
  additional_info: string;
}

const EMPTY: FormState = {
  full_name: '', email: '', phone: '', whatsapp_number: '',
  business_name_first: '', business_name_alt: '', business_type: '',
  business_address: '', state_of_residence: '', nature_of_business: '',
  additional_info: '',
};

const DOC_TYPES = [
  'Means of identification (NIN, passport, voter\'s card, driver\'s licence)',
  'Passport photograph',
  'Other supporting document',
];

type Step = 1 | 2 | 3;

export default function Apply() {
  usePageSeo(
    'Apply for CAC Registration',
    'Start your CAC business registration application. Fill the guided form, upload documents, and get your reference number.'
  );
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const { services } = useServices();

  const preselected = services.find((s) => s.slug === searchParams.get('service')) ?? null;
  const [step, setStep] = useState<Step>(1);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [serviceId, setServiceId] = useState<string>(preselected?.id ?? '');
  const [files, setFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ reference: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const selectedService = useMemo(
    () => services.find((s) => s.id === serviceId) ?? null,
    [services, serviceId]
  );

  const set = (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const validateStep1 = (): string | null => {
    if (!form.full_name.trim()) return 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return 'Please enter a valid email address.';
    if (form.phone.replace(/\D/g, '').length < 10) return 'Please enter a valid phone number.';
    if (!serviceId) return 'Please choose the service you need.';
    return null;
  };

  const validateStep2 = (): string | null => {
    if (!form.business_name_first.trim()) return 'Please enter your preferred business name.';
    if (!form.business_type) return 'Please select a business type.';
    if (!form.business_address.trim()) return 'Please enter your business address.';
    if (!form.state_of_residence) return 'Please select your state of residence.';
    if (!form.nature_of_business.trim()) return 'Please describe the nature of your business.';
    return null;
  };

  const goNext = () => {
    const err = step === 1 ? validateStep1() : validateStep2();
    if (err) {
      toast(err, 'error');
      return;
    }
    setStep((s) => (s + 1) as Step);
    window.scrollTo({ top: 0 });
  };

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const incoming = Array.from(list);
    const tooBig = incoming.find((f) => f.size > 10 * 1024 * 1024);
    if (tooBig) {
      toast(`"${tooBig.name}" is larger than 10MB. Please upload a smaller file.`, 'error');
      return;
    }
    setFiles((prev) => [...prev, ...incoming].slice(0, 5));
  };

  const handleSubmit = useCallback(async () => {
    const err = validateStep2();
    if (err) {
      toast(err, 'error');
      setStep(2);
      return;
    }
    setSubmitting(true);
    try {
      const svc = services.find((s) => s.id === serviceId);
      const { data: appData, error: appError } = await supabase
        .from('applications')
        .insert({
          full_name: form.full_name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          whatsapp_number: form.whatsapp_number.trim() || form.phone.trim(),
          business_name_first: form.business_name_first.trim(),
          business_name_alt: form.business_name_alt.trim(),
          business_type: form.business_type,
          business_address: form.business_address.trim(),
          state_of_residence: form.state_of_residence,
          nature_of_business: form.nature_of_business.trim(),
          additional_info: form.additional_info.trim(),
          service_id: serviceId || null,
          service_name: svc?.name ?? '',
          service_price_naira: svc?.price ?? 0,
          user_id: user?.id ?? null,
        })
        .select('id, reference_number')
        .single();
      if (appError) throw appError;

      // Upload documents to private storage (only works when signed in; storage
      // policy requires an authenticated owner folder)
      if (user && appData && files.length > 0) {
        for (const file of files) {
          const path = `${user.id}/${appData.id}/${Date.now()}-${file.name}`;
          // eslint-disable-next-line no-await-in-loop
          const { error: upErr } = await supabase.storage
            .from('application-documents')
            .upload(path, file);
          if (upErr) {
            toast(`Document "${file.name}" could not be uploaded. You can add it later from your dashboard.`, 'error');
            // eslint-disable-next-line no-continue
            continue;
          }
          await supabase.from('application_documents').insert({
            application_id: appData.id,
            uploaded_by: user.id,
            file_name: file.name,
            storage_path: path,
            file_size: file.size,
            mime_type: file.type,
          });
        }
      }

      setResult({ reference: appData.reference_number });
      window.scrollTo({ top: 0 });
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Something went wrong. Please try again.';
      toast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  }, [form, serviceId, services, user, files, toast]);

  // ============ SUCCESS SCREEN ============
  if (result) {
    return (
      <PageShell title="Application Submitted" description="Your CAC registration application was received successfully.">
        <div className="container-x flex min-h-[70vh] items-center justify-center py-16">
          <div className="card w-full max-w-xl p-8 text-center sm:p-10 animate-fade-up">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-100">
              <PartyPopper className="h-8 w-8 text-brand-700" />
            </span>
            <h1 className="mt-6 font-display text-2xl font-bold text-ink-900">Application Submitted!</h1>
            <p className="mt-3 text-sm leading-relaxed text-ink-600">
              Thank you, {form.full_name.split(' ')[0] || 'friend'}. We have received your
              application for <strong>{selectedService?.name ?? 'CAC registration'}</strong>. Our
              team will review it and contact you shortly.
            </p>
            <div className="mt-6 rounded-2xl border-2 border-dashed border-brand-300 bg-brand-50 p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-brand-800">Your reference number</p>
              <p className="mt-1 font-display text-2xl font-bold tracking-wide text-ink-900">{result.reference}</p>
              <button
                onClick={() => {
                  void navigator.clipboard.writeText(result.reference).then(() => {
                    setCopied(true);
                    window.setTimeout(() => setCopied(false), 2000);
                  });
                }}
                className="btn-outline mt-3 !py-2 text-xs"
              >
                {copied ? <CheckCircle2 className="h-4 w-4 text-brand-600" /> : <Copy className="h-4 w-4" />}
                {copied ? 'Copied!' : 'Copy reference number'}
              </button>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-ink-500">
              Save this number to track your application status at any time. Status here reflects our
              agency's processing progress, not official CAC approval.
            </p>
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <Link to={`/track?ref=${result.reference}`} className="btn-primary">Track Application</Link>
              <Link to="/" className="btn-outline">Back to Home</Link>
            </div>
            {!user && (
              <p className="mt-6 rounded-xl bg-ink-50 p-4 text-xs leading-relaxed text-ink-600">
                Tip: create a free account to manage applications, upload documents, and view
                receipts in one dashboard.
              </p>
            )}
          </div>
        </div>
      </PageShell>
    );
  }

  // ============ FORM ============
  const stepTitles: Record<Step, string> = {
    1: 'Your Contact Details',
    2: 'Business Information',
    3: 'Documents & Review',
  };

  return (
    <PageShell
      title="Apply for CAC Registration"
      description="Complete your CAC registration application in three simple steps."
    >
      <div className="container-x max-w-3xl py-12">
        <button onClick={() => navigate(-1)} className="btn-ghost mb-6 !pl-2">
          <ArrowLeft className="h-4 w-4" /> Go Back
        </button>

        {/* Progress */}
        <div className="mb-10">
          <div className="flex items-center justify-between">
            {[1, 2, 3].map((n) => (
              <div key={n} className="flex flex-1 items-center">
                <button
                  type="button"
                  onClick={() => n < step && setStep(n as Step)}
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-sm font-bold transition-colors ${
                    step >= n ? 'bg-brand-700 text-white' : 'bg-ink-100 text-ink-400'
                  } ${n < step ? 'cursor-pointer' : 'cursor-default'}`}
                  aria-label={`Step ${n}`}
                >
                  {step > n ? <CheckCircle2 className="h-5 w-5" /> : n}
                </button>
                {n < 3 && <div className={`mx-2 h-0.5 flex-1 rounded ${step > n ? 'bg-brand-600' : 'bg-ink-100'}`} />}
              </div>
            ))}
          </div>
          <div className="mt-3 flex justify-between text-xs font-semibold text-ink-500">
            <span className={step === 1 ? 'text-brand-700' : ''}>Contact</span>
            <span className={step === 2 ? 'text-brand-700' : ''}>Business Info</span>
            <span className={step === 3 ? 'text-brand-700' : ''}>Review &amp; Submit</span>
          </div>
        </div>

        <div className="card p-6 sm:p-8">
          <h1 className="font-display text-xl font-bold text-ink-900">{stepTitles[step]}</h1>

          {step === 1 && (
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="full_name" className="label">Full Name *</label>
                <input id="full_name" className="input" value={form.full_name} onChange={set('full_name')} placeholder="e.g. Adaeze Okafor" />
              </div>
              <div>
                <label htmlFor="email" className="label">Email Address *</label>
                <input id="email" type="email" className="input" value={form.email} onChange={set('email')} placeholder="you@example.com" />
              </div>
              <div>
                <label htmlFor="phone" className="label">Phone Number *</label>
                <input id="phone" type="tel" className="input" value={form.phone} onChange={set('phone')} placeholder="0801 234 5678" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="wa" className="label">WhatsApp Number <span className="font-normal text-ink-400">(if different)</span></label>
                <input id="wa" type="tel" className="input" value={form.whatsapp_number} onChange={set('whatsapp_number')} placeholder="0801 234 5678" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="service" className="label">Which service do you need? *</label>
                <select id="service" className="input" value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
                  <option value="">Select a service…</option>
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>{s.name} — {s.price_display}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="bn1" className="label">Business Name (First Choice) *</label>
                <input id="bn1" className="input" value={form.business_name_first} onChange={set('business_name_first')} placeholder="e.g. Ellazconsult Ventures" />
              </div>
              <div>
                <label htmlFor="bn2" className="label">Alternative Business Name</label>
                <input id="bn2" className="input" value={form.business_name_alt} onChange={set('business_name_alt')} placeholder="Backup option" />
              </div>
              <div>
                <label htmlFor="btype" className="label">Business Type *</label>
                <select id="btype" className="input" value={form.business_type} onChange={set('business_type')}>
                  <option value="">Select type…</option>
                  {BUSINESS_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="state" className="label">State of Residence *</label>
                <select id="state" className="input" value={form.state_of_residence} onChange={set('state_of_residence')}>
                  <option value="">Select state…</option>
                  {NIGERIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="addr" className="label">Business Address *</label>
                <input id="addr" className="input" value={form.business_address} onChange={set('business_address')} placeholder="Street, city" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="nature" className="label">Nature of Business *</label>
                <input id="nature" className="input" value={form.nature_of_business} onChange={set('nature_of_business')} placeholder="e.g. Fashion retail, software development, catering" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="extra" className="label">Additional Information</label>
                <textarea id="extra" rows={3} className="input" value={form.additional_info} onChange={set('additional_info')} placeholder="Anything else we should know?" />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="mt-6">
              <div className="rounded-2xl border border-ink-100 bg-ink-50 p-5">
                <h2 className="font-display text-sm font-bold text-ink-900">Review your details</h2>
                <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                  {[
                    ['Full name', form.full_name], ['Email', form.email],
                    ['Phone', form.phone], ['WhatsApp', form.whatsapp_number || form.phone],
                    ['Service', selectedService?.name ?? '—'],
                    ['Business name', form.business_name_first],
                    ['Alternative name', form.business_name_alt || '—'],
                    ['Business type', form.business_type],
                    ['Address', form.business_address], ['State', form.state_of_residence],
                    ['Nature of business', form.nature_of_business],
                  ].map(([k, v]) => (
                    <div key={k} className="flex gap-2">
                      <dt className="shrink-0 font-semibold text-ink-500">{k}:</dt>
                      <dd className="text-ink-800">{v || '—'}</dd>
                    </div>
                  ))}
                </dl>
                <button onClick={() => setStep(2)} className="mt-4 text-xs font-bold text-brand-700 hover:underline">Edit details</button>
              </div>

              <div className="mt-6">
                <h2 className="font-display text-sm font-bold text-ink-900">Upload documents (optional)</h2>
                <p className="mt-1 text-xs text-ink-500">
                  {user
                    ? 'Upload your ID and supporting documents now (max 5 files, 10MB each), or later from your dashboard.'
                    : 'Sign in to upload documents with your application, or add them later after our team contacts you.'}
                </p>
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => { e.preventDefault(); addFiles(e.dataTransfer.files); }}
                  onClick={() => user && fileInput.current?.click()}
                  className={`mt-3 rounded-2xl border-2 border-dashed border-ink-200 p-6 text-center transition-colors ${user ? 'cursor-pointer hover:border-brand-400 hover:bg-brand-50/50' : 'cursor-not-allowed opacity-60'}`}
                >
                  <FileUp className="mx-auto h-8 w-8 text-ink-400" />
                  <p className="mt-2 text-sm font-semibold text-ink-700">
                    {user ? 'Drag files here or click to browse' : 'Sign in required to upload documents'}
                  </p>
                  <input
                    ref={fileInput}
                    type="file"
                    multiple
                    accept="image/*,application/pdf"
                    className="hidden"
                    onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }}
                  />
                </div>
                {files.length > 0 && (
                  <ul className="mt-3 space-y-2">
                    {files.map((f, i) => (
                      <li key={`${f.name}-${i}`} className="flex items-center justify-between rounded-xl bg-ink-50 px-4 py-2.5 text-sm">
                        <span className="truncate text-ink-700">{f.name}</span>
                        <button onClick={() => setFiles((prev) => prev.filter((_, idx) => idx !== i))} aria-label={`Remove ${f.name}`}>
                          <X className="h-4 w-4 text-ink-400 hover:text-red-600" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="mt-3 text-[11px] leading-relaxed text-ink-400">
                  Accepted: ID cards, passport photographs, PDFs. Documents are stored securely and
                  privately, and are only used for your registration filing. Typical documents: {DOC_TYPES.join('; ')}.
                </p>
              </div>

              {selectedService && selectedService.price > 0 && (
                <div className="mt-6 flex items-center justify-between rounded-2xl bg-brand-50 p-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-brand-800">Service starting price</p>
                    <p className="font-display text-xl font-bold text-ink-900">{formatNaira(selectedService.price)}</p>
                  </div>
                  <Info className="h-5 w-5 text-brand-600" />
                </div>
              )}

              <div className="mt-6 flex items-start gap-3 rounded-2xl border border-gold-200 bg-gold-50 p-4">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-gold-700" />
                <p className="text-xs leading-relaxed text-gold-900">
                  Submitting this application does not constitute official CAC approval. Status
                  updates shown by our agency reflect our internal processing progress only. CAC
                  procedures, fees, and requirements may change.
                </p>
              </div>
            </div>
          )}

          <div className="mt-8 flex justify-between gap-3">
            {step > 1 ? (
              <button onClick={() => setStep((s) => (s - 1) as Step)} className="btn-outline" disabled={submitting}>
                <ArrowLeft className="h-4 w-4" /> Back
              </button>
            ) : (
              <span />
            )}
            {step < 3 ? (
              <button onClick={goNext} className="btn-primary px-7">
                Continue <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button onClick={() => void handleSubmit()} className="btn-primary px-7" disabled={submitting}>
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                {submitting ? 'Submitting…' : 'Submit Application'}
              </button>
            )}
          </div>
        </div>
      </div>
    </PageShell>
  );
}
