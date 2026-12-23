import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ChevronDown } from 'lucide-react';
import { Seo } from './ui';
import PageHero, { SectionHeading } from './PageHero';
import { reveal, Blobs, SwipeHint } from './motion';

/** Shared layout for the Referral and White-Label partnership landing pages. */
export default function PartnerProgram({ seo, hero, benefits, steps, whoFor, faqs, type, highlight, showcase, ctaImage = '/images/banner-city.jpg' }) {
  const [openFaq, setOpenFaq] = useState(0);
  return (
    <>
      <Seo {...seo} />
      <PageHero {...hero}>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to={`/partner/register?type=${type}`} className="btn-accent px-6 py-3 text-base">Apply Now <ArrowRight className="h-4 w-4" /></Link>
          <Link to="/partner/login" className="btn border border-white/25 px-6 py-3 text-base text-white hover:bg-white/10">Partner Login</Link>
        </div>
      </PageHero>

      <section className="section">
        <div className="container-x">
          <SectionHeading eyebrow="Benefits" title="Why partner with RegisterNow?" />
          <div className="snap-row sm:grid-cols-2 lg:grid-cols-3">
            {benefits.map(({ icon: Icon, title, text }, i) => (
              <div key={title} {...reveal((i % 3) * 120, undefined, 'card card-hover group p-6')}>
                <div className="icon-pop mb-4 inline-flex rounded-xl bg-brand-50 p-3 text-brand-600 group-hover:bg-brand-600 group-hover:text-white"><Icon className="h-6 w-6" /></div>
                <h3 className="font-bold">{title}</h3>
                <p className="mt-2 text-sm text-slate-500">{text}</p>
              </div>
            ))}
          </div>
          <SwipeHint />
        </div>
      </section>

      {showcase && (
        <section className="section bg-slate-50">
          <div className="container-x grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <div {...reveal(0, 'left', 'relative')}>
              <div className="img-zoom rounded-3xl shadow-2xl shadow-brand-900/20">
                <img src={showcase.image} alt={showcase.alt} className="aspect-[4/3] w-full object-cover" loading="lazy" />
              </div>
              <div className="absolute -bottom-5 left-4 flex animate-float items-center gap-3 rounded-2xl bg-white p-3 pr-5 shadow-xl sm:-left-6">
                <span className="rounded-xl bg-emerald-100 p-2 text-emerald-600"><showcase.badgeIcon className="h-5 w-5" /></span>
                <div><p className="text-sm font-bold text-slate-900">{showcase.badge}</p><p className="text-xs text-slate-500">{showcase.badgeText}</p></div>
              </div>
            </div>
            <div {...reveal(150, 'right')}>
              <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-brand-600">{showcase.eyebrow}</p>
              <h2 className="text-3xl font-extrabold leading-tight md:text-4xl">{showcase.title}</h2>
              <p className="mt-4 text-slate-600">{showcase.text}</p>
              <ul className="mt-6 space-y-3">
                {showcase.points.map((pt) => <li key={pt} className="flex gap-3 text-sm font-medium text-slate-700"><CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />{pt}</li>)}
              </ul>
              <Link to={`/partner/register?type=${type}`} className="btn-primary group mt-8">Apply now <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></Link>
            </div>
          </div>
        </section>
      )}

      {highlight}

      <section className="section bg-slate-50">
        <div className="container-x">
          <SectionHeading eyebrow="How it works" title="Start in four simple steps" />
          <ol className="snap-row sm:grid-cols-2 md:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.title} {...reveal(i * 150, undefined, 'card card-hover group p-6')}>
                <div className="icon-pop mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-brand-600 font-bold text-white">{i + 1}</div>
                <h3 className="font-bold">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-500">{s.text}</p>
              </li>
            ))}
          </ol>
          <SwipeHint />
        </div>
      </section>

      <section className="section">
        <div className="container-x grid gap-12 lg:grid-cols-2">
          <div {...reveal(0, 'left')}>
            <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-brand-600">Who can join</p>
            <h2 className="text-3xl font-extrabold">Ideal for professionals & businesses</h2>
            <ul className="mt-6 grid grid-cols-2 gap-2.5 sm:gap-3">
              {whoFor.map((w) => <li key={w} className="flex gap-2 rounded-xl bg-slate-50 p-3 text-xs font-medium transition hover:bg-brand-50 sm:p-4 sm:text-sm"><CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />{w}</li>)}
            </ul>
          </div>
          <div {...reveal(150, 'right')}>
            <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-brand-600">FAQ</p>
            <h2 className="text-3xl font-extrabold">Frequently asked questions</h2>
            <div className="mt-6 space-y-3">
              {faqs.map((f, i) => (
                <div key={f.q} className="card">
                  <button className="flex w-full items-center justify-between gap-4 p-5 text-left font-semibold text-slate-900" onClick={() => setOpenFaq(openFaq === i ? -1 : i)} aria-expanded={openFaq === i}>
                    {f.q} <ChevronDown className={`h-5 w-5 shrink-0 transition ${openFaq === i ? 'rotate-180' : ''}`} />
                  </button>
                  <div className={`grid transition-all duration-300 ${openFaq === i ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}><p className="overflow-hidden px-5 text-sm text-slate-600"><span className="block pb-5">{f.a}</span></p></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="pb-16 md:pb-24">
        <div className="container-x">
          <div {...reveal(0, 'zoom', 'relative isolate overflow-hidden rounded-3xl bg-brand-900 px-6 py-14 text-center text-white sm:px-8 md:py-20')}>
            <img src={ctaImage} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" loading="lazy" />
            <div className="absolute inset-0 -z-10 bg-brand-950/80" />
            <Blobs />
            <h2 className="relative text-2xl font-extrabold text-white md:text-3xl">Ready to grow with us?</h2>
            <p className="relative mt-2 text-brand-100">Fill a short application — our partnership team will get back to you within 1–2 working days.</p>
            <Link to={`/partner/register?type=${type}`} className="btn-accent relative mt-6 px-8 py-3 text-base">Apply as Partner <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
