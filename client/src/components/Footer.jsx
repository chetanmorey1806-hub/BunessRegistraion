import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock, Facebook, Instagram, Linkedin } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { topServices } from '../lib/categories';
import Logo from './Logo';
import { T } from '../lib/i18n';

export default function Footer() {
  const { content, services } = useSite();
  return (
    <footer className="gold-line bg-navy text-brand-100">
      <div className="container-x grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo light className="h-12" />
          <p className="mt-4 text-sm leading-relaxed text-brand-200">
            Your trusted partner for business registration, taxation and compliance across India.
          </p>
          <div className="mt-5 flex gap-3">
            {[[Facebook, content.facebook, 'Facebook'], [Instagram, content.instagram, 'Instagram'], [Linkedin, content.linkedin, 'LinkedIn']].filter(([, href]) => /^https?:/i.test(href)).map(([Icon, href, name]) => (
              <a key={name} href={href} aria-label={name} target="_blank" rel="noreferrer" className="rounded-lg bg-white/10 p-2 hover:bg-white/20"><Icon className="h-4 w-4" /></a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-4 font-semibold text-white"><T>Popular Services</T></h3>
          <ul className="space-y-2 text-sm">
            {topServices(services, 1).map((s) => (
              <li key={s.slug}><Link to={`/services/${s.slug}`} className="hover:text-white">{s.title}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-semibold text-white"><T>Company</T></h3>
          <ul className="space-y-2 text-sm">
            <li><Link to="/about" className="hover:text-white"><T>About Us</T></Link></li>
            <li><Link to="/services" className="hover:text-white"><T>All Services</T></Link></li>
            <li><Link to="/co-working-partner" className="hover:text-white"><T>Co-Working Space Partnership</T></Link></li>
            <li><Link to="/referral-partner" className="hover:text-white"><T>Referral Partnership</T></Link></li>
            <li><Link to="/white-label-partner" className="hover:text-white"><T>White-Label Partnership</T></Link></li>
            <li><Link to="/pricing" className="hover:text-white"><T>Pricing & Packages</T></Link></li>
            <li><Link to="/articles" className="hover:text-white"><T>Articles & Guides</T></Link></li>
            <li><Link to="/faq" className="hover:text-white"><T>FAQ</T></Link></li>
            <li><Link to="/tools/compliance-calendar" className="hover:text-white"><T>Compliance Calendar</T></Link></li>
            <li><Link to="/tools/calculators" className="hover:text-white"><T>Tax Calculators</T></Link></li>
            <li><Link to="/customer/login" className="hover:text-white"><T>Customer Login</T></Link></li>
            <li><Link to="/partner/login" className="hover:text-white"><T>Partner Login</T></Link></li>
            <li><Link to="/contact" className="hover:text-white"><T>Contact Us</T></Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-semibold text-white"><T>Get in Touch</T></h3>
          <ul className="space-y-3 text-sm">
            <li className="flex gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent-400" />{content.address}</li>
            <li className="flex gap-3"><Phone className="h-4 w-4 shrink-0 text-accent-400" /><a href={`tel:${content.phone}`} className="hover:text-white">{content.phone}</a></li>
            <li className="flex gap-3"><Mail className="h-4 w-4 shrink-0 text-accent-400" /><a href={`mailto:${content.email}`} className="hover:text-white">{content.email}</a></li>
            <li className="flex gap-3"><Clock className="h-4 w-4 shrink-0 text-accent-400" />{content.office_hours}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-5 text-xs text-brand-300 sm:flex-row">
          <p>© {new Date().getFullYear()} RegisterNow. All rights reserved.</p>
          <nav aria-label="Legal" className="flex flex-wrap justify-center gap-x-5 gap-y-1">
            <Link to="/privacy-policy" className="hover:text-white"><T>Privacy Policy</T></Link>
            <Link to="/terms-and-conditions" className="hover:text-white"><T>Terms & Conditions</T></Link>
            <Link to="/refund-policy" className="hover:text-white"><T>Refund & Cancellation</T></Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
