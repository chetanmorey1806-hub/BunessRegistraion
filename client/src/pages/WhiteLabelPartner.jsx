import { Palette, Tags, LayoutDashboard, UploadCloud, Users, Truck, BadgeCheck } from 'lucide-react';
import PartnerProgram from '../components/PartnerProgram';

const BENEFITS = [
  { icon: Palette, title: 'Your Brand, Our Backend', text: 'Deliver services to your clients under your own firm name — we stay invisible.' },
  { icon: Tags, title: 'Special B2B Pricing', text: 'Get partner pricing on all services and set your own margins for your clients.' },
  { icon: LayoutDashboard, title: 'Partner Portal', text: 'Place orders, manage clients and track every order status from one dashboard.' },
  { icon: UploadCloud, title: 'Secure Document Upload', text: 'Upload client documents securely and download completed certificates online.' },
  { icon: Users, title: 'Client Management', text: 'Keep all your client records and their service history in one place.' },
  { icon: Truck, title: 'Fast Turnaround', text: 'A dedicated processing team with defined timelines for every service.' },
];

const STEPS = [
  { title: 'Apply as white-label partner', text: 'Share your firm details and areas of practice.' },
  { title: 'Onboarding & pricing', text: 'We approve your account and share your B2B price list.' },
  { title: 'Submit service requests', text: 'Add a client, choose the service and upload documents in the portal.' },
  { title: 'We deliver, you shine', text: 'Track progress and download deliverables to share with your client.' },
];

const WHO = ['CA & CS firms', 'Tax practitioners', 'Accounting firms', 'Legal firms', 'Business consultancies', 'Startup incubators', 'Co-working spaces', 'Digital service agencies'];

const FAQS = [
  { q: 'Will my clients know RegisterNow is doing the work?', a: 'No. All communication with your client is handled by you. We work purely as your backend processing team.' },
  { q: 'How do I place an order?', a: 'Log in to the partner portal, add your client, create a service request and upload the required documents. You get an order number to track it.' },
  { q: 'How will I know the status of my orders?', a: 'Each order moves through clear stages — received, documents pending, in progress, submitted to government, completed — and you get email updates at every stage.' },
  { q: 'Is my clients’ data secure?', a: 'Yes. Documents are stored securely and can only be accessed by you and our authorised processing team.' },
];

export default function WhiteLabelPartner() {
  return (
    <PartnerProgram
      type="whitelabel"
      seo={{ title: 'White-Label Partnership Program', description: 'Offer company registration, GST, tax and compliance services under your own brand with the RegisterNow White-Label Partner Program.', path: '/white-label-partner' }}
      hero={{ eyebrow: 'White-Label Partnership', title: 'Offer 30+ services under your own brand', subtitle: 'Expand your practice without hiring. We handle the processing — you own the client relationship and the profits.', crumbs: [{ label: 'White-Label Partnership' }], image: '/images/whitelabel.jpg' }}
      benefits={BENEFITS}
      steps={STEPS}
      whoFor={WHO}
      showcase={{
        image: '/images/banner-analytics.jpg', alt: 'Partner portal dashboard on a laptop',
        eyebrow: 'Your brand, our backend', title: 'Grow your practice without hiring more staff',
        text: 'Place orders for your clients from the white-label portal, upload their documents, and download finished certificates — while your clients only ever see your brand.',
        points: ['30+ services at special B2B prices', 'Order tracking from received to completed', 'Secure document upload & download'],
        badgeIcon: BadgeCheck, badge: 'Order completed', badgeText: 'RN-WL-00128 · GST Registration',
      }}
      faqs={FAQS}
    />
  );
}
