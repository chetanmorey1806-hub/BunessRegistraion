import {
  ShieldCheck, IndianRupee, Clock, Headphones, MessagesSquare, FileCheck2, Rocket, CheckCircle2, BadgeCheck, TrendingUp, Award, Handshake, Timer, Wallet, Users, Star,
} from 'lucide-react';
import { PACKAGE_GROUPS } from './packages';
import { FAQ_GROUPS } from './faqs';

export const LIST_ICONS = {
  ShieldCheck, IndianRupee, Clock, Headphones, MessagesSquare, FileCheck2, Rocket, CheckCircle2, BadgeCheck, TrendingUp, Award, Handshake, Timer, Wallet, Users, Star,
};
export const listIcon = (name) => LIST_ICONS[name] || CheckCircle2;

/**
 * Website sections made of repeating items. Admin → Website Content edits them; each is saved as JSON
 * in site_content under its key. The items here show until the section is saved for the first time.
 */
export const DEFAULT_LISTS = {
  // Pricing page: package types (tabs) and their plans. A plan belongs to the type named in `group`.
  pricing_groups: PACKAGE_GROUPS.map((g) => ({ title: g.label, service: g.service, text: g.note })),
  pricing_plans: PACKAGE_GROUPS.flatMap((g) => g.plans.map((p) => ({
    group: g.label, title: p.name, text: p.tagline, price: p.price, period: p.period || '', points: p.features.join('\n'), popular: !!p.popular,
  }))),
  // FAQ page: `group` is the topic, `title` the question, `text` the answer.
  faqs: FAQ_GROUPS.flatMap((g) => g.items.map((f) => ({ group: g.label, title: f.q, text: f.a }))),
  hero_slides: [
    { image: '/images/slide-tax.jpg', icon: 'IndianRupee', eyebrow: 'GST & Income Tax', title: 'Stress-free GST & tax filing, every month', text: 'GST registration, monthly returns, TDS and ITR filing handled by qualified accountants — with reminders before every due date.', points: 'GSTR-1 & 3B on time\nITC reconciliation\nITR for all\nNotice support', button: 'Get GST Registration', link: '/services/gst-registration', button2: 'All tax services', link2: '/services' },
    { image: '/images/slide-experts.jpg', icon: 'Award', eyebrow: 'Compliance Experts', title: 'A team of CAs & CSs on your side', text: 'ROC annual filings, accounting, trademark and licences — one expert team keeps your business compliant all year round.', points: 'ROC & MCA filings\nBookkeeping & payroll\nTrademark & IP\nDedicated manager', button: 'Meet Our Experts', link: '/about', button2: 'Talk to us', link2: '/contact' },
    { image: '/images/slide-partners.jpg', icon: 'Handshake', eyebrow: 'Partnership Program', title: 'Partner with us & grow your income', text: 'Refer clients and earn up to 20% commission, or offer 30+ services under your own brand with our white-label program.', points: 'Up to 20% commission\nWhite-label portal\nLive order tracking\nMonthly payouts', button: 'Become a Partner', link: '/partner/register', button2: 'How it works', link2: '/referral-partner' },
  ],
  hero_cards: [
    { icon: 'BadgeCheck', title: 'GSTIN Approved', text: 'in 2 working hours' },
    { icon: 'TrendingUp', title: '₹12,400 earned', text: 'Referral commission' },
  ],
  why_us: [
    { icon: 'ShieldCheck', title: 'Expert Professionals', text: 'CAs, CSs and legal experts with years of hands-on experience.' },
    { icon: 'IndianRupee', title: 'Transparent Pricing', text: 'Clear packages with no hidden charges — pay only for what you need.' },
    { icon: 'Clock', title: 'On-Time Delivery', text: 'Defined timelines and proactive reminders for every due date.' },
    { icon: 'Headphones', title: 'Dedicated Support', text: 'A single point of contact on call, email and WhatsApp.' },
  ],
  steps: [
    { icon: 'MessagesSquare', title: 'Free Consultation', text: 'Tell us about your business and we recommend the right structure and services.' },
    { icon: 'FileCheck2', title: 'Share Documents', text: 'Upload documents online — our team verifies and prepares all filings.' },
    { icon: 'Rocket', title: 'Filing & Follow-up', text: 'We file with the authorities and track the application until approval.' },
    { icon: 'CheckCircle2', title: 'Delivered', text: 'Receive your certificates and stay compliant with our reminders.' },
  ],
  promo_facts: [
    { icon: 'Timer', title: '7–10', text: 'working days' },
    { icon: 'FileCheck2', title: '100%', text: 'online process' },
    { icon: 'Wallet', title: '₹0', text: 'hidden fees' },
  ],
  // NOTE: sample testimonials, team and photos. Replace them in Admin → Website Content before going live.
  testimonials: [
    { name: 'Priya Deshmukh', role: 'Founder, Craftory Studio', photo: '/images/person-1.jpg', text: 'RegisterNow incorporated our Pvt Ltd company in just 8 days. Everything was handled online and the team kept us updated at every step.' },
    { name: 'Rahul Mehta', role: 'Chartered Accountant, Partner', photo: '/images/person-2.jpg', text: 'The white-label program lets me offer company registration to my clients under my own brand. Turnaround is fast and the portal is easy to use.' },
    { name: 'Sameer Khan', role: 'Owner, SK Traders', photo: '/images/person-3.jpg', text: 'GST registration and monthly returns are now completely hassle-free. Very responsive team and reasonable fees.' },
    { name: 'Kavita Rao', role: 'Co-founder, GreenLeaf Foods', photo: '/images/person-4.jpg', text: 'From FSSAI licence to trademark filing, RegisterNow handled everything for our food brand. Clear pricing and genuinely helpful experts.' },
  ],
  team: [
    { name: 'CA Anil Kulkarni', role: 'Founder & Managing Partner', photo: '/images/team-1.jpg' },
    { name: 'CS Neha Joshi', role: 'Head – Corporate Compliance', photo: '/images/team-2.jpg' },
    { name: 'Adv. Rohan Patil', role: 'Legal & IP Advisor', photo: '/images/team-3.jpg' },
    { name: 'Sneha Pawar', role: 'Partner Relations Manager', photo: '/images/team-4.jpg' },
  ],
};

/** The items of one section: saved ones, or the defaults if it was never saved. */
export function getList(content, key) {
  try {
    const list = JSON.parse(content?.[key]);
    if (Array.isArray(list)) return list.filter((x) => x && typeof x === 'object');
  } catch { /* not saved yet */ }
  return DEFAULT_LISTS[key] || [];
}

export const lines = (text) => String(text || '').split('\n').map((l) => l.trim()).filter(Boolean);
