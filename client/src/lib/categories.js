import { Building2, Receipt, Calculator, BookOpen, ShieldCheck, Award, Rocket, PieChart, MapPin } from 'lucide-react';

// The 9 service categories, in display order. Names must match server/src/utils/serviceCatalog.js.
export const SERVICE_CATEGORIES = [
  {
    name: 'Business Registration & Incorporation', short: 'Registration', icon: Building2, image: '/images/slide-registration.jpg',
    tagline: 'Start Your Business the Right Way', text: 'Get your business legally established with expert assistance.',
    theme: { grad: 'from-brand-500 to-brand-700', glow: '31 86 184', soft: 'bg-brand-50 text-brand-700' },
  },
  {
    name: 'GST & Indirect Taxation', short: 'GST', icon: Receipt, image: '/images/slide-tax.jpg',
    tagline: 'GST Compliance Made Simple', text: 'Complete GST registration, return filing and advisory services.',
    theme: { grad: 'from-emerald-400 to-emerald-600', glow: '16 185 129', soft: 'bg-emerald-50 text-emerald-700' },
  },
  {
    name: 'Income Tax & Direct Taxation', short: 'Income Tax', icon: Calculator, image: '/images/banner-workspace.jpg',
    tagline: 'Smart Tax Planning. Hassle-Free Filing.', text: 'Taxation solutions for individuals, professionals and businesses.',
    theme: { grad: 'from-sky-400 to-sky-600', glow: '14 165 233', soft: 'bg-sky-50 text-sky-700' },
  },
  {
    name: 'Accounting & Bookkeeping', short: 'Accounting', icon: BookOpen, image: '/images/banner-analytics.jpg',
    tagline: 'Know Your Numbers. Grow Your Business.', text: 'Reliable financial record management and accounting support.',
    theme: { grad: 'from-cyan-500 to-teal-600', glow: '13 148 136', soft: 'bg-cyan-50 text-cyan-700' },
  },
  {
    name: 'ROC & Corporate Compliance', short: 'ROC', icon: ShieldCheck, image: '/images/cat-compliance.jpg',
    tagline: 'Stay Compliant. Stay Stress-Free.', text: 'Keep your company and LLP compliant with statutory requirements.',
    theme: { grad: 'from-violet-500 to-fuchsia-600', glow: '139 92 246', soft: 'bg-violet-50 text-violet-700' },
  },
  {
    name: 'Licences & Registrations', short: 'Licences', icon: Award, image: '/images/cat-licenses.jpg',
    tagline: 'Get Every Essential Business Approval', text: 'Obtain the registrations and licences your business needs.',
    theme: { grad: 'from-amber-400 to-orange-500', glow: '245 158 11', soft: 'bg-amber-50 text-amber-700' },
  },
  {
    name: 'Startup & Business Growth Services', short: 'Startup', icon: Rocket, image: '/images/banner-startup.jpg',
    tagline: 'Turn Your Business Vision into Reality', text: 'Support entrepreneurs from launch to expansion.',
    theme: { grad: 'from-orange-400 to-rose-500', glow: '244 63 94', soft: 'bg-orange-50 text-orange-700' },
  },
  {
    name: 'Audit & Financial Advisory', short: 'Audit', icon: PieChart, image: '/images/banner-professional.jpg',
    tagline: 'Financial Clarity. Professional Expertise.', text: 'Make informed financial decisions with professional support.',
    theme: { grad: 'from-indigo-400 to-indigo-600', glow: '99 102 241', soft: 'bg-indigo-50 text-indigo-700' },
  },
  {
    name: 'Virtual Office & Business Address Solutions', short: 'Virtual Office', icon: MapPin, image: '/images/gallery-3.jpg',
    tagline: 'A Professional Address, Wherever You Work', text: 'Business addresses, registered offices and workspaces in partner co-working spaces.',
    theme: { grad: 'from-teal-400 to-emerald-600', glow: '20 184 166', soft: 'bg-teal-50 text-teal-700' },
  },
];

export const CATEGORIES = SERVICE_CATEGORIES.map((c) => c.name);
export const categoryInfo = (name) => SERVICE_CATEGORIES.find((c) => c.name === name) || SERVICE_CATEGORIES[0];
export const categoryLink = (name) => `/services?category=${encodeURIComponent(name)}`;

/** The first few services of every category, for short lists that should cover all categories. */
export const topServices = (services, perCategory) =>
  CATEGORIES.flatMap((c) => services.filter((s) => s.category === c).slice(0, perCategory));
