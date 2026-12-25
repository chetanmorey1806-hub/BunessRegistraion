import { Link } from 'react-router-dom';
import { ShieldCheck, ScrollText, RotateCcw, ListChecks, Mail, Phone, MapPin, CalendarDays } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { Seo } from '../components/ui';
import PageHero from '../components/PageHero';
import { ArticleBody, headingId, parseArticle } from '../lib/articles';
import { POLICIES, POLICY_UPDATED } from '../lib/policies';

const ICONS = { 'privacy-policy': ShieldCheck, 'terms-and-conditions': ScrollText, 'refund-policy': RotateCcw };

export default function Policy({ slug }) {
  const { content } = useSite();
  const policy = POLICIES[slug];
  const toc = parseArticle(policy.body).filter((b) => b.type === 'h2').map((b) => b.text);

  return (
    <>
      <Seo title={policy.title} description={policy.description} path={`/${slug}`} />
      <PageHero eyebrow="Legal" title={policy.title} subtitle={policy.description} crumbs={[{ label: policy.title }]}>
        <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm text-brand-100"><CalendarDays className="h-4 w-4 text-accent-400" /> Last updated: {POLICY_UPDATED}</p>
      </PageHero>

      <section className="section bg-soft">
        <div className="container-x grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <article className="card min-w-0 p-6 sm:p-10"><ArticleBody content={policy.body} /></article>

          <aside className="space-y-6 lg:sticky lg:top-28 lg:h-fit">
            <nav aria-label="Policies" className="card space-y-1 p-3">
              {Object.entries(POLICIES).map(([key, p]) => {
                const Icon = ICONS[key];
                const active = key === slug;
                return (
                  <Link key={key} to={`/${key}`} aria-current={active ? 'page' : undefined} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${active ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-brand-50 hover:text-brand-700'}`}>
                    <Icon className="h-4 w-4 shrink-0" /> {p.title}
                  </Link>
                );
              })}
            </nav>
            <div className="card hidden p-5 lg:block">
              <h2 className="mb-3 flex items-center gap-2 font-bold"><ListChecks className="h-5 w-5 text-brand-600" /> On this page</h2>
              <ul className="space-y-0.5 text-sm">
                {toc.map((t) => <li key={t}><a href={`#${headingId(t)}`} className="block rounded-lg px-2 py-1 text-slate-600 hover:bg-brand-50 hover:text-brand-700">{t}</a></li>)}
              </ul>
            </div>
            <div className="card p-5">
              <h2 className="mb-3 font-bold">Questions or complaints?</h2>
              <ul className="space-y-3 text-sm text-slate-600">
                <li className="flex gap-3"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" /><a href={`mailto:${content.email}`} className="break-all hover:text-brand-700">{content.email}</a></li>
                <li className="flex gap-3"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" /><a href={`tel:${content.phone}`} className="hover:text-brand-700">{content.phone}</a></li>
                <li className="flex gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />{content.address}</li>
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
