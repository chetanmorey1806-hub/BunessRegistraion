import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, LayoutGrid, Handshake, Phone } from 'lucide-react';
import { useSite, whatsappLink } from '../context/SiteContext';
import { T } from '../lib/i18n';

const TABS = [
  { to: '/', label: 'Home', icon: Home, match: (p) => p === '/' },
  { to: '/services', label: 'Services', icon: LayoutGrid, match: (p) => p.startsWith('/services') },
  null, // centre slot: WhatsApp button
  { to: '/referral-partner', label: 'Partner', icon: Handshake, match: (p) => /^\/(co-working-partner|referral-partner|white-label-partner|partner)/.test(p) },
  { to: '/contact', label: 'Contact', icon: Phone, match: (p) => p.startsWith('/contact') || p.startsWith('/about') },
];

function WhatsAppIcon({ className }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="currentColor" aria-hidden="true">
      <path d="M16.04 3C8.86 3 3.03 8.82 3.03 16c0 2.29.6 4.53 1.74 6.5L3 29l6.68-1.75A12.95 12.95 0 0 0 16.04 29C23.2 29 29 23.18 29 16S23.2 3 16.04 3Zm5.83 15.67c-.32-.16-1.89-.93-2.18-1.04-.3-.1-.5-.16-.72.16-.21.32-.82 1.04-1.01 1.25-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.1-.21.05-.4-.03-.56-.08-.16-.72-1.73-.98-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66 0 1.57 1.14 3.09 1.3 3.3.16.21 2.25 3.43 5.45 4.81.76.33 1.35.53 1.82.67.76.24 1.46.21 2 .13.61-.09 1.89-.77 2.15-1.52.27-.75.27-1.39.19-1.52-.08-.13-.29-.21-.61-.37Z" />
    </svg>
  );
}

/** App-style bottom navigation for phones & tablets (hidden on desktop). */
export default function MobileTabBar() {
  const { pathname } = useLocation();
  const { content } = useSite();
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);

  // Hide while scrolling down, show again when scrolling up.
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - lastY.current) < 8) return;
      setHidden(y > lastY.current && y > 200);
      lastY.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => { setHidden(false); }, [pathname]);

  const activeIndex = TABS.findIndex((t) => t && t.match(pathname));

  return (
    <nav
      aria-label="Quick navigation"
      className={`fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden ${hidden ? 'translate-y-[calc(100%+5rem)]' : 'translate-y-0'}`}
    >
      <div className="animate-slide-up relative mx-auto max-w-md">
        {/* Glass bar */}
        <div className="relative grid h-16 grid-cols-5 items-center rounded-3xl border border-white/60 bg-white/85 shadow-[0_10px_40px_-8px_rgba(23,28,84,0.35)] backdrop-blur-xl">
          {/* Sliding active pill */}
          {activeIndex >= 0 && (
            <span
              className="absolute top-2 h-12 rounded-2xl bg-gradient-to-br from-brand-50 to-brand-100 transition-[left] duration-500 ease-[cubic-bezier(0.34,1.4,0.64,1)]"
              style={{ width: 'calc(20% - 12px)', left: `calc(${activeIndex * 20}% + 6px)` }}
              aria-hidden="true"
            />
          )}

          {TABS.map((tab, i) => {
            if (!tab) {
              return (
                <div key="wa" className="relative flex justify-center">
                  <a
                    href={whatsappLink(content.whatsapp)}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Chat on WhatsApp"
                    className="ping-ring absolute -top-9 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#2fe57a] to-[#128C7E] text-white shadow-xl shadow-green-600/40 ring-[6px] ring-white transition active:scale-90"
                  >
                    <WhatsAppIcon className="h-8 w-8" />
                  </a>
                  <span className="mt-8 text-[10px] font-semibold text-slate-500"><T>Chat</T></span>
                </div>
              );
            }
            const active = i === activeIndex;
            const Icon = tab.icon;
            return (
              <Link key={tab.to} to={tab.to} aria-current={active ? 'page' : undefined}
                className="relative z-10 flex h-full flex-col items-center justify-center gap-0.5 transition active:scale-90">
                <Icon key={active ? `on-${pathname}` : 'off'} className={`h-5 w-5 transition-colors ${active ? 'animate-tab-pop text-brand-600' : 'text-slate-400'}`} strokeWidth={active ? 2.4 : 2} />
                <span className={`text-[10px] font-semibold transition-colors ${active ? 'text-brand-700' : 'text-slate-500'}`}><T>{tab.label}</T></span>
                {active && <span className="absolute bottom-1.5 h-1 w-1 rounded-full bg-accent-500" />}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
