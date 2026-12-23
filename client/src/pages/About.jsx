import { Link } from 'react-router-dom';
import { Target, Eye, HeartHandshake, Award, CheckCircle2, ArrowRight } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { Seo } from '../components/ui';
import PageHero, { SectionHeading } from '../components/PageHero';
import { reveal, CountUp, SwipeHint } from '../components/motion';

const VALUES = [
  { icon: Target, title: 'Our Mission', text: 'To make business registration and compliance simple, affordable and stress-free for every Indian entrepreneur.' },
  { icon: Eye, title: 'Our Vision', text: 'To become India’s most trusted compliance partner for startups, MSMEs and the professionals who serve them.' },
  { icon: HeartHandshake, title: 'Our Values', text: 'Integrity, transparency and accountability in every filing — we treat your business like our own.' },
];

// NOTE: sample team names & stock photos — replace with your real team before going live.
const TEAM = [
  { name: 'CA Anil Kulkarni', role: 'Founder & Managing Partner', photo: '/images/team-1.jpg' },
  { name: 'CS Neha Joshi', role: 'Head – Corporate Compliance', photo: '/images/team-2.jpg' },
  { name: 'Adv. Rohan Patil', role: 'Legal & IP Advisor', photo: '/images/team-3.jpg' },
  { name: 'Sneha Pawar', role: 'Partner Relations Manager', photo: '/images/team-4.jpg' },
];

const GALLERY = [
  { src: '/images/gallery-1.jpg', alt: 'Team planning session', span: 'col-span-2 row-span-2' },
  { src: '/images/gallery-2.jpg', alt: 'Our open workspace', span: '' },
  { src: '/images/gallery-4.jpg', alt: 'Client filings in progress', span: '' },
  { src: '/images/gallery-3.jpg', alt: 'Helping a business owner', span: 'col-span-2' },
  { src: '/images/gallery-5.jpg', alt: 'Experts reviewing documents', span: 'md:col-span-2' },
  { src: '/images/about-presentation.jpg', alt: 'Weekly client review meeting', span: 'md:col-span-2' },
];

export default function About() {
  const { content } = useSite();
  return (
    <>
      <Seo title="About Us" description="Learn about RegisterNow — a team of Chartered Accountants, Company Secretaries and legal experts helping Indian businesses stay compliant." path="/about" />
      <PageHero eyebrow="About RegisterNow" title="Your growth partner for registration, tax & compliance" subtitle="We combine professional expertise with technology to deliver fast, reliable and transparent services." crumbs={[{ label: 'About Us' }]} image="/images/about-presentation.jpg" />

      <section className="section">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2">
          <div {...reveal(0, 'left')}>
            <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-brand-600">Who we are</p>
            <h2 className="text-3xl font-extrabold md:text-4xl">Helping businesses start right and stay compliant</h2>
            <p className="mt-5 leading-relaxed text-slate-600">{content.about_text}</p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {['Qualified CA, CS & legal team', 'Pan-India service coverage', 'Secure online document handling', 'Partner network across India'].map((t) => (
                <li key={t} className="flex gap-2 text-sm"><CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />{t}</li>
              ))}
            </ul>
            <Link to="/contact" className="btn-primary mt-8">Talk to our team <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div {...reveal(100, 'right', 'relative pb-10 pl-10')}>
            <div className="img-zoom rounded-3xl shadow-2xl shadow-brand-900/20">
              <img src="/images/about-team.jpg" alt="RegisterNow team at work" className="aspect-[4/3] w-full object-cover" loading="lazy" />
            </div>
            <div className="img-zoom absolute bottom-0 left-0 w-2/5 rounded-2xl border-4 border-white shadow-xl">
              <img src="/images/about-success.jpg" alt="Celebrating a client success" className="aspect-square w-full object-cover" loading="lazy" />
            </div>
            <div className="absolute -right-3 top-6 rounded-2xl bg-white p-4 shadow-xl animate-float">
              <p className="text-2xl font-extrabold text-brand-600"><CountUp value={content.stat_clients} /></p>
              <p className="text-xs text-slate-500">Happy clients</p>
            </div>
          </div>
        </div>
        <div className="container-x mt-20 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[[content.stat_clients, 'Clients served'], [content.stat_services, 'Services'], [content.stat_partners, 'Partners'], [content.stat_cities, 'Cities']].map(([v, l], i) => (
            <div key={l} {...reveal(i * 120, 'zoom', `card-hover rounded-2xl p-6 text-center ${i % 3 === 0 ? 'bg-brand-600 text-white' : 'bg-slate-50'}`)}>
              <p className={`text-4xl font-extrabold ${i % 3 === 0 ? 'text-white' : 'text-slate-900'}`}><CountUp value={v} /></p>
              <p className={`mt-1 text-sm ${i % 3 === 0 ? 'text-brand-100' : 'text-slate-500'}`}>{l}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section bg-slate-50">
        <div className="container-x">
          <div className="snap-row md:grid-cols-3">
          {VALUES.map(({ icon: Icon, title, text }, i) => (
            <div key={title} {...reveal(i * 150, undefined, 'card card-hover group p-8')}>
              <Icon className="icon-pop mb-4 h-10 w-10 text-brand-600" />
              <h3 className="text-xl font-bold">{title}</h3>
              <p className="mt-3 text-slate-500">{text}</p>
            </div>
          ))}
          </div>
          <SwipeHint />
        </div>
      </section>

      {/* Office gallery */}
      <section className="section">
        <div className="container-x">
          <div {...reveal()}><SectionHeading eyebrow="Life at RegisterNow" title="Where the work gets done" subtitle="A modern, paperless office where our experts work on hundreds of filings every month." /></div>
          <div className="grid auto-rows-[140px] grid-cols-2 gap-3 sm:auto-rows-[180px] md:grid-cols-4 md:gap-4">
            {GALLERY.map((g, i) => (
              <figure key={g.src} {...reveal(i * 90, 'zoom', `group img-zoom relative overflow-hidden rounded-2xl ${g.span}`)}>
                <img src={g.src} alt={g.alt} className="h-full w-full object-cover" loading="lazy" />
                <figcaption className="absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-brand-950/90 to-transparent p-3 text-xs font-semibold text-white transition duration-500 group-hover:translate-y-0 sm:text-sm">{g.alt}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-x">
          <SectionHeading eyebrow="Leadership" title="Meet the experts behind RegisterNow" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {TEAM.map((m, i) => (
              <div key={m.name} {...reveal(i * 120, 'zoom', 'card card-hover group p-6 text-center')}>
                <div className="img-zoom relative mx-auto mb-4 h-32 w-32 rounded-full ring-4 ring-brand-100 transition group-hover:ring-brand-500">
                  <img src={m.photo} alt={m.name} className="h-full w-full rounded-full object-cover" loading="lazy" />
                </div>
                <h3 className="font-bold">{m.name}</h3>
                <p className="text-sm text-slate-500">{m.role}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 flex items-center justify-center gap-3 text-sm text-slate-500">
            <Award className="h-5 w-5 text-accent-500" /> Registered professionals with ICAI, ICSI and Bar Council of India
          </div>
        </div>
      </section>
    </>
  );
}
