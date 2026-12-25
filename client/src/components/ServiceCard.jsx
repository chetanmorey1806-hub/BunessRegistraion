import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock } from 'lucide-react';
import { iconFor, inr } from '../lib/utils';

// Colour theme per service category
export const CATEGORY_THEME = {
  'Business Registration': { grad: 'from-brand-500 to-brand-700', glow: '31 86 184', soft: 'bg-brand-50 text-brand-700' },
  Taxation: { grad: 'from-emerald-400 to-emerald-600', glow: '16 185 129', soft: 'bg-emerald-50 text-emerald-700' },
  Compliance: { grad: 'from-violet-500 to-fuchsia-600', glow: '139 92 246', soft: 'bg-violet-50 text-violet-700' },
  'Licenses & IP': { grad: 'from-amber-400 to-orange-500', glow: '245 158 11', soft: 'bg-amber-50 text-amber-700' },
};
const themeFor = (c) => CATEGORY_THEME[c] || CATEGORY_THEME['Business Registration'];

const finePointer = () => typeof window !== 'undefined' && window.matchMedia?.('(hover: hover) and (pointer: fine)').matches
  && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function ServiceCard({ service, index }) {
  const Icon = iconFor(service.icon);
  const t = themeFor(service.category);
  const ref = useRef(null);

  // Spotlight + gentle 3D tilt that follows the mouse (desktop only)
  const onMove = (e) => {
    const el = ref.current;
    if (!el || !finePointer()) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--mx', `${x * 100}%`);
    el.style.setProperty('--my', `${y * 100}%`);
    el.style.setProperty('--rx', `${(0.5 - y) * 7}deg`);
    el.style.setProperty('--ry', `${(x - 0.5) * 9}deg`);
  };
  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };

  return (
    <Link
      ref={ref}
      to={`/services/${service.slug}`}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{ '--glow': t.glow }}
      className="svc-card group card relative flex h-full flex-col overflow-hidden p-6"
    >
      <span className="svc-spot" aria-hidden="true" />
      <span className="svc-shine" aria-hidden="true" />
      <span className={`absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r ${t.grad} transition-transform duration-500 group-hover:scale-x-100`} aria-hidden="true" />
      {index !== undefined && (
        <span className="pointer-events-none absolute right-5 top-4 select-none text-5xl font-black leading-none text-slate-900/[0.05] transition duration-500 group-hover:-translate-y-1 group-hover:text-slate-900/[0.09]" aria-hidden="true">
          {String(index + 1).padStart(2, '0')}
        </span>
      )}

      <div className="relative mb-5 flex items-start justify-between gap-3">
        <div className="svc-icon relative">
          <span className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${t.grad} opacity-40 blur-md transition duration-500 group-hover:opacity-80`} aria-hidden="true" />
          <span className={`relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${t.grad} text-white shadow-lg`}>
            <Icon className="h-7 w-7 transition duration-500 group-hover:rotate-[-10deg] group-hover:scale-110" />
          </span>
          <span className={`svc-ring absolute -inset-1.5 rounded-[1.1rem] border-2 border-current opacity-0 ${t.soft.split(' ')[1]}`} aria-hidden="true" />
        </div>
      </div>

      <p className={`relative mb-1 text-[11px] font-bold uppercase tracking-wider ${t.soft.split(' ')[1]}`}>{service.category}</p>
      <h3 className="relative text-lg font-bold leading-snug text-slate-900 transition-colors duration-300 group-hover:text-brand-700">{service.title}</h3>
      <p className="relative mt-2 flex-1 text-sm leading-relaxed text-slate-500">{service.short_desc}</p>

      {service.timeline && (
        <p className="relative mt-4 inline-flex w-fit items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-500 ring-1 ring-slate-100">
          <Clock className="h-3.5 w-3.5 text-accent-500" /> {service.timeline}
        </p>
      )}

      <div className="relative mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        {service.price_from ? (
          <span className="text-sm text-slate-500">From <b className="text-base text-slate-900">{inr(service.price_from)}</b></span>
        ) : <span />}
        <span className="flex items-center gap-2 text-sm font-semibold text-brand-600">
          <span className="hidden transition-all duration-300 sm:inline sm:max-w-0 sm:overflow-hidden sm:opacity-0 sm:group-hover:max-w-20 sm:group-hover:opacity-100">Details</span>
          <span className="sm:hidden">Details</span>
          <span className={`flex h-9 w-9 items-center justify-center rounded-full bg-brand-50 text-brand-600 transition duration-300 group-hover:bg-brand-600 group-hover:text-white group-hover:shadow-lg`}>
            <ArrowRight className="h-4 w-4 transition duration-300 group-hover:translate-x-0.5 group-hover:-rotate-45" />
          </span>
        </span>
      </div>
    </Link>
  );
}
