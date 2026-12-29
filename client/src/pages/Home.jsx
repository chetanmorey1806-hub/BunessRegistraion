import { Link } from 'react-router-dom';
import {
  ArrowRight, CheckCircle2, Star, Users, Building2, Rocket, Handshake, Layers, Sparkles,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { Seo } from '../components/ui';
import { SectionHeading } from '../components/PageHero';
import ServicesShowcase from '../components/ServicesShowcase';
import EnquiryForm from '../components/EnquiryForm';
import { iconFor } from '../lib/utils';
import { SERVICE_CATEGORIES, categoryLink, topServices } from '../lib/categories';
import { reveal, CountUp, RotatingWord, Blobs, SwipeHint } from '../components/motion';
import SmartLink from '../components/SmartLink';
import { getList, lines, listIcon } from '../lib/siteLists';
import { HeroSlider, TestimonialSlider } from '../components/Slider';
import GoogleReviews, { useGoogleReviews } from '../components/GoogleReviews';

/** Small floating "status" cards around the hero form. */
function FloatingCard({ icon: Icon, title, text, className, tone = 'bg-emerald-100 text-emerald-600' }) {
  return (
    <div className={`absolute z-20 hidden items-center gap-3 rounded-2xl bg-white/95 px-4 py-3 text-left shadow-2xl shadow-brand-950/30 backdrop-blur lg:flex ${className}`}>
      <div className={`rounded-xl p-2 ${tone}`}><Icon className="h-5 w-5" /></div>
      <div><p className="text-sm font-bold text-slate-900">{title}</p><p className="text-xs text-slate-500">{text}</p></div>
    </div>
  );
}

function ServiceMarquee({ services }) {
  if (!services.length) return null;
  const items = [...services, ...services];
  return (
    <div className="marquee-mask overflow-hidden border-y border-slate-100 bg-white py-5">
      <div className="pause-on-hover flex w-max animate-marquee gap-4">
        {items.map((s, i) => {
          const Icon = iconFor(s.icon);
          return (
            <Link key={`${s.slug}-${i}`} to={`/services/${s.slug}`} className="flex items-center gap-2 whitespace-nowrap rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700">
              <Icon className="h-4 w-4 text-brand-600" /> {s.title}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

/** "5000+" -> "5k+" for the small avatar bubble. */
const shortCount = (v) => {
  const n = Number(String(v).replace(/[^\d]/g, ''));
  return n >= 1000 ? `${Math.floor(n / 1000)}k+` : String(v);
};

export default function Home() {
  const { content, services } = useSite();

  const cards = getList(content, 'hero_cards');
  const whyUs = getList(content, 'why_us');
  const steps = getList(content, 'steps');
  const facts = getList(content, 'promo_facts');
  const testimonials = getList(content, 'testimonials');
  const googleReviews = useGoogleReviews();
  const words = lines(content.hero_rotating);
  const slides = getList(content, 'hero_slides').filter((x) => x.title).map((x) => ({
    ...x, image: x.image || '/images/slide-experts.jpg', icon: listIcon(x.icon), points: lines(x.points),
    cta: { to: x.link, label: x.button || 'Learn more' }, cta2: x.button2 ? { to: x.link2, label: x.button2 } : null,
  }));

  const stats = [
    { label: 'Happy Clients', value: content.stat_clients, icon: Users, grad: 'from-brand-500 to-brand-700', glow: '90 63 220' },
    { label: 'Services Offered', value: content.stat_services, icon: Layers, grad: 'from-violet-500 to-fuchsia-600', glow: '139 92 246' },
    { label: 'Business Partners', value: content.stat_partners, icon: Handshake, grad: 'from-amber-400 to-orange-500', glow: '245 158 11' },
    { label: 'Cities Served', value: content.stat_cities, icon: Building2, grad: 'from-emerald-400 to-emerald-600', glow: '16 185 129' },
  ];

  return (
    <>
      <Seo
        description="Register your company, get GST registration, file income tax and stay compliant with RegisterNow. Expert CAs & CSs, transparent pricing, 100% online."
        path="/"
      />

      {/* Hero slider */}
      <HeroSlider
        proof={content.stat_clients ? { count: content.stat_clients, short: shortCount(content.stat_clients) } : null}
        slides={[
          {
            image: '/images/slide-registration.jpg', icon: Star, eyebrow: `Trusted by ${content.stat_clients} businesses`,
            title: content.hero_title,
            text: <>{words.length > 0 && <>Get your <RotatingWord words={words} className="font-semibold text-gradient" /> done online. </>}{content.hero_subtitle}</>,
            points: ['100% online process', 'Expert CA / CS team', 'No hidden charges', 'Fast turnaround'],
            cta: { to: '/services', label: 'Explore Services' }, cta2: { to: '/contact', label: 'Free Consultation' },
          },
          ...slides,
        ]}
        aside={
          <div className="relative animate-fade-up [animation-delay:300ms]">
            {cards[0] && <FloatingCard icon={listIcon(cards[0].icon)} title={cards[0].title} text={cards[0].text} className="-left-12 -top-9 animate-float" />}
            {cards[1] && <FloatingCard icon={listIcon(cards[1].icon)} title={cards[1].title} text={cards[1].text} className="-right-6 -bottom-12 animate-float-slow" tone="bg-accent-400/25 text-amber-700" />}
            <div className="absolute -inset-1 rounded-[1.4rem] bg-gradient-to-r from-accent-400 via-brand-400 to-violet-500 opacity-70 blur-md animate-gradient [background-size:200%_200%]" aria-hidden="true" />
            <div className="card form-card relative border-0 p-6 text-slate-700 shadow-2xl sm:p-8" id="callback">
              <EnquiryForm source="home" compact title="Get a free callback in 10 minutes" />
            </div>
          </div>
        }
      />

      {/* Running services strip */}
      <ServiceMarquee services={topServices(services, 2)} />

      {/* Stats */}
      <section className="bg-soft">
        <div className="container-x grid grid-cols-2 gap-3 py-10 sm:gap-5 md:py-14 lg:grid-cols-4">
          {stats.map(({ label, value, icon: Icon, grad, glow }, i) => (
            <div key={label} {...reveal(i * 100, 'zoom')}>
              <div className="stat-card group card h-full p-4 sm:p-6" style={{ '--glow': glow, '--delay': `${i * 0.7}s` }}>
                <Icon className="stat-ghost" aria-hidden="true" />
                <span className={`stat-bar bg-gradient-to-r ${grad}`} aria-hidden="true" />
                <span className={`stat-icon bg-gradient-to-br ${grad}`}><Icon className="h-6 w-6" /></span>
                <p className="relative mt-4 text-[1.75rem] font-extrabold leading-none tracking-tight text-slate-900 sm:text-4xl"><CountUp value={value} /></p>
                <p className="relative mt-2 text-[13px] font-medium text-slate-500 sm:text-sm">{label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Browse by category (photo tiles) */}
      <section className="section pt-4 md:pt-8">
        <div className="container-x">
          <div {...reveal()}><SectionHeading eyebrow="Browse by category" title="Find the right service in seconds" /></div>
          <div className="snap-row sm:grid-cols-2 lg:grid-cols-3">
            {SERVICE_CATEGORIES.map((c, i) => {
              const count = services.filter((s) => s.category === c.name).length;
              return (
                <Link key={c.name} to={categoryLink(c.name)} {...reveal((i % 3) * 100, 'zoom', 'group relative block h-72 overflow-hidden rounded-3xl shadow-lg shadow-brand-900/10 sm:h-80 sm:max-lg:last:odd:col-span-2')}>
                  <img src={c.image} alt={c.name} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-950 via-brand-950/40 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                    <span className="mb-3 inline-flex rounded-xl bg-white/15 p-2.5 backdrop-blur transition duration-500 group-hover:-translate-y-1 group-hover:bg-accent-500"><c.icon className="h-5 w-5" /></span>
                    <h3 className="text-lg font-bold leading-snug text-white">{c.name}</h3>
                    <p className="mt-1 text-sm text-brand-100">{c.tagline}</p>
                    <p className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-accent-400">{count} services <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1.5" /></p>
                  </div>
                </Link>
              );
            })}
          </div>
          <SwipeHint />
        </div>
      </section>

      {/* Services */}
      <ServicesShowcase />

      {/* Why us */}
      <section className="section">
        <div className="container-x grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
          <div {...reveal(0, 'left', 'relative')}>
            <div className="img-zoom rounded-3xl shadow-2xl shadow-brand-900/20">
              <img src="/images/consultation.jpg" alt="RegisterNow expert advising a client" className="aspect-[4/3] w-full object-cover" loading="lazy" />
            </div>
            <div className="absolute -bottom-6 right-3 animate-float rounded-2xl bg-brand-600 p-4 text-white shadow-xl sm:-right-6 sm:p-5">
              <p className="text-2xl font-extrabold sm:text-3xl"><CountUp value={content.stat_clients} /></p>
              <p className="text-sm text-brand-100">businesses served</p>
            </div>
            <div className="absolute -left-4 -top-4 -z-10 hidden h-24 w-24 rounded-2xl border-4 border-accent-400/60 sm:block" aria-hidden="true" />
          </div>
          <div>
            <div {...reveal()}><SectionHeading center={false} eyebrow="Why RegisterNow" title="Built for founders who value time and trust" subtitle="We combine professional expertise with simple online processes so you can launch and grow without paperwork headaches." /></div>
            <div className="snap-row sm:grid-cols-2 sm:!gap-5">
              {whyUs.map(({ icon, title, text }, i) => { const Icon = listIcon(icon); return (
                <div key={i} {...reveal(i * 120, 'zoom', 'card card-hover group p-5')}>
                  <div className="icon-pop mb-3 inline-flex rounded-xl bg-brand-600 p-2.5 text-white shadow-lg shadow-brand-600/30"><Icon className="h-5 w-5" /></div>
                  <h3 className="font-bold">{title}</h3>
                  <p className="mt-1.5 text-sm text-slate-500">{text}</p>
                </div>
              ); })}
            </div>
            <SwipeHint />
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="section bg-soft">
        <div className="container-x">
          <div {...reveal()}><SectionHeading eyebrow="How it works" title={`Simple ${steps.length}-step process`} /></div>
          <div className="relative">
          <div className="step-line reveal absolute left-0 right-0 top-12 hidden h-0.5 bg-gradient-to-r from-brand-100 via-brand-400 to-brand-100 md:block" aria-hidden="true" />
          <ol className="snap-row relative sm:grid-cols-2 md:grid-cols-4">
            {steps.map(({ icon, title, text }, i) => { const Icon = listIcon(icon); return (
              <li key={i} {...reveal(i * 150)}>
                <div className="card card-hover relative h-full p-6">
                  <span className="absolute right-5 top-4 text-4xl font-extrabold text-slate-100">0{i + 1}</span>
                  <div className="icon-pop relative mb-4 inline-flex rounded-xl bg-brand-50 p-3 text-brand-600"><Icon className="h-7 w-7" /></div>
                  <h3 className="font-bold">{title}</h3>
                  <p className="mt-2 text-sm text-slate-500">{text}</p>
                </div>
              </li>
            ); })}
          </ol>
          <SwipeHint />
          </div>
        </div>
      </section>

      {/* Promo banner */}
      {content.promo_title && <section className="relative isolate overflow-hidden py-20 text-white md:py-28">
        <img src="/images/banner-startup.jpg" alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" loading="lazy" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-950/95 via-brand-950/80 to-brand-900/40" />
        <div className="container-x grid items-center gap-10 lg:grid-cols-[1.3fr_1fr]">
          <div {...reveal(0, 'left')}>
            {content.promo_badge && <span className="inline-flex items-center gap-2 rounded-full bg-accent-500 px-3 py-1 text-xs font-bold uppercase tracking-wider text-slate-900"><Rocket className="h-3.5 w-3.5" /> {content.promo_badge}</span>}
            <h2 className="mt-5 text-3xl font-extrabold leading-tight text-white md:text-5xl">{content.promo_title} <span className="text-gradient">{content.promo_highlight}</span></h2>
            <p className="mt-4 max-w-xl text-brand-100 md:text-lg">{content.promo_text}</p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <SmartLink to={content.promo_link} className="btn-accent group px-6 py-3 text-base">{content.promo_button} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></SmartLink>
              {content.promo_price && <p className="text-sm text-brand-100">Starting at <span className="text-2xl font-extrabold text-white">{content.promo_price}</span></p>}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            {facts.map(({ icon, title: big, text: small }, i) => { const Icon = listIcon(icon); return (
              <div key={i} {...reveal(i * 120, 'zoom', 'rounded-2xl border border-white/15 bg-white/10 p-4 text-center backdrop-blur-md sm:p-5')}>
                <Icon className="mx-auto h-6 w-6 text-accent-400" />
                <p className="mt-2 text-xl font-extrabold text-white sm:text-2xl">{big}</p>
                <p className="text-[11px] text-brand-100 sm:text-xs">{small}</p>
              </div>
            ); })}
          </div>
        </div>
      </section>}

      {/* Partnership */}
      <section className="section">
        <div className="container-x">
          <div {...reveal()}><SectionHeading eyebrow="Partner with us" title="Grow your income with RegisterNow" subtitle="Whether you're a CA, tax consultant, agent or business advisor — we have a partnership model for you." /></div>
          <div className="grid gap-6 lg:grid-cols-2">
            <div {...reveal(0, 'left')}>
              <div className="card card-hover group relative h-full overflow-hidden p-8 pt-0">
                <div className="img-zoom -mx-8 mb-6 h-48"><img src="/images/referral.jpg" alt="Partners joining hands" className="h-full w-full object-cover" loading="lazy" /></div>
                <Handshake className="relative mb-4 h-10 w-10 text-brand-600 transition-transform duration-500 group-hover:-rotate-12" />
                <h3 className="relative text-2xl font-bold">Referral Partnership</h3>
                <p className="relative mt-3 text-slate-500">Refer clients who need registration, tax or compliance services and earn attractive commission on every successful conversion. Track every lead and payout online.</p>
                <ul className="relative mt-5 space-y-2 text-sm">
                  {['Earn up to 20% commission', 'Real-time lead status tracking', 'Monthly commission payouts'].map((t) => <li key={t} className="flex gap-2"><CheckCircle2 className="h-5 w-5 text-emerald-500" />{t}</li>)}
                </ul>
                <Link to="/referral-partner" className="btn-primary relative mt-6">Learn more <ArrowRight className="h-4 w-4" /></Link>
              </div>
            </div>
            <div {...reveal(150, 'right')}>
              <div className="card card-hover group relative h-full overflow-hidden border-brand-900 bg-brand-950 p-8 pt-0 text-white">
                <div className="img-zoom relative -mx-8 mb-6 h-48"><img src="/images/whitelabel.jpg" alt="Modern partner office" className="h-full w-full object-cover opacity-80" loading="lazy" /><div className="absolute inset-0 bg-gradient-to-t from-brand-950 to-transparent" /></div>
                <Layers className="relative mb-4 h-10 w-10 text-accent-400 transition-transform duration-500 group-hover:rotate-12" />
                <h3 className="relative text-2xl font-bold text-white">White-Label Partnership</h3>
                <p className="relative mt-3 text-brand-100">Offer our complete range of services to your clients under your own brand. We do the backend work; you own the client relationship and set your own pricing.</p>
                <ul className="relative mt-5 space-y-2 text-sm text-brand-100">
                  {['Your brand, our expertise', 'Partner portal with order tracking', 'Special B2B pricing'].map((t) => <li key={t} className="flex gap-2"><CheckCircle2 className="h-5 w-5 text-accent-400" />{t}</li>)}
                </ul>
                <Link to="/white-label-partner" className="btn-accent relative mt-6">Learn more <ArrowRight className="h-4 w-4" /></Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      {(googleReviews || testimonials.length > 0) && <section className="section bg-soft">
        <div className="container-x">
          <div {...reveal()}><SectionHeading eyebrow={googleReviews ? 'Google reviews' : 'Testimonials'} title="What our clients & partners say" /></div>
          {googleReviews ? <GoogleReviews data={googleReviews} /> : <div {...reveal(100)}><TestimonialSlider items={testimonials} /></div>}
        </div>
      </section>}

      {/* CTA */}
      <section className="section">
        <div className="container-x"><div {...reveal(0, 'zoom')}>
          <div className="relative isolate flex flex-col items-center justify-between gap-6 overflow-hidden rounded-3xl bg-brand-900 px-6 py-12 text-center text-white sm:px-8 md:flex-row md:py-16 md:text-left">
            <img src="/images/banner-city.jpg" alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" loading="lazy" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-950/95 via-brand-900/85 to-brand-800/70" />
            <Blobs />
            <div className="relative">
              <h2 className="flex items-center justify-center gap-2 text-2xl font-extrabold text-white md:justify-start md:text-3xl"><Sparkles className="h-7 w-7 animate-float text-accent-400" /> {content.cta_title}</h2>
              <p className="mt-2 text-brand-100">{content.cta_text}</p>
            </div>
            <div className="relative flex flex-wrap justify-center gap-3">
              <a href={`tel:${content.phone}`} className="btn-accent px-6 py-3">Call {content.phone}</a>
              <Link to="/contact" className="btn border border-white/25 px-6 py-3 text-white hover:bg-white/10">Send enquiry</Link>
            </div>
          </div>
        </div></div>
      </section>
    </>
  );
}
