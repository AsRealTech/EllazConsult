import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, LayoutDashboard, LogOut } from 'lucide-react';
import { useAuth, useSettings } from '@/lib/store';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/services', label: 'Services' },
  { to: '/learning-hub', label: 'Learning Hub' },
  { to: '/videos', label: 'CAC in 60 Seconds' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export function Logo({ light = false }: { light?: boolean }) {
  const settings = useSettings();
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="Home">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-800 font-display text-lg font-bold text-gold-400">
        E
      </span>
      <span
        className={`font-display text-lg font-bold leading-tight ${
          light ? 'text-white' : 'text-ink-900'
        }`}
      >
        Ellazconsult
        <span className="block text-[11px] font-semibold uppercase tracking-widest text-gold-500">
          CAC Agents
        </span>
      </span>
    </Link>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
      isActive ? 'text-brand-700 bg-brand-50' : 'text-ink-600 hover:text-ink-900 hover:bg-ink-50'
    }`;

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-all duration-200 ${
        scrolled ? 'border-ink-100 bg-white/95 shadow-soft backdrop-blur' : 'border-transparent bg-white'
      }`}
    >
      <nav className="container-x flex h-16 items-center justify-between gap-4">
        <Logo />

        <div className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkCls} end={l.to === '/'}>
              {l.label}
            </NavLink>
          ))}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <>
              <Link to={isAdmin ? '/admin' : '/dashboard'} className="btn-outline !py-2">
                <LayoutDashboard className="h-4 w-4" />
                {isAdmin ? 'Admin' : 'Dashboard'}
              </Link>
              <button
                onClick={() => void signOut().then(() => navigate('/'))}
                className="btn-ghost !py-2"
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hidden btn-ghost !py-2">
                Sign In
              </Link>
              <Link to={`https://wa.me/2349065480499`} target="_blank" rel="noopener noreferrer" className="btn-primary !py-2">
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          className="rounded-lg p-2 text-ink-700 hover:bg-ink-100 lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-ink-100 bg-white px-4 pb-6 pt-3 lg:hidden animate-fade-in">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2.5 text-sm font-semibold ${
                    isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-700'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
            <div className="my-2 h-px bg-ink-100" />
            {user ? (
              <>
                <Link
                  to={isAdmin ? '/admin' : '/dashboard'}
                  onClick={() => setOpen(false)}
                  className="btn-outline w-full"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  {isAdmin ? 'Admin Dashboard' : 'My Dashboard'}
                </Link>
                <button
                  onClick={() => void signOut().then(() => { setOpen(false); navigate('/'); })}
                  className="btn-ghost w-full"
                >
                  <LogOut className="h-4 w-4" /> Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setOpen(false)} className="hidden btn-outline w-full">
                  Sign In
                </Link>
                <Link to={`https://wa.me/2349065480499`} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)} className="btn-primary w-full">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
