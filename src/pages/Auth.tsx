import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Loader2, LogIn, UserPlus, ArrowLeft } from 'lucide-react';
import { PageShell } from '@/components/PageShell';
import { useToast } from '@/components/Toast';
import { supabase, getUserRole } from '@/lib/supabase';
import { usePageSeo } from '@/lib/seo';

function AuthCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="container-x flex min-h-[80vh] items-center justify-center py-12">
      <div className="card w-full max-w-md p-8 sm:p-10 animate-fade-up">{children}</div>
    </div>
  );
}

export function Login() {
  usePageSeo('Sign In', 'Sign in to your Ellazconsult account to manage applications and track registrations.');
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation() as { state?: { from?: string } };
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setLoading(false);
    if (error) {
      toast(error.message === 'Invalid login credentials'
        ? 'Incorrect email or password. Please try again.'
        : error.message, 'error');
      return;
    }
    const role = await getUserRole();
    const dest = location.state?.from ?? (role === 'admin' ? '/admin' : '/dashboard');
    toast('Welcome back!', 'success');
    navigate(dest, { replace: true });
  };

  return (
    <PageShell title="Sign In" description="Sign in to your account to manage your applications.">
      <AuthCard>
        <Link to="/" className="btn-ghost mb-6 !pl-2 text-xs"><ArrowLeft className="h-4 w-4" /> Back to Home</Link>
        <h1 className="font-display text-2xl font-bold text-ink-900">Welcome back</h1>
        <p className="mt-1.5 text-sm text-ink-500">Sign in to track your applications and more.</p>
        <form onSubmit={(e) => void submit(e)} className="mt-7 space-y-4">
          <div>
            <label htmlFor="l-email" className="label">Email</label>
            <input id="l-email" type="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </div>
          <div>
            <label htmlFor="l-pass" className="label">Password</label>
            <input id="l-pass" type="password" required className="input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          </div>
          <button type="submit" className="btn-primary w-full py-3.5" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-ink-600">
          New here?{' '}
          <Link to="/register" className="font-bold text-brand-700 hover:underline">Create an account</Link>
        </p>
      </AuthCard>
    </PageShell>
  );
}

export function Register() {
  usePageSeo('Create Account', 'Create a free Ellazconsult account to apply for CAC registration and track progress.');
  const { toast } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', whatsapp: '', password: '' });
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password.length < 8) {
      toast('Password must be at least 8 characters.', 'error');
      return;
    }
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email: form.email.trim(),
      password: form.password,
      options: {
        data: {
          full_name: form.fullName.trim(),
          phone: form.phone.trim(),
          whatsapp_number: (form.whatsapp || form.phone).trim(),
        },
      },
    });
    setLoading(false);
    if (error) {
      toast(
        error.message.includes('already registered')
          ? 'An account with this email already exists. Try signing in.'
          : error.message,
        'error'
      );
      return;
    }
    if (data.session) {
      toast('Account created successfully. Welcome!', 'success');
      navigate('/dashboard', { replace: true });
    } else {
      toast('Account created. You can now sign in.', 'success');
      navigate('/login', { replace: true });
    }
  };

  return (
    <PageShell title="Create Account" description="Create a free account to apply and track your CAC registration.">
      <AuthCard>
        <Link to="/" className="btn-ghost mb-6 !pl-2 text-xs"><ArrowLeft className="h-4 w-4" /> Back to Home</Link>
        <h1 className="font-display text-2xl font-bold text-ink-900">Create your account</h1>
        <p className="mt-1.5 text-sm text-ink-500">Free forever. Track applications in one place.</p>
        <form onSubmit={(e) => void submit(e)} className="mt-7 space-y-4">
          <div>
            <label htmlFor="r-name" className="label">Full Name</label>
            <input id="r-name" required className="input" value={form.fullName} onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))} placeholder="e.g. Chinedu Okafor" />
          </div>
          <div>
            <label htmlFor="r-email" className="label">Email</label>
            <input id="r-email" type="email" required className="input" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="you@example.com" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="r-phone" className="label">Phone</label>
              <input id="r-phone" type="tel" required className="input" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} placeholder="0801 234 5678" />
            </div>
            <div>
              <label htmlFor="r-wa" className="label">WhatsApp <span className="font-normal text-ink-400">(optional)</span></label>
              <input id="r-wa" type="tel" className="input" value={form.whatsapp} onChange={(e) => setForm((f) => ({ ...f, whatsapp: e.target.value }))} placeholder="Same as phone" />
            </div>
          </div>
          <div>
            <label htmlFor="r-pass" className="label">Password</label>
            <input id="r-pass" type="password" required minLength={8} className="input" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} placeholder="At least 8 characters" />
          </div>
          <button type="submit" className="btn-primary w-full py-3.5" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-ink-600">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-brand-700 hover:underline">Sign in</Link>
        </p>
      </AuthCard>
    </PageShell>
  );
}
