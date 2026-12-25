import { useMemo, useState } from 'react';
import { Link, NavLink, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, CalendarDays, Download, CalendarPlus, AlarmClock, Info, Search, ArrowRight, Calculator } from 'lucide-react';
import { Seo } from '../../components/ui';
import PageHero from '../../components/PageHero';
import NotFound from '../NotFound';
import { CALENDARS, CATS, MONTHS, dueDates, upcoming, daysUntil, fmtDue, googleCalendarLink, icsFile, isoDate } from '../../lib/compliance';

const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function Countdown({ date }) {
  const n = daysUntil(date);
  if (n < 0) return <span className="badge bg-slate-100 text-slate-500">{-n === 1 ? 'Yesterday' : `${-n} days ago`}</span>;
  if (n === 0) return <span className="badge animate-pulse bg-red-100 text-red-700">Due today</span>;
  if (n <= 7) return <span className="badge bg-amber-100 text-amber-700">In {n} day{n > 1 ? 's' : ''}</span>;
  return <span className="badge bg-emerald-50 text-emerald-700">In {n} days</span>;
}

function DueCard({ it }) {
  const c = CATS[it.cat];
  const past = daysUntil(it.date) < 0;
  return (
    <div className={`card border-l-4 p-4 transition hover:shadow-lg sm:p-5 ${c.bar} ${past ? 'opacity-70' : ''}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${c.chip}`}>{c.label}</span>
            <Countdown date={it.date} />
          </div>
          <h3 className="font-bold text-slate-900">{it.title}</h3>
        </div>
        <p className="shrink-0 text-sm font-semibold text-slate-500">{fmtDue(it.date)}</p>
      </div>
      <p className="mt-2 text-sm text-slate-600">{it.desc}</p>
      <p className="mt-1 text-xs text-slate-400"><span className="font-semibold text-slate-500">Who:</span> {it.who}</p>
      {!past && (
        <div className="mt-3 flex flex-wrap gap-2">
          <a href={googleCalendarLink(it)} target="_blank" rel="noopener noreferrer" className="btn-outline btn-sm"><CalendarPlus className="h-4 w-4" /> Add to Google Calendar</a>
          <Link to="/contact" className="btn-ghost btn-sm text-brand-600">Let us file it <ArrowRight className="h-4 w-4" /></Link>
        </div>
      )}
    </div>
  );
}

export default function CalendarPage() {
  const { calendar } = useParams();
  const cfg = CALENDARS[calendar];
  const now = new Date();
  const [view, setView] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [day, setDay] = useState(null);
  const [term, setTerm] = useState('');

  const items = useMemo(() => (cfg ? dueDates(view.y, view.m, cfg.cats) : []), [cfg, view]);
  const next = useMemo(() => (cfg ? upcoming(cfg.cats, 5) : []), [cfg]);
  if (!cfg) return <NotFound />;

  const byDay = items.reduce((acc, it) => { (acc[it.day] ||= []).push(it); return acc; }, {});
  const first = (new Date(view.y, view.m, 1).getDay() + 6) % 7; // Monday first
  const days = new Date(view.y, view.m + 1, 0).getDate();
  const todayIso = isoDate(now.getFullYear(), now.getMonth(), now.getDate());
  const move = (d) => { setDay(null); setView(({ y, m }) => { const t = new Date(y, m + d, 1); return { y: t.getFullYear(), m: t.getMonth() }; }); };
  const goToday = () => { setDay(null); setView({ y: now.getFullYear(), m: now.getMonth() }); };

  const list = items.filter((it) => (!day || it.day === day) && (!term || `${it.title} ${it.desc}`.toLowerCase().includes(term.toLowerCase())));
  const download = () => {
    const url = URL.createObjectURL(new Blob([icsFile(items)], { type: 'text/calendar' }));
    const a = document.createElement('a');
    a.href = url; a.download = `${calendar}-${MONTHS[view.m].toLowerCase()}-${view.y}.ics`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <Seo title={`${cfg.title} ${view.y}`} description={`${cfg.intro} Updated due dates with reminders, by RegisterNow.`} path={`/tools/${calendar}`} />
      <PageHero eyebrow="Tools" title={cfg.title} subtitle={cfg.intro} crumbs={[{ label: 'Tools', to: '/tools' }, { label: cfg.title }]} image="/images/banner-analytics.jpg" />

      <section className="section bg-soft">
        <div className="container-x">
          {/* Calendar type tabs */}
          <div className="-mx-4 mb-8 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
            {Object.entries(CALENDARS).map(([slug, c]) => (
              <NavLink key={slug} to={`/tools/${slug}`} className={({ isActive }) => `shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition duration-300 ${isActive ? 'scale-105 bg-brand-600 text-white shadow-lg shadow-brand-600/25' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:text-brand-700'}`}>{c.short}</NavLink>
            ))}
            <Link to="/tools/calculators" className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-accent-500 px-4 py-2 text-sm font-semibold text-slate-900 shadow transition hover:bg-accent-400"><Calculator className="h-4 w-4" /> Calculators</Link>
          </div>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            {/* Month grid */}
            <div className="card animate-fade-up overflow-hidden">
              <div className="flex items-center justify-between gap-2 bg-navy px-4 py-4 text-white sm:px-6">
                <button onClick={() => move(-1)} className="rounded-xl bg-white/10 p-2 transition hover:bg-white/20 active:scale-90" aria-label="Previous month"><ChevronLeft className="h-5 w-5" /></button>
                <div className="text-center notranslate" translate="no">
                  <h2 className="text-lg font-extrabold text-white sm:text-xl">{MONTHS[view.m]} {view.y}</h2>
                  <p className="text-xs text-brand-200">{items.length} due date{items.length === 1 ? '' : 's'}</p>
                </div>
                <button onClick={() => move(1)} className="rounded-xl bg-white/10 p-2 transition hover:bg-white/20 active:scale-90" aria-label="Next month"><ChevronRight className="h-5 w-5" /></button>
              </div>
              <div className="p-2 sm:p-4">
                <div className="grid grid-cols-7 text-center text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  {WEEK.map((w) => <div key={w} className="py-2">{w}</div>)}
                </div>
                <div key={`${view.y}-${view.m}`} className="grid animate-fade-in grid-cols-7 gap-1">
                  {Array.from({ length: first }, (_, i) => <div key={`e${i}`} />)}
                  {Array.from({ length: days }, (_, i) => {
                    const d = i + 1;
                    const its = byDay[d] || [];
                    const iso = isoDate(view.y, view.m, d);
                    const isToday = iso === todayIso;
                    const sel = day === d;
                    return (
                      <button
                        key={d}
                        onClick={() => setDay(sel ? null : d)}
                        disabled={!its.length}
                        className={`relative flex aspect-square flex-col items-center justify-start rounded-xl p-1 pt-1.5 text-sm transition sm:aspect-[1.15] sm:pt-2 ${sel ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/30' : its.length ? 'bg-brand-50/60 font-semibold text-slate-800 hover:bg-brand-100' : 'text-slate-400'} ${isToday && !sel ? 'ring-2 ring-accent-500' : ''}`}
                        aria-label={`${d} ${MONTHS[view.m]}: ${its.length} due`}
                      >
                        <span>{d}</span>
                        {its.length > 0 && (
                          <span className="mt-auto flex flex-wrap justify-center gap-0.5 pb-0.5 sm:pb-1">
                            {its.slice(0, 4).map((it) => <span key={it.id} className={`h-1.5 w-1.5 rounded-full sm:h-2 sm:w-2 ${sel ? 'bg-white' : CATS[it.cat].dot}`} />)}
                          </span>
                        )}
                        {its.length > 1 && <span className={`absolute right-1 top-1 hidden text-[10px] sm:block ${sel ? 'text-brand-100' : 'text-slate-400'}`}>{its.length}</span>}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                    {cfg.cats.map((k) => <span key={k} className="flex items-center gap-1.5"><span className={`h-2 w-2 rounded-full ${CATS[k].dot}`} />{CATS[k].label}</span>)}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={goToday} className="btn-ghost btn-sm"><CalendarDays className="h-4 w-4" /> Today</button>
                    <button onClick={download} disabled={!items.length} className="btn-outline btn-sm"><Download className="h-4 w-4" /> Download month (.ics)</button>
                  </div>
                </div>
              </div>
            </div>

            {/* Upcoming */}
            <aside className="space-y-4">
              <div className="card overflow-hidden">
                <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4">
                  <AlarmClock className="h-5 w-5 text-accent-500" /><h2 className="font-bold">Coming up next</h2>
                </div>
                <ul className="divide-y divide-slate-100">
                  {next.map((it) => {
                    const [y, m, d] = it.date.split('-').map(Number);
                    return (
                      <li key={it.id}>
                        <button onClick={() => { setView({ y, m: m - 1 }); setDay(d); setTerm(''); }} className="flex w-full items-center gap-3 px-5 py-3 text-left transition hover:bg-brand-50/50">
                          <span className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-brand-50 leading-none text-brand-700">
                            <span className="text-base font-extrabold">{d}</span><span className="text-[10px] font-semibold uppercase">{MONTHS[m - 1].slice(0, 3)}</span>
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-slate-900">{it.title}</span>
                            <span className="flex items-center gap-1.5 text-xs text-slate-500"><span className={`h-1.5 w-1.5 rounded-full ${CATS[it.cat].dot}`} />{CATS[it.cat].label}</span>
                          </span>
                          <Countdown date={it.date} />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
              <div className="relative isolate overflow-hidden rounded-2xl bg-navy p-5 text-white">
                <h2 className="font-bold text-white">Never miss a due date</h2>
                <p className="mt-1 text-sm text-brand-100">Our experts track and file every return for you, so you never pay late fees.</p>
                <Link to="/contact" className="btn-accent mt-4 w-full">Get a compliance plan <ArrowRight className="h-4 w-4" /></Link>
              </div>
            </aside>
          </div>

          {/* Month list */}
          <div className="mt-10">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-xl font-extrabold notranslate" translate="no">
                {day ? `Due on ${day} ${MONTHS[view.m]} ${view.y}` : `All due dates in ${MONTHS[view.m]} ${view.y}`}
                {day && <button onClick={() => setDay(null)} className="ml-3 text-sm font-semibold text-brand-600 hover:underline">Show whole month</button>}
              </h2>
              <div className="relative sm:w-64">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input className="input pl-9" placeholder="Search e.g. GSTR-3B" value={term} onChange={(e) => setTerm(e.target.value)} aria-label="Search due dates" />
              </div>
            </div>
            {list.length ? (
              <div key={`${view.y}-${view.m}-${day}`} className="grid gap-4 md:grid-cols-2">
                {list.map((it, i) => <div key={it.id} className="animate-fade-up" style={{ animationDelay: `${Math.min(i, 8) * 50}ms` }}><DueCard it={it} /></div>)}
              </div>
            ) : <p className="card p-8 text-center text-slate-500">No due dates match your search this month.</p>}
          </div>

          <p className="mt-8 flex items-start gap-2 rounded-2xl bg-white p-4 text-xs leading-relaxed text-slate-500 ring-1 ring-slate-200">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
            These are the regular due dates under GST, Income Tax, Companies Act, LLP Act, EPF and ESI rules. The government often extends dates by notification, and some dates differ by state or by your filing option. Please confirm on the official portal or ask our experts before you file.
          </p>
        </div>
      </section>
    </>
  );
}
