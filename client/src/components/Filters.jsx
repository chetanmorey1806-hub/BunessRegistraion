import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { humanize } from '../lib/utils';

/** Debounced search box + status dropdown(s) used on admin list pages. */
export default function Filters({ search, onSearch, selects = [], right }) {
  const [term, setTerm] = useState(search || '');
  useEffect(() => {
    const t = setTimeout(() => onSearch?.(term), 350);
    return () => clearTimeout(t);
  }, [term]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
      {onSearch && (
        <div className="relative sm:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9" placeholder="Search…" value={term} onChange={(e) => setTerm(e.target.value)} aria-label="Search" />
        </div>
      )}
      {selects.map((s) => (
        <select key={s.label} className="input sm:w-48" value={s.value} onChange={(e) => s.onChange(e.target.value)} aria-label={s.label}>
          <option value="">{s.label}: All</option>
          {s.options.map((o) => <option key={o} value={o}>{humanize(o)}</option>)}
        </select>
      ))}
      {right && <div className="sm:ml-auto">{right}</div>}
    </div>
  );
}
