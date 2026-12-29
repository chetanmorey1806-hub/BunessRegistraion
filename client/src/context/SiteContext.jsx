import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api';

/** Built-in copy of the service list, used only when the API can't be reached. */
export const fallbackServices = () => import('../data/services.json').then((m) => m.default).catch(() => []);

// Fallback values so the site renders even before the API responds.
const DEFAULT_CONTENT = {
  hero_title: 'Start. Register. Manage. Grow. — Everything Your Business Needs, All in One Place.',
  hero_subtitle: 'Company registration, GST, income tax and compliance services handled end-to-end by experienced professionals. Fast, transparent and 100% online.',
  phone: '+91 98765 43210',
  whatsapp: '919876543210',
  email: 'info@registernow.in',
  address: 'Office No. 12, Business Hub, FC Road, Pune, Maharashtra 411004',
  office_hours: 'Mon – Sat: 10:00 AM – 7:00 PM',
  map_query: 'FC Road, Pune, Maharashtra',
  about_text: 'RegisterNow is a team of Chartered Accountants, Company Secretaries and legal professionals helping entrepreneurs, startups and MSMEs launch and run compliant businesses.',
  stat_clients: '5000+', stat_services: '30+', stat_partners: '250+', stat_cities: '120+',
  hero_rotating: 'Private Limited Company\nGST Registration\nTrademark\nLLP\nIncome Tax Return\nFSSAI License',
  promo_badge: 'Startup offer', promo_title: 'Launch your', promo_highlight: 'startup in 7 days',
  promo_text: 'Private Limited Company registration with DSC, DIN, PAN, TAN and bank account support — everything a new company needs to start trading.',
  promo_price: '₹6,999', promo_button: 'Start now', promo_link: '/services/private-limited-company',
  cta_title: 'Ready to start your business journey?', cta_text: 'Talk to an expert today — the first consultation is free.',
  facebook: '#', instagram: '#', linkedin: '#',
};

const SiteContext = createContext({ content: DEFAULT_CONTENT, services: [], loading: true, reload: () => {} });

export function SiteProvider({ children }) {
  const [content, setContent] = useState(DEFAULT_CONTENT);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const [c, s] = await Promise.allSettled([api.get('/content'), api.get('/services')]);
    if (c.status === 'fulfilled' && c.value.data && typeof c.value.data === 'object') setContent({ ...DEFAULT_CONTENT, ...c.value.data });
    if (s.status === 'fulfilled' && Array.isArray(s.value.data)) setServices(s.value.data);
    else setServices(await fallbackServices()); // API unreachable (e.g. site hosted without the server)
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  return <SiteContext.Provider value={{ content, services, loading, reload: load }}>{children}</SiteContext.Provider>;
}

export const useSite = () => useContext(SiteContext);

export const whatsappLink = (number, text = 'Hi RegisterNow, I would like to know more about your services.') =>
  `https://wa.me/${String(number || '').replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
