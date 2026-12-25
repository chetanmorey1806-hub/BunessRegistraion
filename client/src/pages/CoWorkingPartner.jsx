import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, ArrowDown, Wallet, Handshake, Users, Building2, Headphones, CalendarClock, CheckCircle2,
  ChevronDown, Sparkles, MapPin, Receipt, Briefcase, Coffee,
} from 'lucide-react';
import { Seo } from '../components/ui';
import PageHero, { SectionHeading } from '../components/PageHero';
import EnquiryForm from '../components/EnquiryForm';
import { reveal, SwipeHint } from '../components/motion';
import { SERVICE_CATEGORIES, categoryLink } from '../lib/categories';

const VIRTUAL_OFFICE = SERVICE_CATEGORIES[8];

const WHY = [
  { icon: Wallet, title: 'Additional Revenue Opportunities', text: 'Earn professional-fee commissions on eligible business services availed by members referred through your co-working space.' },
  { icon: Handshake, title: 'Exclusive Business Services Partner', text: 'Get a dedicated partner for company incorporation, GST, accounting, taxation and statutory compliance.' },
  { icon: Users, title: 'Enhanced Member Experience', text: 'Offer your members convenient access to professional business services without managing an internal compliance team.' },
  { icon: Building2, title: 'Business Setup & Virtual Office Support', text: 'Help members establish their businesses with registration assistance and suitable virtual office solutions, subject to applicable requirements.' },
  { icon: Headphones, title: 'Dedicated Professional Support', text: 'Your members get a dedicated point of contact for enquiries, onboarding and service coordination.' },
];

const STEPS = [
  { title: 'Sign the partnership', text: 'Share your space details. We agree on services, commission and how members reach us.' },
  { title: 'Introduce your members', text: 'Refer members from your portal, front desk or a RegisterNow desk at your space.' },
  { title: 'We handle the work', text: 'Our team does onboarding, documents, registrations, taxation and compliance.' },
  { title: 'Earn on every service', text: 'Track referrals in your partner portal and get commission on eligible services.' },
];

const OFFERS = [
  { slug: 'business-address-solutions', icon: MapPin, title: 'Business Address Solutions', text: 'Professional office addresses for business correspondence, business presence and eligible business requirements.', cta: 'Explore Solutions', image: '/images/gallery-3.jpg' },
  { slug: 'gst-registration-address', icon: Receipt, title: 'GST Registration Address Solutions', text: 'Suitable co-working arrangements with designated workspace and supporting documentation, subject to GST requirements.', cta: 'Explore GST Addresses', image: '/images/office.jpg' },
  { slug: 'company-llp-registered-office', icon: Briefcase, title: 'Company & LLP Registered Office', text: 'Office address arrangements and documentation assistance for company and LLP registered office requirements.', cta: 'Explore Registered Offices', image: '/images/consultation.jpg' },
  { slug: 'physical-workspace-meeting-rooms', icon: Coffee, title: 'Physical Workspace & Meeting Rooms', text: 'Hot desks, private cabins and meeting rooms in partner co-working spaces, when your members need them.', cta: 'Explore Workspaces', image: '/images/about-team.jpg' },
];

const FAQS = [
  { q: 'How is this different from the Referral Partnership?', a: 'It is built for co-working spaces: an exclusive business-services partnership for your members, a RegisterNow point of contact for your space, and virtual office and address services that use your workspace.' },
  { q: 'How do we earn?', a: 'You earn a professional-fee commission on eligible services taken by members you refer. Every referral and payout is visible in your partner portal.' },
  { q: 'Do we need staff for compliance work?', a: 'No. You only introduce members. Our team handles documents, filings and follow-ups directly with them.' },
  { q: 'Can our space be used for GST or registered office addresses?', a: 'Yes, where your space meets the requirements. We help with the agreement, NOC and other documents, subject to department rules.' },
];

function FlowArrow() {
  return <div className="flex justify-center py-2 text-brand-400" aria-hidden="true"><ArrowDown className="h-6 w-6 animate-bounce" /></div>;
}

export default function CoWorkingPartner() {
  const [openFaq, setOpenFaq] = useState(0);
  return (
    <>
      <Seo title="Co-Working Space Partnership" description="Partner with RegisterNow as your co-working space's exclusive business registration and compliance partner. Revenue sharing, member benefits and virtual office support." path="/co-working-partner" />

      <PageHero
        eyebrow="Co-Working Space Partnership"
        title="Your Co-Working Space. Our Business Expertise. One Powerful Partnership."
        subtitle="Empower your members with end-to-end business registration, taxation, accounting and compliance services through RegisterNow."
        crumbs={[{ label: 'Partnerships' }, { label: 'Co-Working Space Partnership' }]}
        image="/images/gallery-2.jpg"
      >
        <p className="mt-3 max-w-2xl text-sm text-brand-200 md:text-base">We partner with co-working spaces to deliver seamless business support, enhance member experience and create additional revenue opportunities.</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {['Exclusive Partnership', 'Revenue Sharing', 'Member Benefits'].map((t) => (
            <span key={t} className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-accent-400" />{t}
            </span>
          ))}
        </div>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link to="/partner/register?type=coworking" className="btn-accent group px-6 py-3 text-base">Become a Partner <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></Link>
          <a href="#meeting" className="btn border border-white/25 px-6 py-3 text-base text-white hover:bg-white/10"><CalendarClock className="h-4 w-4" /> Schedule a Meeting</a>
        </div>
        <p className="mt-4 text-sm font-semibold text-accent-400">Your Exclusive Business Registration &amp; Compliance Partner.</p>
      </PageHero>

      {/* Why partner */}
      <section className="section">
        <div className="container-x">
          <SectionHeading eyebrow="Why partner with us" title="Why co-working spaces partner with RegisterNow" subtitle="More value for your members, a new revenue stream for your space, and no compliance team to manage." />
          <div className="snap-row sm:grid-cols-2 lg:grid-cols-3">
            {WHY.map(({ icon: Icon, title, text }, i) => (
              <div key={title} {...reveal((i % 3) * 120, undefined, `card card-hover group relative overflow-hidden p-6`)}>
                <span className="pointer-events-none absolute -right-2 -top-4 select-none text-7xl font-black text-slate-100 transition duration-500 group-hover:text-brand-50" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <div className="icon-pop relative mb-4 inline-flex rounded-xl bg-brand-50 p-3 text-brand-600 group-hover:bg-brand-600 group-hover:text-white"><Icon className="h-6 w-6" /></div>
                <h3 className="relative font-bold">{title}</h3>
                <p className="relative mt-2 text-sm text-slate-500">{text}</p>
              </div>
            ))}
            <Link to="/partner/register?type=coworking" {...reveal(240, undefined, 'group relative flex flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 to-brand-800 p-6 text-white shadow-lg shadow-brand-900/20 transition hover:-translate-y-1')}>
              <div>
                <h3 className="text-lg font-bold text-white">Ready to offer more to your members?</h3>
                <p className="mt-2 text-sm text-brand-100">Apply in 2 minutes. Our partnership team calls you within 1–2 working days.</p>
              </div>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-accent-400">Become a Partner <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1.5" /></span>
            </Link>
          </div>
          <SwipeHint />
        </div>
      </section>

      {/* Partnership model */}
      <section className="section bg-soft">
        <div className="container-x">
          <SectionHeading eyebrow="Partnership model" title="Our Exclusive Co-Working Partnership Model" subtitle="One dedicated compliance partner. A complete business support ecosystem." />
          <div className="mx-auto max-w-3xl">
            <div {...reveal(0, 'zoom', 'card p-6 text-center')}>
              <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-700"><Building2 className="h-6 w-6" /></span>
              <p className="text-lg font-extrabold uppercase tracking-wide text-brand-700">Your Co-Working Space</p>
              <p className="mt-1 text-sm text-slate-500">Introduces business owners and members</p>
            </div>
            <FlowArrow />
            <div {...reveal(100, 'zoom', 'relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 to-brand-950 p-7 text-center text-white shadow-xl shadow-brand-900/25')}>
              <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 animate-blob rounded-full bg-accent-500/25 blur-3xl" aria-hidden="true" />
              <p className="notranslate relative text-2xl font-extrabold tracking-wide text-white md:text-3xl" translate="no">REGISTERNOW</p>
              <p className="relative mt-2 inline-flex rounded-full bg-accent-500/20 px-3 py-1 text-xs font-bold text-accent-400">Exclusive Business Services Partner</p>
              <p className="relative mt-3 text-sm text-brand-100">Handles onboarding, documentation, registrations, taxation and compliance.</p>
            </div>
            <FlowArrow />
            <div className="grid gap-4 sm:grid-cols-2">
              <div {...reveal(150, 'left', 'card card-hover p-6 text-center')}>
                <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600"><Wallet className="h-6 w-6" /></span>
                <p className="font-bold">Revenue Opportunity</p>
                <p className="mt-1 text-sm text-slate-500">Commission on eligible referrals</p>
              </div>
              <div {...reveal(250, 'right', 'card card-hover p-6 text-center')}>
                <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-600"><Users className="h-6 w-6" /></span>
                <p className="font-bold">Member Benefits</p>
                <p className="mt-1 text-sm text-slate-500">Convenient business support</p>
              </div>
            </div>
          </div>

          <h3 {...reveal(0, undefined, 'mt-14 mb-6 text-center text-xl font-extrabold md:text-2xl')}>How the partnership works</h3>
          <ol className="snap-row sm:grid-cols-2 md:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} {...reveal(i * 150, undefined, 'card card-hover group p-6')}>
                <div className="icon-pop mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-brand-600 font-bold text-white">{i + 1}</div>
                <h4 className="font-bold">{s.title}</h4>
                <p className="mt-2 text-sm text-slate-500">{s.text}</p>
              </li>
            ))}
          </ol>
          <SwipeHint />
        </div>
      </section>

      {/* What members get */}
      <section className="section">
        <div className="container-x">
          <SectionHeading eyebrow={VIRTUAL_OFFICE.name} title="What RegisterNow will provide to your members" subtitle="Address and workspace solutions, together with every registration, tax and compliance service your members need." />
          <div className="grid gap-5 md:grid-cols-2">
            {OFFERS.map(({ slug, icon: Icon, title, text, cta, image }, i) => (
              <Link key={slug} to={`/services/${slug}`} {...reveal((i % 2) * 120, i % 2 ? 'right' : 'left', 'card card-hover group flex flex-col overflow-hidden sm:flex-row')}>
                <div className="relative h-44 shrink-0 overflow-hidden sm:h-auto sm:w-44">
                  <img src={image} alt={title} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110" loading="lazy" />
                  <span className="absolute left-3 top-3 rounded-lg bg-white/90 px-2 py-0.5 text-xs font-extrabold text-brand-700 shadow">{String(i + 1).padStart(2, '0')}</span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <span className="mb-2 inline-flex w-fit rounded-lg bg-teal-50 p-2 text-teal-700"><Icon className="h-5 w-5" /></span>
                  <h3 className="font-bold">{title}</h3>
                  <p className="mt-1.5 flex-1 text-sm text-slate-500">{text}</p>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600">{cta} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1.5" /></span>
                </div>
              </Link>
            ))}
          </div>

          <div {...reveal(0, undefined, 'mt-10 rounded-3xl border border-slate-200 bg-slate-50 p-6 md:p-8')}>
            <p className="mb-4 font-bold">Plus every RegisterNow service for your members</p>
            <div className="flex flex-wrap gap-2">
              {SERVICE_CATEGORIES.slice(0, 8).map(({ name, icon: Icon }) => (
                <Link key={name} to={categoryLink(name)} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:-translate-y-0.5 hover:border-brand-300 hover:text-brand-700 sm:text-sm">
                  <Icon className="h-4 w-4 text-brand-600" />{name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Meeting + FAQ */}
      <section id="meeting" className="section bg-soft scroll-mt-24">
        <div className="container-x grid gap-12 lg:grid-cols-2">
          <div {...reveal(0, 'left')}>
            <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-brand-600">Schedule a meeting</p>
            <h2 className="text-3xl font-extrabold">Let’s talk about your space</h2>
            <p className="mt-3 text-slate-600">Tell us about your co-working space. Our partnership team will call you to fix a meeting at your space or online.</p>
            <ul className="mt-5 space-y-2.5">
              {['No cost to join', 'Commission on eligible services', 'Dedicated RegisterNow contact for your members'].map((p) => (
                <li key={p} className="flex gap-2.5 text-sm font-medium text-slate-700"><CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />{p}</li>
              ))}
            </ul>
            <div className="card form-card mt-6 p-5 sm:p-6">
              <EnquiryForm source="coworking" defaultService="Co-Working Space Partnership" hideService submitLabel="Request a Meeting" messagePlaceholder="Co-working space name, city, number of members and a good time to meet" />
            </div>
          </div>
          <div {...reveal(150, 'right')}>
            <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-brand-600">FAQ</p>
            <h2 className="text-3xl font-extrabold">Frequently asked questions</h2>
            <div className="mt-6 space-y-3">
              {FAQS.map((f, i) => (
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
    </>
  );
}
