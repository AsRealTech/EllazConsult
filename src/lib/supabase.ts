import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined) ?? '';
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ?? '';

// Credentials are injected by the Bolt environment. Missing values must not crash
// the app to a white screen — the UI shows a friendly banner instead.
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key',
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
    },
  }
);

export const isAdminUser = (role: string | undefined | null): boolean =>
  role === 'admin';

export async function getUserRole(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  const sessionUser = data.session?.user;
  if (!sessionUser) return null;
  const meta = sessionUser.app_metadata as Record<string, unknown> | null;
  return typeof meta?.role === 'string' ? meta.role : null;
}

/** Synchronous role read from the persisted session in localStorage. */
export function getRoleSync(): string | null {
  try {
    const key = Object.keys(window.localStorage).find(
      (k) => k.startsWith('sb-') && k.endsWith('-auth-token')
    );
    if (!key) return null;
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { user?: { app_metadata?: { role?: string } } };
    return parsed.user?.app_metadata?.role ?? null;
  } catch {
    return null;
  }
}
