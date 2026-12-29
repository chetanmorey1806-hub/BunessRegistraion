import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock, Facebook, Instagram, Linkedin } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { topServices } from '../lib/categories';
import Logo from './Logo';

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
          <h3 className="mb-4 font-semibold text-white">Popular Services</h3>
          <ul className="space-y-2 text-sm">
            {topServices(services, 1).map((s) => (
              <li key={s.slug}><Link to={`/services/${s.slug}`} className="hover:text-white">{s.title}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-semibold text-white">Company</h3>
          <ul className="space-y-2 text-sm">
            <li><Link to="/about" className="hover:text-white">About Us</Link></li>
            <li><Link to="/services" className="hover:text-white">All Services</Link></li>
            <li><Link to="/co-working-partner" className="hover:text-white">Co-Working Space Partnership</Link></li>
            <li><Link to="/referral-partner" className="hover:text-white">Referral Partnership</Link></li>
            <li><Link to="/white-label-partner" className="hover:text-white">White-Label Partnership</Link></li>
            <li><Link to="/articles" className="hover:text-white">Articles & Guides</Link></li>
            <li><Link to="/tools/compliance-calendar" className="hover:text-white">Compliance Calendar</Link></li>
            <li><Link to="/tools/calculators" className="hover:text-white">Tax Calculators</Link></li>
            <li><Link to="/customer/login" className="hover:text-white">Customer Login</Link></li>
            <li><Link to="/partner/login" className="hover:text-white">Partner Login</Link></li>
            <li><Link to="/contact" className="hover:text-white">Contact Us</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-semibold text-white">Get in Touch</h3>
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
            <Link to="/privacy-policy" className="hover:text-white">Privacy Policy</Link>
            <Link to="/terms-and-conditions" className="hover:text-white">Terms & Conditions</Link>
            <Link to="/refund-policy" className="hover:text-white">Refund & Cancellation</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
