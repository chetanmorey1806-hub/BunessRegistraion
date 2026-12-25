import { useEffect, useState, Suspense } from 'react';
import { NavLink, Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, ExternalLink, Grid2x2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Logo from './Logo';
import { PageLoader } from './ui';
import { ThemeToggle } from './HeaderControls';

/** Shared shell for the Admin Dashboard and Partner Portal. */
export default function DashboardLayout({ nav, title, loginPath, headerExtra }) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => { setOpen(false); }, [location.pathname]);

  const doLogout = () => { logout(); navigate(loginPath); };

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <Link to="/"><Logo light className="h-9" /></Link>
        <button className="text-brand-200 lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu"><X className="h-5 w-5" /></button>
      </div>
      <p className="px-5 pt-5 text-[11px] font-semibold uppercase tracking-widest text-brand-300">{title}</p>
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {nav.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-white text-brand-900 shadow' : 'text-brand-100 hover:bg-white/10'}`}
          >
            <Icon className="h-4.5 w-4.5 shrink-0" /> {label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-white/10 p-3">
        <Link to="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-brand-100 hover:bg-white/10"><ExternalLink className="h-4 w-4" /> View website</Link>
        <button onClick={doLogout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-brand-100 hover:bg-white/10"><LogOut className="h-4 w-4" /> Log out</button>
      </div>
    </div>
  );

  return (
    // translate="no": portal pages hold private data, so Google Translate must not send them out
    <div className="bg-portal notranslate min-h-screen" translate="no">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-navy lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 animate-fade-in bg-slate-900/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="animate-drawer-left relative h-full w-72 bg-navy shadow-2xl">{sidebar}</aside>
        </div>
      )}

      {/* Mobile bottom tab bar */}
      <nav aria-label="Portal quick navigation" className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
        <div className="animate-slide-up mx-auto grid h-16 max-w-md grid-cols-5 items-center rounded-3xl border border-white/10 bg-brand-950/95 shadow-[0_10px_40px_-8px_rgba(23,28,84,0.6)] backdrop-blur-xl">
          {nav.slice(0, 4).map(({ to, label, short, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className="relative flex h-full flex-col items-center justify-center gap-0.5 transition active:scale-90">
              {({ isActive }) => (
                <>
                  <span className={`flex h-8 w-12 items-center justify-center rounded-full transition-all duration-300 ${isActive ? 'bg-accent-500 text-slate-900 shadow-lg shadow-accent-500/40' : 'text-brand-200'}`}>
                    <Icon className={`h-5 w-5 ${isActive ? 'animate-tab-pop' : ''}`} />
                  </span>
                  <span className={`text-[10px] font-semibold ${isActive ? 'text-white' : 'text-brand-300'}`}>{short || label}</span>
                </>
              )}
            </NavLink>
          ))}
          <button type="button" onClick={() => setOpen(true)} className="flex h-full flex-col items-center justify-center gap-0.5 text-brand-200 transition active:scale-90">
            <span className="flex h-8 w-12 items-center justify-center rounded-full"><Grid2x2 className="h-5 w-5" /></span>
            <span className="text-[10px] font-semibold text-brand-300">More</span>
          </button>
        </div>
      </nav>
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6">
          <button className="rounded-lg p-2 text-slate-600 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu className="h-5 w-5" /></button>
          <div className="hidden text-sm text-slate-500 lg:block">{title}</div>
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle variant="portal" />
            {headerExtra}
            <div className="min-w-0 text-right">
              <p className={`truncate text-sm font-semibold text-slate-900 sm:max-w-none ${headerExtra ? 'max-w-[26vw]' : 'max-w-[45vw]'}`}>{user?.name}</p>
              <p className="text-xs text-slate-500">{user?.role === 'partner' ? (user.program === 'coworking' ? 'Co-Working Partner' : user.type === 'referral' ? 'Referral Partner' : 'White-Label Partner') : user?.role === 'customer' ? 'Customer' : 'Administrator'}</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">
              {user?.name?.[0]?.toUpperCase()}
            </div>
          </div>
        </header>
        <main className="pb-tabbar p-4 sm:p-6 lg:p-8 lg:pb-8">
          <Suspense fallback={<PageLoader />}><Outlet /></Suspense>
        </main>
      </div>
    </div>
  );
}
