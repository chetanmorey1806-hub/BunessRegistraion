import { MapPin, Phone, Mail, Clock, MessageCircle } from 'lucide-react';
import { useSite, whatsappLink } from '../context/SiteContext';
import { Seo } from '../components/ui';
import PageHero from '../components/PageHero';
import EnquiryForm from '../components/EnquiryForm';
import { reveal } from '../components/motion';

export default function Contact() {
  const { content } = useSite();
  const mapSrc = `https://maps.google.com/maps?q=${encodeURIComponent(content.map_query || content.address)}&z=15&output=embed`;

  const items = [
    { icon: Phone, label: 'Call us', value: content.phone, href: `tel:${content.phone}` },
    { icon: MessageCircle, label: 'WhatsApp', value: 'Chat with an expert', href: whatsappLink(content.whatsapp) },
    { icon: Mail, label: 'Email', value: content.email, href: `mailto:${content.email}` },
    { icon: Clock, label: 'Office hours', value: content.office_hours },
  ];

  return (
    <>
      <Seo title="Contact Us" description="Get in touch with RegisterNow for company registration, GST, tax and compliance services. Call, WhatsApp, email or visit our office." path="/contact" />
      <PageHero eyebrow="Contact Us" title="Let’s talk about your business" subtitle="Have a question or need expert advice? Reach out — we usually respond within 30 minutes during office hours." crumbs={[{ label: 'Contact' }]} image="/images/office.jpg" />

      <section className="section">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.2fr]">
          <div className="space-y-4">
            {items.map(({ icon: Icon, label, value, href }, i) => {
              const inner = (
                <>
                  <div className="rounded-xl bg-brand-50 p-3 text-brand-600"><Icon className="h-5 w-5" /></div>
                  <div><p className="text-sm text-slate-500">{label}</p><p className="font-semibold text-slate-900">{value}</p></div>
                </>
              );
              return href ? (
                <a key={label} href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" {...reveal(i * 100, 'left', 'card card-hover group flex items-center gap-4 p-5')}>{inner}</a>
              ) : <div key={label} {...reveal(i * 100, 'left', 'card flex items-center gap-4 p-5')}>{inner}</div>;
            })}
            <div className="card flex items-start gap-4 p-5">
              <div className="rounded-xl bg-brand-50 p-3 text-brand-600"><MapPin className="h-5 w-5" /></div>
              <div><p className="text-sm text-slate-500">Visit our office</p><address className="font-semibold not-italic text-slate-900">{content.address}</address></div>
            </div>
          </div>
          <div {...reveal(100, 'right', 'card form-card p-6 md:p-8')}>
            <h2 className="mb-1 text-2xl font-bold">Send us an enquiry</h2>
            <p className="mb-6 text-sm text-slate-500">Fill the form and our expert will call you back.</p>
            <EnquiryForm source="contact" />
          </div>
        </div>
      </section>

      <section className="pb-16 md:pb-24">
        <div className="container-x">
          <div {...reveal(0, 'zoom', 'overflow-hidden rounded-3xl border border-slate-200 shadow-sm')}>
            <iframe title="RegisterNow office location on Google Maps" src={mapSrc} className="h-[420px] w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
          </div>
        </div>
      </section>
    </>
  );
}
