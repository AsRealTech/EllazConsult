import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { supabase } from './supabase';
import { getUserRole, isAdminUser } from './supabase';
import type { SiteSettings } from './types';

const DEFAULT_SETTINGS: SiteSettings = {
  site_name: 'Ellazconsult CAC Agents',
  hero_headline: 'Register Your Business in Nigeria. Build Your Future.',
  hero_subheadline:
    'Your trusted partner for CAC business registration, compliance, and business education. Get your business officially registered without unnecessary stress.',
  whatsapp_number: '2349065480499',
  contact_email: 'Ellazconsult@gmail.com',
  contact_phone: '+234 906 548 0499',
  office_address: '15 Adeola Odeku Street, Victoria Island, Lagos, Nigeria',
  facebook_url: 'https://facebook.com/Ellazconsult',
  instagram_url: 'https://instagram.com/Ellazconsult',
  twitter_url: 'https://x.com/Ellazconsult',
  linkedin_url: 'https://linkedin.com/company/Ellazconsult',
  youtube_url: 'https://youtube.com/@ellazconsult',
  tiktok_url: 'https://tiktok.com/@ellaz_consult',
};

const SettingsContext = createContext<SiteSettings>(DEFAULT_SETTINGS);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data } = await supabase.from('site_settings').select('key, value');
        if (!active || !data) return;
        const map: SiteSettings = { ...DEFAULT_SETTINGS };
        for (const row of data) map[row.key] = row.value;
        setSettings(map);
      } catch {
        // settings unavailable; defaults apply
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return <SettingsContext.Provider value={settings}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  return useContext(SettingsContext);
}

// ============ AUTH ============

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: string | null;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  isAdmin: boolean;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  isAdmin: false,
  refresh: async () => {},
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const loadUser = async () => {
    try {
      const { data } = await supabase.auth.getSession();
      const sessionUser = data.session?.user;
      if (!sessionUser) {
        setUser(null);
        return;
      }
      const meta = sessionUser.user_metadata as Record<string, unknown> | null;
      setUser({
        id: sessionUser.id,
        email: sessionUser.email ?? '',
        fullName:
          typeof meta?.full_name === 'string' ? (meta.full_name as string) : '',
        role: await getUserRole(),
      });
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadUser();
    const { data } = supabase.auth.onAuthStateChange(() => {
      void (async () => {
        await loadUser();
      })();
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAdmin: isAdminUser(user?.role),
        refresh: loadUser,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
