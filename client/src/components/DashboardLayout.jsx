import { useEffect, useRef, useState, Suspense } from 'react';
import { NavLink, Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, ExternalLink, Grid2x2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Logo from './Logo';
import ErrorBoundary from './ErrorBoundary';
import { PageLoader } from './ui';
import { ThemeToggle } from './HeaderControls';

/** True while a phone user scrolls down, so the tab bar gives the page more room. */
function useHideOnScroll() {
  const [hidden, setHidden] = useState(false);
  const last = useRef(0);
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last.current) < 10) return;
      const atEnd = y + window.innerHeight > document.documentElement.scrollHeight - 60;
      setHidden(y > last.current && y > 160 && !atEnd);
      last.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return hidden;
}

/** Shared shell for the Admin Dashboard and Partner Portal. */
export default function DashboardLayout({ nav, title, loginPath, headerExtra }) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false); // side menu
  const [sheet, setSheet] = useState(false); // phone: all pages as tiles
  const hidden = useHideOnScroll();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => { setOpen(false); setSheet(false); window.scrollTo(0, 0); }, [location.pathname]);
  useEffect(() => {
    if (!open && !sheet) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') { setOpen(false); setSheet(false); } };
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = ''; document.removeEventListener('keydown', onKey); };
  }, [open, sheet]);

  const tabs = nav.slice(0, 4);
  const isOn = ({ to, end }) => (end ? location.pathname.replace(/\/$/, '') === to : location.pathname.startsWith(to));
  const activeTab = tabs.findIndex(isOn);

  const doLogout = () => { logout(); navigate(loginPath); };

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <Link to="/"><Logo light className="h-9" /></Link>
        <button className="text-brand-200 lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu"><X className="h-5 w-5" /></button>
      </div>
      <p className="px-5 pt-5 text-[11px] font-semibold uppercase tracking-widest text-brand-300">{title}</p>
      <nav className="flex-1 space-y-1 overflow-y-auto p-3 [scrollbar-color:rgb(255_255_255/.2)_transparent] [scrollbar-width:thin]">
        {nav.map(({ to, label, icon: Icon, end, group }, i) => (
          <div key={to} className="nav-in" style={{ '--i': i }}>
          {group && <p className="px-3 pb-1 pt-4 text-[10px] font-bold uppercase tracking-widest text-brand-400">{group}</p>}
          <NavLink
            to={to}
            end={end}
            className={({ isActive }) => `side-link group ${isActive ? 'is-on' : ''}`}
          >
            <span className="side-icon"><Icon className="h-4.5 w-4.5" /></span> {label}
          </NavLink>
          </div>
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

      {/* Phone: every page as a tile */}
      {sheet && (
        <div className="fixed inset-0 z-50 flex items-end lg:hidden" role="dialog" aria-modal="true" aria-label="All pages">
          <div className="animate-fade-in absolute inset-0 bg-slate-900/55 backdrop-blur-sm" onClick={() => setSheet(false)} />
          <div className="modal-panel relative max-h-[85vh] w-full overflow-y-auto rounded-t-3xl bg-navy p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-white shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <p className="font-bold text-white">{title}</p>
              <button type="button" onClick={() => setSheet(false)} aria-label="Close" className="rounded-full bg-white/10 p-2"><X className="h-4 w-4" /></button>
            </div>
            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
              {nav.map((n, i) => (
                <NavLink key={n.to} to={n.to} end={n.end} onClick={() => setSheet(false)} style={{ '--i': i }} className={({ isActive }) => `sheet-tile ${isActive ? 'is-on' : ''}`}>
                  <n.icon className="h-6 w-6" /><span>{n.label}</span>
                </NavLink>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Link to="/" className="btn bg-white/10 text-white"><ExternalLink className="h-4 w-4" /> Website</Link>
              <button type="button" onClick={doLogout} className="btn bg-red-500/20 text-red-200"><LogOut className="h-4 w-4" /> Log out</button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile bottom tab bar */}
      <nav aria-label="Portal quick navigation" className={`fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden ${hidden ? 'translate-y-[calc(100%+2rem)]' : ''}`}>
        <div className="animate-slide-up relative mx-auto grid h-16 max-w-md grid-cols-5 items-center rounded-3xl border border-white/10 bg-brand-950/95 shadow-[0_10px_40px_-8px_rgba(23,28,84,0.6)] backdrop-blur-xl">
          <span className="tab-glow" style={{ left: `${(activeTab < 0 ? 4 : activeTab) * 20}%` }} aria-hidden="true" />
          {tabs.map(({ to, label, short, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className="relative flex h-full flex-col items-center justify-center gap-0.5 transition active:scale-90">
              {({ isActive }) => (
                <>
                  <span className={`flex h-8 w-12 items-center justify-center rounded-full transition-all duration-300 ${isActive ? 'text-slate-900' : 'text-brand-200'}`}>
                    <Icon className={`h-5 w-5 ${isActive ? 'animate-tab-pop' : ''}`} />
                  </span>
                  <span className={`text-[10px] font-semibold ${isActive ? 'text-white' : 'text-brand-300'}`}>{short || label}</span>
                </>
              )}
            </NavLink>
          ))}
          <button type="button" onClick={() => setSheet(true)} aria-expanded={sheet} className="relative flex h-full flex-col items-center justify-center gap-0.5 text-brand-200 transition active:scale-90">
            <span className={`flex h-8 w-12 items-center justify-center rounded-full ${activeTab < 0 ? 'text-slate-900' : ''}`}><Grid2x2 className="h-5 w-5" /></span>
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
            {/* With extra header buttons there is no room for the name on phones: the avatar shows the initial. */}
            <div className={`min-w-0 text-right ${headerExtra ? 'hidden sm:block' : ''}`}>
              <p className="max-w-[45vw] truncate text-sm font-semibold text-slate-900 sm:max-w-none">{user?.name}</p>
              <p className="text-xs text-slate-500">{user?.role === 'partner' ? (user.program === 'coworking' ? 'Co-Working Partner' : user.type === 'referral' ? 'Referral Partner' : 'White-Label Partner') : user?.role === 'customer' ? 'Customer' : 'Administrator'}</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-violet-600 text-sm font-bold text-white shadow-lg shadow-brand-600/30">
              {user?.name?.[0]?.toUpperCase()}
            </div>
          </div>
        </header>
        <main className="pb-tabbar p-4 sm:p-6 lg:p-8 lg:pb-8">
          <Suspense fallback={<PageLoader />}><div key={location.pathname} className="page-in"><ErrorBoundary key={location.pathname}><Outlet /></ErrorBoundary></div></Suspense>
        </main>
      </div>
    </div>
  );
}
