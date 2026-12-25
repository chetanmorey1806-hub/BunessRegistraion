import { Link } from 'react-router-dom';
import { CalendarDays, Receipt, Landmark, Building2, ArrowRight, AlarmClock } from 'lucide-react';
import { Seo } from '../../components/ui';
import PageHero from '../../components/PageHero';
import { SectionHeading } from '../../components/PageHero';
import { reveal } from '../../components/motion';
import { CALENDARS, CATS, upcoming, fmtDue, daysUntil } from '../../lib/compliance';
import { CALCS } from './Calculators';

const CAL_ICONS = { 'compliance-calendar': CalendarDays, 'gst-calendar': Receipt, 'income-tax-calendar': Landmark, 'company-calendar': Building2 };
const TONES = ['from-brand-500 to-brand-700', 'from-emerald-400 to-emerald-600', 'from-sky-400 to-indigo-600', 'from-violet-500 to-fuchsia-600'];

export default function Tools() {
  const next = upcoming(null, 4);
  return (
    <>
      <Seo title="Free Tools – Compliance Calendar & Tax Calculators" description="Free GST, income tax and ROC due-date calendars, plus GST, income tax, HRA and EMI calculators." path="/tools" />
      <PageHero eyebrow="Free Tools" title="Calendars & calculators for smart business owners" subtitle="Track every due date and work out your tax in seconds. Free to use, no login needed." crumbs={[{ label: 'Tools' }]} image="/images/banner-analytics.jpg">
        <div className="mt-8 grid max-w-3xl gap-2 sm:grid-cols-2">
          {next.map((it) => (
            <Link key={it.id} to="/tools/compliance-calendar" className="flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3 ring-1 ring-white/15 backdrop-blur transition hover:bg-white/15">
              <AlarmClock className="h-5 w-5 shrink-0 text-accent-400" />
              <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-white">{it.title}</span><span className="text-xs text-brand-200">{fmtDue(it.date)}</span></span>
              <span className="shrink-0 text-xs font-bold text-accent-400">{daysUntil(it.date) === 0 ? 'Today' : `${daysUntil(it.date)}d`}</span>
            </Link>
          ))}
        </div>
      </PageHero>

      <section className="section bg-soft">
        <div className="container-x">
          <SectionHeading eyebrow="Due-date calendars" title="Never miss a filing deadline" subtitle="Monthly, quarterly and yearly due dates with countdowns and calendar reminders." />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Object.entries(CALENDARS).map(([slug, c], i) => {
              const Icon = CAL_ICONS[slug];
              return (
                <Link key={slug} to={`/tools/${slug}`} {...reveal(i * 80, undefined, 'card card-hover group flex flex-col p-6')}>
                  <span className={`icon-pop flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${TONES[i]} text-white shadow-lg transition`}><Icon className="h-6 w-6" /></span>
                  <h3 className="mt-4 text-lg font-bold">{c.title}</h3>
                  <p className="mt-1 flex-1 text-sm text-slate-500">{c.intro}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">{c.cats.map((k) => <span key={k} className={`h-1.5 w-6 rounded-full ${CATS[k].dot}`} />)}</div>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-brand-600">Open calendar <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
                </Link>
              );
            })}
          </div>

          <div className="mt-16 md:mt-20">
            <SectionHeading eyebrow="Calculators" title="Work out your tax in seconds" subtitle="Simple calculators based on the latest rules." />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {Object.entries(CALCS).map(([slug, c], i) => (
                <Link key={slug} to={`/tools/calculators/${slug}`} {...reveal(i * 80, undefined, 'card card-hover group flex flex-col p-6')}>
                  <span className="icon-pop flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-500/15 text-accent-600 transition"><c.icon className="h-6 w-6" /></span>
                  <h3 className="mt-4 text-lg font-bold">{c.title}</h3>
                  <p className="mt-1 flex-1 text-sm text-slate-500">{c.desc}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-brand-600">Calculate <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
