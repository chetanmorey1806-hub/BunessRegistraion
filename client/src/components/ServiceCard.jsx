import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { iconFor, inr } from '../lib/utils';

export default function ServiceCard({ service }) {
  const Icon = iconFor(service.icon);
  return (
    <Link
      to={`/services/${service.slug}`}
      className="group card card-hover relative flex h-full flex-col overflow-hidden p-6"
    >
      <div className="mb-4 flex items-center justify-between">
        <span className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-brand-500 to-accent-500 transition-transform duration-500 group-hover:scale-x-100" aria-hidden="true" />
        <div className="icon-pop rounded-xl bg-brand-50 p-3 text-brand-600 group-hover:bg-brand-600 group-hover:text-white">
          <Icon className="h-6 w-6" />
        </div>
        <span className="text-xs font-medium text-slate-400">{service.category}</span>
      </div>
      <h3 className="text-lg font-bold leading-snug">{service.title}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-500">{service.short_desc}</p>
      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        {service.price_from ? (
          <span className="text-sm text-slate-500">From <b className="text-slate-900">{inr(service.price_from)}</b></span>
        ) : <span />}
        <span className="flex items-center gap-1 text-sm font-semibold text-brand-600">
          Details <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
