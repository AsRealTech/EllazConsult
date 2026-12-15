import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ToastProvider } from '@/components/Toast';
import { AuthProvider, SettingsProvider } from '@/lib/store';
import { isSupabaseConfigured } from '@/lib/supabase';
import Home from '@/pages/Home';
import ServiceList, { ServiceDetail } from '@/pages/Services';
import Apply from '@/pages/Apply';
import Track from '@/pages/Track';
import LearningHub from '@/pages/LearningHub';
import ArticlePage from '@/pages/ArticlePage';
import VideosPage from '@/pages/VideosPage';
import FaqPage from '@/pages/FaqPage';
import Contact from '@/pages/Contact';
import About from '@/pages/About';
import { PrivacyPolicy, Terms } from '@/pages/Legal';
import { Login, Register } from '@/pages/Auth';
import Dashboard from '@/pages/Dashboard';
import Admin from '@/pages/Admin';
import Payments from '@/pages/Payments';
import { PageShell } from '@/components/PageShell';
import { EmptyState } from '@/components/ui';
import { Link } from 'react-router-dom';

function ConfigNotice() {
  if (import.meta.env.VITE_SKIP_SUPABASE === "true") return null;
  if (isSupabaseConfigured) return null;
  return (
    <div className="bg-gold-100 px-4 py-2.5 text-center text-xs font-semibold text-gold-900">
      Setup incomplete: the database connection is not configured yet. Content will load once
      the project environment is connected.
    </div>
  );
}

function NotFound() {
  return (
    <PageShell title="Page Not Found" description="The page you are looking for does not exist.">
      <div className="container-x section-pad">
        <EmptyState
          title="Page not found"
          description="The link may be broken or the page may have moved."
          action={<Link to="/" className="btn-primary">Back to Home</Link>}
        />
      </div>
    </PageShell>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ConfigNotice />
      <SettingsProvider>
        <AuthProvider>
          <ToastProvider>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/services" element={<ServiceList />} />
              <Route path="/services/:slug" element={<ServiceDetail />} />
              <Route path="/apply" element={<Apply />} />
              <Route path="/track" element={<Track />} />
              <Route path="/learning-hub" element={<LearningHub />} />
              <Route path="/learning-hub/:slug" element={<ArticlePage />} />
              <Route path="/videos" element={<VideosPage />} />
              <Route path="/faq" element={<FaqPage />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/about" element={<About />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/pay" element={<Payments />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </ToastProvider>
        </AuthProvider>
      </SettingsProvider>
    </BrowserRouter>
  );
}
