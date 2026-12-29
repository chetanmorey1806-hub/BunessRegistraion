import { useEffect, useState } from 'react';
import { Star, ExternalLink } from 'lucide-react';
import { api } from '../lib/api';
import { reveal } from './motion';

const GoogleG = ({ className = 'h-5 w-5' }) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
    <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
    <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
    <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
  </svg>
);

const Stars = ({ value, className = 'h-4 w-4' }) => (
  <span className="flex gap-0.5" aria-label={`${value} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((i) => <Star key={i} className={`${className} ${i <= Math.round(value) ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />)}
  </span>
);

/** Real Google reviews (when the server has a Places API key). Renders nothing otherwise. */
export function useGoogleReviews() {
  const [data, setData] = useState(null);
  useEffect(() => { api.get('/reviews').then(({ data: d }) => setData(d?.enabled && d.reviews?.length ? d : null)).catch(() => {}); }, []);
  return data;
}

export default function GoogleReviews({ data }) {
  return (
    <div>
      <div {...reveal(0, undefined, 'mx-auto mb-8 flex w-fit flex-wrap items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3 shadow-sm')}>
        <GoogleG className="h-7 w-7" />
        <span className="notranslate text-2xl font-extrabold text-slate-900" translate="no">{Number(data.rating).toFixed(1)}</span>
        <Stars value={data.rating} className="h-5 w-5" />
        <span className="text-sm text-slate-500">{data.total} Google reviews</span>
        {data.url && <a href={data.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline">See all <ExternalLink className="h-3.5 w-3.5" /></a>}
      </div>
      <div className="snap-row sm:grid-cols-2 lg:grid-cols-3">
        {data.reviews.slice(0, 6).map((r, i) => (
          <figure key={`${r.name}-${i}`} {...reveal((i % 3) * 120, undefined, 'card card-hover flex flex-col p-6')}>
            <div className="flex items-center gap-3">
              {r.photo ? <img src={r.photo} alt="" className="h-11 w-11 rounded-full object-cover" referrerPolicy="no-referrer" loading="lazy" />
                : <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-700">{(r.name || '?')[0]}</span>}
              <div className="min-w-0 flex-1">
                <figcaption className="truncate font-semibold text-slate-900">{r.name}</figcaption>
                <p className="text-xs text-slate-500">{r.when}</p>
              </div>
              <GoogleG />
            </div>
            <Stars value={r.rating} />
            <blockquote className="mt-3 line-clamp-6 flex-1 text-sm leading-relaxed text-slate-600">{r.text}</blockquote>
          </figure>
        ))}
      </div>
    </div>
  );
}
