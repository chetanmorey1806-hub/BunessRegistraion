import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  X, Phone, ChevronDown, UserCircle2, Home, Info, LayoutGrid, Handshake, Layers, UserPlus, Mail, Building,
  ChevronRight, Clock, Newspaper, LogIn, LayoutDashboard, ArrowRight, CalendarDays, Calculator, BadgeIndianRupee, CircleHelp,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSite, whatsappLink } from '../context/SiteContext';
import Logo from './Logo';
import { ThemeToggle, LanguageSwitcher } from './HeaderControls';
import { T } from '../lib/i18n';
import ServicesMenu from './ServicesMenu';

const links = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/services', label: 'Services', mega: true },
  {
    label: 'Partnerships',
    children: [
      { to: '/co-working-partner', label: 'Co-Working Space Partnership', desc: 'Exclusive partner for your members' },
      { to: '/referral-partner', label: 'Referral Partnership', desc: 'Refer clients & earn commission' },
      { to: '/white-label-partner', label: 'White-Label Partnership', desc: 'Offer our services under your brand' },
      { to: '/partner/register', label: 'Become a Partner', desc: 'Apply in 2 minutes' },
      { to: '/partner/login', label: 'Partner Login', desc: 'Already a partner? Sign in' },
    ],
  },
  { to: '/pricing', label: 'Pricing' },
  { to: '/contact', label: 'Contact' },
  { to: '/articles', label: 'Articles' },
  {
    label: 'Tools',
    base: '/tools',
    children: [
      { to: '/tools/compliance-calendar', label: 'Compliance Calendar', desc: 'All due dates in one place' },
      { to: '/tools/gst-calendar', label: 'GST Calendar', desc: 'GSTR-1, GSTR-3B, QRMP & annual returns' },
      { to: '/tools/income-tax-calendar', label: 'Income Tax Calendar', desc: 'ITR, advance tax & TDS dates' },
      { to: '/tools/company-calendar', label: 'Company (ROC) Calendar', desc: 'AOC-4, MGT-7, DIR-3 KYC, LLP forms' },
      { to: '/tools/calculators', label: 'Calculators', desc: 'GST, income tax, HRA & EMI' },
      { to: '/faq', label: 'FAQ', desc: 'Answers to common questions' },
    ],
  },
];

const MOBILE_LINKS = [
  { to: '/', label: 'Home', icon: Home, tone: 'from-brand-500 to-brand-700' },
  { to: '/about', label: 'About Us', icon: Info, tone: 'from-sky-400 to-sky-600' },
  { to: '/services', label: 'Services', icon: LayoutGrid, tone: 'from-violet-500 to-violet-700' },
  { to: '/co-working-partner', label: 'Co-Working Space Partnership', icon: Building, tone: 'from-teal-400 to-emerald-600' },
  { to: '/referral-partner', label: 'Referral Partnership', icon: Handshake, tone: 'from-emerald-400 to-emerald-600' },
  { to: '/white-label-partner', label: 'White-Label Partnership', icon: Layers, tone: 'from-amber-400 to-orange-500' },
  { to: '/partner/register', label: 'Become a Partner', icon: UserPlus, tone: 'from-pink-500 to-rose-600' },
  { to: '/pricing', label: 'Pricing & Packages', icon: BadgeIndianRupee, tone: 'from-orange-400 to-rose-500' },
  { to: '/contact', label: 'Contact Us', icon: Mail, tone: 'from-cyan-400 to-teal-600' },
  { to: '/articles', label: 'Articles & Guides', icon: Newspaper, tone: 'from-indigo-400 to-indigo-600' },
  { to: '/tools/compliance-calendar', label: 'Compliance Calendar', icon: CalendarDays, tone: 'from-fuchsia-500 to-purple-600' },
  { to: '/tools/calculators', label: 'Tax Calculators', icon: Calculator, tone: 'from-lime-500 to-green-600' },
  { to: '/faq', label: 'FAQ', icon: CircleHelp, tone: 'from-sky-400 to-indigo-500' },
];

/** Full-height slide-in menu for phones (rendered in a portal so the blurred header can't trap it). */
function MobileDrawer({ onClose, content, user }) {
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
            <Logo light className="h-11" />
          </div>
        </div>

        <ul className="stagger flex-1 space-y-1.5 p-4">
          {MOBILE_LINKS.map(({ to, label, icon: Icon, tone }) => (
            <li key={to}>
              <NavLink to={to} end={!['/articles', '/tools/calculators'].includes(to)} className={({ isActive }) => `group flex items-center gap-3 rounded-2xl p-2.5 transition active:scale-[0.98] ${isActive ? 'bg-brand-50 ring-1 ring-brand-100' : 'hover:bg-slate-50'}`}>
                {({ isActive }) => (
                  <>
                    <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${tone} text-white shadow-md`}><Icon className="h-5 w-5" /></span>
                    <span className={`flex-1 text-sm font-semibold ${isActive ? 'text-brand-700' : 'text-slate-800'}`}><T>{label}</T></span>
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
          {user?.role === 'customer' ? (
            <Link to="/account" className="btn-outline w-full py-3"><LayoutDashboard className="h-4 w-4" /> My Account</Link>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Link to="/customer/login" className="btn-outline whitespace-nowrap px-2 py-3 text-[13px]"><LogIn className="h-4 w-4 shrink-0" /> Customer Login</Link>
              <Link to="/customer/register" className="btn-accent whitespace-nowrap px-2 py-3 text-[13px]"><UserPlus className="h-4 w-4 shrink-0" /> Register</Link>
            </div>
          )}
          <Link to="/partner/login" className="flex items-center justify-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-brand-700"><UserCircle2 className="h-4 w-4" /> Partner Login</Link>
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
  const { user } = useAuth();
  const location = useLocation();
  // Dropdown closed by a click on one of its links; opens again after the mouse leaves it.
  const [shutMenu, setShutMenu] = useState(null);

  useEffect(() => { setOpen(false); }, [location.pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navCls = ({ isActive }) =>
    `relative whitespace-nowrap rounded-lg px-2 py-2 text-sm xl:px-3 font-medium transition after:absolute after:inset-x-3 after:bottom-1 after:h-0.5 after:origin-left after:rounded-full after:bg-brand-600 after:transition-transform after:duration-300 ${isActive ? 'text-brand-700 after:scale-x-100' : 'text-slate-600 after:scale-x-0 hover:text-brand-700 hover:after:scale-x-100'}`;

  return (
    <header className={`site-header sticky top-0 z-40 ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="hidden bg-navy text-xs text-brand-100 md:block">
        <div className="container-x flex h-9 items-center justify-between">
          <span>{content.office_hours}</span>
          <div className="flex items-center gap-4 lg:gap-5">
            <a href={`tel:${content.phone}`} className="hidden hover:text-white lg:inline notranslate" translate="no">{content.phone}</a>
            <a href={`mailto:${content.email}`} className="hover:text-white notranslate" translate="no">{content.email}</a>
            <span className="flex items-center gap-1 border-l border-white/15 pl-3">
              <LanguageSwitcher variant="bar" />
              <ThemeToggle variant="bar" />
            </span>
            <Link to="/contact" className="flex items-center gap-1 rounded-full bg-accent-500 px-3 py-0.5 font-semibold text-slate-900 transition hover:bg-accent-400"><T>Free Consultation</T> <ArrowRight className="h-3 w-3" /></Link>
          </div>
        </div>
      </div>
      <nav className="site-nav container-x relative flex items-center justify-between gap-2" aria-label="Main">
        <Link to="/" aria-label="RegisterNow home" className="header-logo notranslate shrink-0" translate="no"><Logo className="h-8 min-[380px]:h-9 sm:h-10 md:h-12 lg:h-10 xl:h-12" /></Link>

        <ul className="hidden items-center gap-0.5 lg:flex xl:gap-1">
          {links.map((l) =>
            l.mega ? <ServicesMenu key={l.to} active={location.pathname.startsWith('/services')} /> : l.children ? (
              <li key={l.label} className="group relative" onMouseLeave={() => setShutMenu(null)}>
                <button className={`flex items-center gap-1 whitespace-nowrap rounded-lg px-2 py-2 text-sm font-medium hover:text-brand-700 xl:px-3 ${l.base && location.pathname.startsWith(l.base) ? 'text-brand-700' : 'text-slate-600'}`}>
                  <T>{l.label}</T> <ChevronDown className="h-4 w-4 transition group-hover:rotate-180" />
                </button>
                <div onClick={(e) => { if (e.target.closest('a')) { setShutMenu(l.label); document.activeElement?.blur?.(); } }} className={`invisible absolute left-1/2 top-full w-72 -translate-x-1/2 pt-2 opacity-0 transition ${shutMenu === l.label ? '' : 'group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100'}`}>
                  <div className="card p-2 shadow-xl">
                    {l.children.map((c) => (
                      <Link key={c.to} to={c.to} className="block rounded-xl px-4 py-3 hover:bg-brand-50">
                        <p className="text-sm font-semibold text-slate-900"><T>{c.label}</T></p>
                        <p className="text-xs text-slate-500"><T>{c.desc}</T></p>
                      </Link>
                    ))}
                  </div>
                </div>
              </li>
            ) : (
              <li key={l.to}><NavLink to={l.to} end={l.to !== '/articles'} className={navCls}><T>{l.label}</T></NavLink></li>
            ),
          )}
        </ul>

        <div className="hidden items-center gap-2 lg:flex">
          {user?.role === 'customer' ? (
            <Link to="/account" className="btn-primary pl-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20 text-xs font-bold">{user.name?.[0]?.toUpperCase()}</span> My Account
            </Link>
          ) : (
            <>
              <Link to="/customer/login" className="btn-outline px-3 xl:px-4"><LogIn className="hidden h-4 w-4 xl:block" /> <span className="whitespace-nowrap"><span className="hidden 2xl:inline">Customer </span>Login</span></Link>
              <Link to="/customer/register" className="btn-primary px-3 xl:px-4"><UserPlus className="hidden h-4 w-4 xl:block" /> Register</Link>
            </>
          )}
        </div>

        <div className="header-actions flex items-center gap-1.5 sm:gap-2 lg:hidden">
          <LanguageSwitcher className="md:hidden" />
          <ThemeToggle className="md:hidden" />
          <a href={`tel:${content.phone}`} aria-label="Call us" className="call-btn relative hidden h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 transition active:scale-90 dark-btn min-[400px]:flex">
            <span className="absolute inset-0 animate-ping rounded-xl bg-emerald-400/30 [animation-duration:2.4s]" aria-hidden="true" />
            <Phone className="call-ring relative h-5 w-5" />
          </a>
          <button className="menu-btn group relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-600/30 transition active:scale-90" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open}>
            <span className="flex w-5 flex-col items-end gap-[5px]" aria-hidden="true">
              <span className="h-0.5 w-5 rounded-full bg-white transition-all duration-300" />
              <span className="h-0.5 w-3.5 rounded-full bg-white transition-all duration-300 group-hover:w-5" />
              <span className="h-0.5 w-2.5 rounded-full bg-accent-400 transition-all duration-300 group-hover:w-5" />
            </span>
          </button>
        </div>
      </nav>

      {open && <MobileDrawer onClose={() => setOpen(false)} content={content} user={user} />}
    </header>
  );
}
