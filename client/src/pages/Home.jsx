import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, CheckCircle2, ShieldCheck, Clock, Headphones, IndianRupee, Star, Users, Building2,
  FileCheck2, MessagesSquare, Rocket, Handshake, Layers, BadgeCheck, TrendingUp, Sparkles,
  Award, Timer, Wallet,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { Seo } from '../components/ui';
import { SectionHeading } from '../components/PageHero';
import ServiceCard from '../components/ServiceCard';
import EnquiryForm from '../components/EnquiryForm';
import { CATEGORIES, iconFor } from '../lib/utils';
import { reveal, CountUp, RotatingWord, Blobs, SwipeHint } from '../components/motion';
import { HeroSlider, TestimonialSlider } from '../components/Slider';

const WHY = [
  { icon: ShieldCheck, title: 'Expert Professionals', text: 'CAs, CSs and legal experts with years of hands-on experience.' },
  { icon: IndianRupee, title: 'Transparent Pricing', text: 'Clear packages with no hidden charges — pay only for what you need.' },
  { icon: Clock, title: 'On-Time Delivery', text: 'Defined timelines and proactive reminders for every due date.' },
  { icon: Headphones, title: 'Dedicated Support', text: 'A single point of contact on call, email and WhatsApp.' },
];

const STEPS = [
  { icon: MessagesSquare, title: 'Free Consultation', text: 'Tell us about your business and we recommend the right structure and services.' },
  { icon: FileCheck2, title: 'Share Documents', text: 'Upload documents online — our team verifies and prepares all filings.' },
  { icon: Rocket, title: 'Filing & Follow-up', text: 'We file with the authorities and track the application until approval.' },
  { icon: CheckCircle2, title: 'Delivered', text: 'Receive your certificates and stay compliant with our reminders.' },
];

// NOTE: sample testimonials & stock photos — replace with real client reviews before going live.
const TESTIMONIALS = [
  { name: 'Priya Deshmukh', role: 'Founder, Craftory Studio', photo: '/images/person-1.jpg', text: 'RegisterNow incorporated our Pvt Ltd company in just 8 days. Everything was handled online and the team kept us updated at every step.' },
  { name: 'Rahul Mehta', role: 'Chartered Accountant, Partner', photo: '/images/person-2.jpg', text: 'The white-label program lets me offer company registration to my clients under my own brand. Turnaround is fast and the portal is easy to use.' },
  { name: 'Sameer Khan', role: 'Owner, SK Traders', photo: '/images/person-3.jpg', text: 'GST registration and monthly returns are now completely hassle-free. Very responsive team and reasonable fees.' },
  { name: 'Kavita Rao', role: 'Co-founder, GreenLeaf Foods', photo: '/images/person-4.jpg', text: 'From FSSAI licence to trademark filing, RegisterNow handled everything for our food brand. Clear pricing and genuinely helpful experts.' },
];

const CATEGORY_TILES = [
  { name: 'Business Registration', image: '/images/slide-registration.jpg', icon: Building2, text: 'Pvt Ltd, LLP, OPC, firms' },
  { name: 'Taxation', image: '/images/slide-tax.jpg', icon: IndianRupee, text: 'GST, ITR & TDS filing' },
  { name: 'Compliance', image: '/images/banner-analytics.jpg', icon: ShieldCheck, text: 'ROC filings & accounting' },
  { name: 'Licenses & IP', image: '/images/cat-licenses.jpg', icon: Award, text: 'Trademark, FSSAI, IEC' },
];

const ROTATING = ['Private Limited Company', 'GST Registration', 'Trademark', 'LLP', 'Income Tax Return', 'FSSAI License'];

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

export default function Home() {
  const { content, services } = useSite();
  const [tab, setTab] = useState(CATEGORIES[0]);
  const visible = services.filter((s) => s.category === tab).slice(0, 6);

  const stats = [
    { label: 'Happy Clients', value: content.stat_clients, icon: Users },
    { label: 'Services Offered', value: content.stat_services, icon: Layers },
    { label: 'Business Partners', value: content.stat_partners, icon: Handshake },
    { label: 'Cities Served', value: content.stat_cities, icon: Building2 },
  ];

  return (
    <>
      <Seo
        description="Register your company, get GST registration, file income tax and stay compliant with RegisterNow. Expert CAs & CSs, transparent pricing, 100% online."
        path="/"
      />

      {/* Hero slider */}
      <HeroSlider
        slides={[
          {
            image: '/images/slide-registration.jpg', icon: Star, eyebrow: `Trusted by ${content.stat_clients} businesses`,
            title: content.hero_title,
            text: <>Get your <RotatingWord words={ROTATING} className="font-semibold text-gradient" /> done online. {content.hero_subtitle}</>,
            points: ['100% online process', 'Expert CA / CS team', 'No hidden charges', 'Fast turnaround'],
            cta: { to: '/services', label: 'Explore Services' }, cta2: { to: '/contact', label: 'Free Consultation' },
          },
          {
            image: '/images/slide-tax.jpg', icon: IndianRupee, eyebrow: 'GST & Income Tax',
            title: 'Stress-free GST & tax filing, every month',
            text: 'GST registration, monthly returns, TDS and ITR filing handled by qualified accountants — with reminders before every due date.',
            points: ['GSTR-1 & 3B on time', 'ITC reconciliation', 'ITR for all', 'Notice support'],
            cta: { to: '/services/gst-registration', label: 'Get GST Registration' }, cta2: { to: '/services', label: 'All tax services' },
          },
          {
            image: '/images/slide-experts.jpg', icon: Award, eyebrow: 'Compliance Experts',
            title: 'A team of CAs & CSs on your side',
            text: 'ROC annual filings, accounting, trademark and licences — one expert team keeps your business compliant all year round.',
            points: ['ROC & MCA filings', 'Bookkeeping & payroll', 'Trademark & IP', 'Dedicated manager'],
            cta: { to: '/about', label: 'Meet Our Experts' }, cta2: { to: '/contact', label: 'Talk to us' },
          },
          {
            image: '/images/slide-partners.jpg', icon: Handshake, eyebrow: 'Partnership Program',
            title: 'Partner with us & grow your income',
            text: 'Refer clients and earn up to 20% commission, or offer 30+ services under your own brand with our white-label program.',
            points: ['Up to 20% commission', 'White-label portal', 'Live order tracking', 'Monthly payouts'],
            cta: { to: '/partner/register', label: 'Become a Partner' }, cta2: { to: '/referral-partner', label: 'How it works' },
          },
        ]}
        aside={
          <div className="relative animate-fade-up [animation-delay:300ms]">
            <FloatingCard icon={BadgeCheck} title="GSTIN Approved" text="in 3 working days" className="-left-12 -top-9 animate-float" />
            <FloatingCard icon={TrendingUp} title="₹12,400 earned" text="Referral commission" className="-right-6 -bottom-12 animate-float-slow" tone="bg-accent-400/25 text-amber-700" />
            <div className="absolute -inset-1 rounded-[1.4rem] bg-gradient-to-r from-accent-400 via-brand-400 to-violet-500 opacity-70 blur-md animate-gradient [background-size:200%_200%]" aria-hidden="true" />
            <div className="card relative border-0 p-6 text-slate-700 shadow-2xl sm:p-8" id="callback">
              <EnquiryForm source="home" compact title="Get a free callback in 30 minutes" />
            </div>
          </div>
        }
      />

      {/* Running services strip */}
      <ServiceMarquee services={services} />

      {/* Stats */}
      <section className="bg-white">
        <div className="container-x grid grid-cols-2 gap-x-4 gap-y-6 py-10 md:grid-cols-4 md:gap-6 md:py-12">
          {stats.map(({ label, value, icon: Icon }, i) => (
            <div key={label} {...reveal(i * 100)}>
              <div className="group flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-4">
                <div className="icon-pop rounded-xl bg-brand-50 p-3 text-brand-600 group-hover:rotate-6 group-hover:bg-brand-600 group-hover:text-white"><Icon className="h-6 w-6" /></div>
                <div><p className="text-2xl font-extrabold text-slate-900 md:text-3xl"><CountUp value={value} /></p><p className="text-sm text-slate-500">{label}</p></div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Browse by category (photo tiles) */}
      <section className="section pt-4 md:pt-8">
        <div className="container-x">
          <div {...reveal()}><SectionHeading eyebrow="Browse by category" title="Find the right service in seconds" /></div>
          <div className="snap-row sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORY_TILES.map((c, i) => {
              const count = services.filter((s) => s.category === c.name).length;
              return (
                <Link key={c.name} to={`/services?category=${encodeURIComponent(c.name)}`} {...reveal(i * 100, 'zoom', 'group relative block h-72 overflow-hidden rounded-3xl shadow-lg shadow-brand-900/10 sm:h-80')}>
                  <img src={c.image} alt={c.name} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-950 via-brand-950/40 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                    <span className="mb-3 inline-flex rounded-xl bg-white/15 p-2.5 backdrop-blur transition duration-500 group-hover:-translate-y-1 group-hover:bg-accent-500"><c.icon className="h-5 w-5" /></span>
                    <h3 className="text-xl font-bold text-white">{c.name}</h3>
                    <p className="mt-1 text-sm text-brand-100">{c.text}</p>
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
      <section className="section bg-slate-50">
        <div className="container-x">
          <div {...reveal()}><SectionHeading eyebrow="Our Services" title="Everything your business needs, under one roof" subtitle="From incorporation to annual compliance — choose a service and our experts take care of the rest." /></div>
          <div role="tablist" {...reveal(100, undefined, 'mb-8 flex flex-wrap justify-center gap-2')}>
            {CATEGORIES.map((c) => (
              <button key={c} role="tab" aria-selected={tab === c} onClick={() => setTab(c)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition duration-300 ${tab === c ? 'scale-105 bg-brand-600 text-white shadow-lg shadow-brand-600/25' : 'bg-white text-slate-600 hover:-translate-y-0.5 hover:text-brand-700'}`}>
                {c}
              </button>
            ))}
          </div>
          <div key={tab} className="snap-row sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((s, i) => (
              <div key={s.slug} className="animate-fade-up" style={{ animationDelay: `${i * 80}ms` }}><ServiceCard service={s} /></div>
            ))}
          </div>
          <SwipeHint />
          <div className="mt-10 text-center"><Link to="/services" className="btn-outline group">View all services <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></Link></div>
        </div>
      </section>

      {/* Why us */}
      <section className="section">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2">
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
              {WHY.map(({ icon: Icon, title, text }, i) => (
                <div key={title} {...reveal(i * 120, 'zoom', 'card card-hover group p-5')}>
                  <div className="icon-pop mb-3 inline-flex rounded-xl bg-brand-600 p-2.5 text-white shadow-lg shadow-brand-600/30"><Icon className="h-5 w-5" /></div>
                  <h3 className="font-bold">{title}</h3>
                  <p className="mt-1.5 text-sm text-slate-500">{text}</p>
                </div>
              ))}
            </div>
            <SwipeHint />
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="section bg-slate-50">
        <div className="container-x">
          <div {...reveal()}><SectionHeading eyebrow="How it works" title="Simple 4-step process" /></div>
          <div className="relative">
          <div className="absolute left-0 right-0 top-12 hidden h-0.5 bg-gradient-to-r from-brand-100 via-brand-400 to-brand-100 md:block" aria-hidden="true" />
          <ol className="snap-row relative sm:grid-cols-2 md:grid-cols-4">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} {...reveal(i * 150)}>
                <div className="card card-hover relative h-full p-6">
                  <span className="absolute right-5 top-4 text-4xl font-extrabold text-slate-100">0{i + 1}</span>
                  <div className="icon-pop relative mb-4 inline-flex rounded-xl bg-brand-50 p-3 text-brand-600"><Icon className="h-7 w-7" /></div>
                  <h3 className="font-bold">{title}</h3>
                  <p className="mt-2 text-sm text-slate-500">{text}</p>
                </div>
              </li>
            ))}
          </ol>
          <SwipeHint />
          </div>
        </div>
      </section>

      {/* Promo banner */}
      <section className="relative isolate overflow-hidden py-20 text-white md:py-28">
        <img src="/images/banner-startup.jpg" alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" loading="lazy" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-950/95 via-brand-950/80 to-brand-900/40" />
        <div className="container-x grid items-center gap-10 lg:grid-cols-[1.3fr_1fr]">
          <div {...reveal(0, 'left')}>
            <span className="inline-flex items-center gap-2 rounded-full bg-accent-500 px-3 py-1 text-xs font-bold uppercase tracking-wider text-slate-900"><Rocket className="h-3.5 w-3.5" /> Startup offer</span>
            <h2 className="mt-5 text-3xl font-extrabold leading-tight text-white md:text-5xl">Launch your <span className="text-gradient">startup in 7 days</span></h2>
            <p className="mt-4 max-w-xl text-brand-100 md:text-lg">Private Limited Company registration with DSC, DIN, PAN, TAN and bank account support — everything a new company needs to start trading.</p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link to="/services/private-limited-company" className="btn-accent group px-6 py-3 text-base">Start now <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></Link>
              <p className="text-sm text-brand-100">Starting at <span className="text-2xl font-extrabold text-white">₹6,999</span></p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            {[[Timer, '7–10', 'working days'], [FileCheck2, '100%', 'online process'], [Wallet, '₹0', 'hidden fees']].map(([Icon, big, small], i) => (
              <div key={small} {...reveal(i * 120, 'zoom', 'rounded-2xl border border-white/15 bg-white/10 p-4 text-center backdrop-blur-md sm:p-5')}>
                <Icon className="mx-auto h-6 w-6 text-accent-400" />
                <p className="mt-2 text-xl font-extrabold text-white sm:text-2xl">{big}</p>
                <p className="text-[11px] text-brand-100 sm:text-xs">{small}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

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
      <section className="section bg-slate-50">
        <div className="container-x">
          <div {...reveal()}><SectionHeading eyebrow="Testimonials" title="What our clients & partners say" /></div>
          <div {...reveal(100)}><TestimonialSlider items={TESTIMONIALS} /></div>
        </div>
      </section>

      {/* CTA */}
      <section className="section">
        <div className="container-x"><div {...reveal(0, 'zoom')}>
          <div className="relative isolate flex flex-col items-center justify-between gap-6 overflow-hidden rounded-3xl bg-brand-900 px-6 py-12 text-center text-white sm:px-8 md:flex-row md:py-16 md:text-left">
            <img src="/images/banner-city.jpg" alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" loading="lazy" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-950/95 via-brand-900/85 to-brand-800/70" />
            <Blobs />
            <div className="relative">
              <h2 className="flex items-center justify-center gap-2 text-2xl font-extrabold text-white md:justify-start md:text-3xl"><Sparkles className="h-7 w-7 animate-float text-accent-400" /> Ready to start your business journey?</h2>
              <p className="mt-2 text-brand-100">Talk to an expert today — the first consultation is free.</p>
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
