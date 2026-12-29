import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Sparkles, ArrowRight, ShieldCheck, Headphones, BadgePercent } from 'lucide-react';
import { Seo } from '../components/ui';
import PageHero, { SectionHeading } from '../components/PageHero';
import { reveal, SwipeHint } from '../components/motion';
import { PACKAGE_GROUPS } from '../lib/packages';
import { inr } from '../lib/utils';

const requestLink = (group, plan) =>
  `/account/new?${new URLSearchParams({ service: group.service, note: `I would like the ${plan.name} package (${inr(plan.price)}${plan.period ? ` ${plan.period}` : ''}).` })}`;

export default function Pricing() {
  const [tab, setTab] = useState(PACKAGE_GROUPS[0].id);
  const group = PACKAGE_GROUPS.find((g) => g.id === tab);
  return (
    <>
      <Seo title="Pricing & Packages" description="Simple, transparent packages for company registration, GST and income tax return filing. No hidden charges." path="/pricing" />
      <PageHero eyebrow="Pricing" title="Simple packages. No hidden charges." subtitle="Choose a package, pay online and track every step from your account." crumbs={[{ label: 'Pricing' }]} image="/images/banner-analytics.jpg" />

      <section className="section">
        <div className="container-x">
          <div className="mb-10 flex justify-center">
            <div role="tablist" aria-label="Package type" className="tab-row !mb-0 justify-center">
              {PACKAGE_GROUPS.map((g) => (
                <button key={g.id} role="tab" aria-selected={tab === g.id} onClick={() => setTab(g.id)} className={`tab-chip ${tab === g.id ? 'is-on' : ''}`}>{g.label}</button>
              ))}
            </div>
          </div>

          <div key={tab} className="snap-row items-stretch md:grid-cols-3">
            {group.plans.map((p, i) => (
              <div key={p.name} className={`svc-in relative flex flex-col rounded-3xl p-7 ${p.popular ? 'bg-gradient-to-br from-brand-700 via-brand-600 to-violet-600 text-white shadow-2xl shadow-brand-900/30 md:-my-3 md:py-10' : 'card'}`} style={{ animationDelay: `${i * 110}ms` }}>
                {p.popular && <span className="absolute -top-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 rounded-full bg-gradient-to-r from-accent-500 to-pink-500 px-3 py-1 text-xs font-bold text-white shadow-lg"><Sparkles className="h-3.5 w-3.5" /> Most popular</span>}
                <p className={`text-sm font-semibold uppercase tracking-widest ${p.popular ? 'text-brand-100' : 'text-brand-600'}`}>{p.name}</p>
                <p className={`mt-1 text-sm ${p.popular ? 'text-brand-100' : 'text-slate-500'}`}>{p.tagline}</p>
                <p className="notranslate mt-5 flex items-end gap-1" translate="no">
                  <span className={`text-4xl font-extrabold tracking-tight ${p.popular ? 'text-white' : 'text-slate-900'}`}>{inr(p.price)}</span>
                  {p.period && <span className={`mb-1 text-sm ${p.popular ? 'text-brand-100' : 'text-slate-500'}`}>{p.period}</span>}
                </p>
                <p className={`text-xs ${p.popular ? 'text-brand-200' : 'text-slate-400'}`}>+ GST at 18%</p>
                <ul className="mt-6 flex-1 space-y-3 text-sm">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-2.5"><span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${p.popular ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-600'}`}><Check className="h-3.5 w-3.5" /></span>{f}</li>
                  ))}
                </ul>
                <Link to={requestLink(group, p)} className={`${p.popular ? 'btn-accent' : 'btn-primary'} group mt-8 w-full py-3`}>Choose {p.name} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></Link>
              </div>
            ))}
          </div>
          <SwipeHint />
          <p className="mt-6 text-center text-xs text-slate-500">{group.note}</p>
        </div>
      </section>

      <section className="section bg-soft">
        <div className="container-x">
          <SectionHeading eyebrow="Why RegisterNow" title="Every package includes" />
          <div className="snap-row sm:grid-cols-3">
            {[
              { icon: BadgePercent, t: 'Transparent pricing', d: 'The price you see is the price you pay. Government fees are shown clearly.' },
              { icon: Headphones, t: 'Expert on call', d: 'A CA / CS expert guides you from documents to the final certificate.' },
              { icon: ShieldCheck, t: 'Secure & online', d: 'Upload documents, pay online and track progress from your account.' },
            ].map(({ icon: Icon, t, d }, i) => (
              <div key={t} {...reveal(i * 120, undefined, 'card card-hover p-6')}>
                <span className="icon-pop mb-4 inline-flex rounded-xl bg-brand-50 p-3 text-brand-600"><Icon className="h-6 w-6" /></span>
                <h3 className="font-bold">{t}</h3>
                <p className="mt-2 text-sm text-slate-500">{d}</p>
              </div>
            ))}
          </div>
          <p className="mt-10 text-center text-sm text-slate-600">Need something else? <Link to="/services" className="font-semibold text-brand-600 hover:underline">See all services</Link> or <Link to="/contact" className="font-semibold text-brand-600 hover:underline">talk to an expert</Link>.</p>
        </div>
      </section>
    </>
  );
}
