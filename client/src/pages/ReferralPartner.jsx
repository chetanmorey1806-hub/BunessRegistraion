import { IndianRupee, LineChart, Wallet, Zap, Headphones, ShieldCheck, TrendingUp } from 'lucide-react';
import PartnerProgram from '../components/PartnerProgram';
import { inr } from '../lib/utils';

const BENEFITS = [
  { icon: IndianRupee, title: 'Attractive Commission', text: 'Earn up to 20% commission on the professional fee of every client you refer who converts.' },
  { icon: LineChart, title: 'Real-time Lead Tracking', text: 'Follow each referral from submission to conversion in your partner dashboard.' },
  { icon: Wallet, title: 'Timely Payouts', text: 'Commission is approved on conversion and paid monthly to your bank account or UPI.' },
  { icon: Zap, title: 'Zero Investment', text: 'No joining fee or targets. Just refer and earn — it is completely free to join.' },
  { icon: Headphones, title: 'Dedicated Manager', text: 'A partner relationship manager to support you and your referred clients.' },
  { icon: ShieldCheck, title: 'Trusted Service', text: 'Your clients are served by qualified CAs and CSs, protecting your reputation.' },
];

const STEPS = [
  { title: 'Apply online', text: 'Fill the referral partner application form in under 2 minutes.' },
  { title: 'Get approved', text: 'Our team verifies your details and activates your partner account.' },
  { title: 'Submit leads', text: 'Add client referrals from your dashboard — we take it from there.' },
  { title: 'Earn commission', text: 'Get paid for every lead that converts into a paid service.' },
];

const WHO = ['Chartered Accountants', 'Tax Consultants', 'Insurance & Loan Agents', 'Business Consultants', 'Lawyers & Advocates', 'Real Estate Agents', 'Bank DSAs', 'Freelancers & Influencers'];

const FAQS = [
  { q: 'Is there any fee to become a referral partner?', a: 'No. Joining the referral partnership program is completely free.' },
  { q: 'How much commission will I earn?', a: 'The default commission is 10% of the professional fee, and it goes up to 20% for high-performing partners. Your rate is shown in your dashboard.' },
  { q: 'When is the commission paid?', a: 'Commission becomes due once the client’s payment is received and the lead is marked converted. Payouts are processed monthly.' },
  { q: 'How do I track my referrals?', a: 'Every lead you submit appears in your partner dashboard with its current status — submitted, contacted, in progress, converted or rejected.' },
];

export default function ReferralPartner() {
  const example = [
    ['Private Limited Company', 6999], ['GST Return Filing (yearly)', 17988], ['Trademark Registration', 4999],
  ];
  return (
    <PartnerProgram
      type="referral"
      seo={{ title: 'Referral Partnership Program', description: 'Refer clients for company registration, GST and compliance services and earn up to 20% commission with the RegisterNow Referral Partner Program.', path: '/referral-partner' }}
      hero={{ eyebrow: 'Referral Partnership', title: 'Refer clients. Earn commission. It’s that simple.', subtitle: 'Join the RegisterNow Referral Partner network and earn on every business you refer for registration, tax or compliance services.', crumbs: [{ label: 'Referral Partnership' }], image: '/images/referral.jpg' }}
      benefits={BENEFITS}
      steps={STEPS}
      whoFor={WHO}
      ctaImage="/images/banner-workspace.jpg"
      showcase={{
        image: '/images/gallery-3.jpg', alt: 'Business owners discussing a referral',
        eyebrow: 'Your network = your income', title: 'Turn every business contact into a steady income',
        text: 'Every shop owner, startup founder or freelancer you know needs registrations, GST and filings. Introduce them to RegisterNow — we serve them professionally and you earn on every conversion.',
        points: ['Submit a lead in 30 seconds from your phone', 'Track every lead live in your dashboard', 'Commission credited monthly to bank / UPI'],
        badgeIcon: TrendingUp, badge: 'Up to 20%', badgeText: 'commission per client',
      }}
      faqs={FAQS}
      highlight={
        <section className="pb-16 md:pb-24">
          <div className="container-x">
            <div className="card grid gap-8 p-8 md:grid-cols-2 md:p-10">
              <div>
                <h2 className="text-2xl font-extrabold">See how much you can earn</h2>
                <p className="mt-2 text-slate-500">Example earnings at a 10% commission rate. Refer more clients and unlock higher rates.</p>
              </div>
              <ul className="divide-y divide-slate-100">
                {example.map(([name, fee]) => (
                  <li key={name} className="flex items-center justify-between py-3 text-sm">
                    <span>{name} <span className="text-slate-400">· fee {inr(fee)}</span></span>
                    <b className="text-emerald-600">+{inr(fee * 0.1)}</b>
                  </li>
                ))}
                <li className="flex items-center justify-between py-3 font-semibold">
                  <span>10 referrals / month</span><span className="text-xl text-emerald-600">≈ {inr(10 * 1000)}+</span>
                </li>
              </ul>
            </div>
          </div>
        </section>
      }
    />
  );
}
