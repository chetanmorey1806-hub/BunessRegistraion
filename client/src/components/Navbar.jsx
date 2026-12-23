import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Menu, X, Phone, ChevronDown, UserCircle2, Home, Info, LayoutGrid, Handshake, Layers, UserPlus, Mail,
  ChevronRight, Clock,
} from 'lucide-react';
import { useSite, whatsappLink } from '../context/SiteContext';
import Logo from './Logo';

const links = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/services', label: 'Services' },
  {
    label: 'Partner With Us',
    children: [
      { to: '/referral-partner', label: 'Referral Partnership', desc: 'Refer clients & earn commission' },
      { to: '/white-label-partner', label: 'White-Label Partnership', desc: 'Offer our services under your brand' },
      { to: '/partner/register', label: 'Become a Partner', desc: 'Apply in 2 minutes' },
    ],
  },
  { to: '/contact', label: 'Contact' },
];

const MOBILE_LINKS = [
  { to: '/', label: 'Home', icon: Home, tone: 'from-brand-500 to-brand-700' },
  { to: '/about', label: 'About Us', icon: Info, tone: 'from-sky-400 to-sky-600' },
  { to: '/services', label: 'Services', icon: LayoutGrid, tone: 'from-violet-500 to-violet-700' },
  { to: '/referral-partner', label: 'Referral Partnership', icon: Handshake, tone: 'from-emerald-400 to-emerald-600' },
  { to: '/white-label-partner', label: 'White-Label Partnership', icon: Layers, tone: 'from-amber-400 to-orange-500' },
  { to: '/partner/register', label: 'Become a Partner', icon: UserPlus, tone: 'from-pink-500 to-rose-600' },
  { to: '/contact', label: 'Contact Us', icon: Mail, tone: 'from-cyan-400 to-teal-600' },
];

/** Full-height slide-in menu for phones (rendered in a portal so the blurred header can't trap it). */
function MobileDrawer({ onClose, content }) {
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = ''; document.removeEventListener('keydown', onKey); };
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 z-[70] lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
      <div className="absolute inset-0 animate-fade-in bg-brand-950/60 backdrop-blur-sm" onClick={onClose} />
      <aside className="animate-drawer-in absolute inset-y-0 right-0 flex w-[86%] max-w-sm flex-col overflow-y-auto bg-white shadow-2xl">
        {/* Photo header */}
        <div className="relative h-44 shrink-0 overflow-hidden">
          <img src="/images/banner-city.jpg" alt="" className="absolute inset-0 h-full w-full animate-kenburns object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-950 via-brand-950/70 to-brand-900/30" />
          <button onClick={onClose} aria-label="Close menu" className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white backdrop-blur transition hover:rotate-90 hover:bg-white/25"><X className="h-5 w-5" /></button>
          <div className="absolute inset-x-5 bottom-4">
            <Logo light />
            <p className="mt-2 text-xs text-brand-100">Registration · Taxation · Compliance</p>
          </div>
        </div>

        <ul className="stagger flex-1 space-y-1.5 p-4">
          {MOBILE_LINKS.map(({ to, label, icon: Icon, tone }) => (
            <li key={to}>
              <NavLink to={to} end className={({ isActive }) => `group flex items-center gap-3 rounded-2xl p-2.5 transition active:scale-[0.98] ${isActive ? 'bg-brand-50 ring-1 ring-brand-100' : 'hover:bg-slate-50'}`}>
                {({ isActive }) => (
                  <>
                    <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${tone} text-white shadow-md`}><Icon className="h-5 w-5" /></span>
                    <span className={`flex-1 text-sm font-semibold ${isActive ? 'text-brand-700' : 'text-slate-800'}`}>{label}</span>
                    <ChevronRight className={`h-4 w-4 transition group-hover:translate-x-1 ${isActive ? 'text-brand-600' : 'text-slate-300'}`} />
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="space-y-3 border-t border-slate-100 p-4">
          <div className="grid grid-cols-2 gap-2">
            <a href={`tel:${content.phone}`} className="btn-primary py-3"><Phone className="h-4 w-4" /> Call</a>
            <a href={whatsappLink(content.whatsapp)} target="_blank" rel="noreferrer" className="btn bg-[#25D366] py-3 text-white hover:bg-[#1fb757]">WhatsApp</a>
          </div>
          <Link to="/partner/login" className="btn-outline w-full py-3"><UserCircle2 className="h-4 w-4" /> Partner Login</Link>
          <p className="flex items-center justify-center gap-1.5 text-xs text-slate-400"><Clock className="h-3.5 w-3.5" /> {content.office_hours}</p>
        </div>
      </aside>
    </div>,
    document.body,
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { content } = useSite();
  const location = useLocation();

  useEffect(() => { setOpen(false); }, [location.pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navCls = ({ isActive }) =>
    `relative rounded-lg px-3 py-2 text-sm font-medium transition after:absolute after:inset-x-3 after:bottom-1 after:h-0.5 after:origin-left after:rounded-full after:bg-brand-600 after:transition-transform after:duration-300 ${isActive ? 'text-brand-700 after:scale-x-100' : 'text-slate-600 after:scale-x-0 hover:text-brand-700 hover:after:scale-x-100'}`;

  return (
    <header className={`sticky top-0 z-40 bg-white/90 backdrop-blur transition-shadow ${scrolled ? 'shadow-md shadow-slate-900/5' : ''}`}>
      <div className="hidden bg-brand-950 text-xs text-brand-100 md:block">
        <div className="container-x flex h-9 items-center justify-between">
          <span>{content.office_hours}</span>
          <div className="flex items-center gap-5">
            <a href={`tel:${content.phone}`} className="hover:text-white">{content.phone}</a>
            <a href={`mailto:${content.email}`} className="hover:text-white">{content.email}</a>
          </div>
        </div>
      </div>
      <nav className="container-x flex h-16 items-center justify-between md:h-20" aria-label="Main">
        <Link to="/" aria-label="RegisterNow home"><Logo /></Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {links.map((l) =>
            l.children ? (
              <li key={l.label} className="group relative">
                <button className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:text-brand-700">
                  {l.label} <ChevronDown className="h-4 w-4 transition group-hover:rotate-180" />
                </button>
                <div className="invisible absolute left-1/2 top-full w-72 -translate-x-1/2 pt-2 opacity-0 transition group-hover:visible group-hover:opacity-100">
                  <div className="card p-2 shadow-xl">
                    {l.children.map((c) => (
                      <Link key={c.to} to={c.to} className="block rounded-xl px-4 py-3 hover:bg-brand-50">
                        <p className="text-sm font-semibold text-slate-900">{c.label}</p>
                        <p className="text-xs text-slate-500">{c.desc}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              </li>
            ) : (
              <li key={l.to}><NavLink to={l.to} end className={navCls}>{l.label}</NavLink></li>
            ),
          )}
        </ul>

        <div className="hidden items-center gap-2 lg:flex">
          <Link to="/partner/login" className="btn-ghost"><UserCircle2 className="h-4 w-4" /> Partner Login</Link>
          <Link to="/contact" className="btn-primary"><Phone className="h-4 w-4" /> Free Consultation</Link>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <a href={`tel:${content.phone}`} aria-label="Call us" className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 transition active:scale-90"><Phone className="h-5 w-5" /></a>
          <button className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white shadow-lg shadow-brand-600/30 transition active:scale-90" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open}>
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </nav>

      {open && <MobileDrawer onClose={() => setOpen(false)} content={content} />}
    </header>
  );
}
