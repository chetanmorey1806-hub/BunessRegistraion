import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ChevronDown, ArrowRight } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { SERVICE_CATEGORIES } from '../lib/categories';
import { T } from '../lib/i18n';

const PER_CATEGORY = 3;
const categoryLink = (name) => `/services?category=${encodeURIComponent(name)}`;

/** Desktop "Services" item with a mega menu: the 9 categories and their main sub-services. */
export default function ServicesMenu({ active }) {
  const { services } = useSite();
  // After a link is clicked the menu closes, even though the mouse is still over it.
  // It can open again once the mouse has left the item.
  const [shut, setShut] = useState(false);
  const close = () => { setShut(true); document.activeElement?.blur?.(); };

  return (
    // `static` so the panel is placed against the whole nav bar, not this item.
    <li className="group static" onMouseLeave={() => setShut(false)}>
      {/* The ::after strip bridges the gap down to the panel, so the menu stays open while the mouse moves onto it. */}
      <NavLink to="/services" className={`relative flex items-center after:absolute after:inset-x-0 after:top-full after:h-8 after:content-['']  gap-1 whitespace-nowrap rounded-lg px-2 py-2 text-sm font-medium hover:text-brand-700 xl:px-3 ${active ? 'text-brand-700' : 'text-slate-600'}`} aria-haspopup="true">
        <T>Services</T> <ChevronDown className="h-4 w-4 transition group-hover:rotate-180 group-focus-within:rotate-180" />
      </NavLink>
      <div onClick={(e) => { if (e.target.closest('a')) close(); }} className={`invisible absolute inset-x-4 top-full z-50 pt-2 opacity-0 transition duration-200 xl:inset-x-8 ${shut ? '' : 'group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100'}`}>
        <div className="card mx-auto max-w-6xl overflow-hidden p-0 shadow-2xl">
          <div className="grid grid-cols-3 gap-1 p-3">
            {SERVICE_CATEGORIES.map((c) => {
              const Icon = c.icon;
              const items = services.filter((s) => s.category === c.name);
              return (
                <div key={c.name} className="rounded-2xl p-3 transition hover:bg-brand-50/60">
                  <Link to={categoryLink(c.name)} className="group/cat flex items-center gap-3">
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${c.theme.grad} text-white shadow-sm`}><Icon className="h-[18px] w-[18px]" /></span>
                    <span className="text-sm font-bold leading-snug text-slate-900 group-hover/cat:text-brand-700">{c.name}</span>
                  </Link>
                  {items.length > 0 && (
                    <ul className="mt-2 space-y-0.5 pl-12">
                      {items.slice(0, PER_CATEGORY).map((s) => (
                        <li key={s.slug}><Link to={`/services/${s.slug}`} className="block truncate py-0.5 text-[13px] text-slate-500 hover:text-brand-700">{s.title}</Link></li>
                      ))}
                      {items.length > PER_CATEGORY && (
                        <li><Link to={categoryLink(c.name)} className="inline-flex items-center gap-1 py-0.5 text-[13px] font-semibold text-brand-600 hover:text-brand-700">+{items.length - PER_CATEGORY} more <ArrowRight className="h-3 w-3" /></Link></li>
                      )}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
          <div className="flex items-center justify-between gap-4 border-t border-slate-100 bg-slate-50 px-6 py-3">
            <p className="text-sm text-slate-500">{services.length ? `${services.length} services` : 'All services'} handled end-to-end by our experts.</p>
            <Link to="/services" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800"><T>All Services</T> <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </div>
    </li>
  );
}
