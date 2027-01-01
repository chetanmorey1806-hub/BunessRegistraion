import { LayoutDashboard, UsersRound, UserPlus, ClipboardList, Inbox, LifeBuoy, Layers, FileEdit, BarChart3, Settings, Wallet, MessageSquareText, Newspaper, Contact, Images, CalendarClock, History } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import WalletPill from '../../components/WalletPill';
import { FollowUpBell } from '../../components/FollowUps';

const NAV = [
  { to: '/admin', label: 'Overview', short: 'Home', icon: LayoutDashboard, end: true },
  { to: '/admin/followups', label: 'Follow-ups', icon: CalendarClock },
  { to: '/admin/activity', label: 'Activity', icon: History },
  { to: '/admin/partners', label: 'Partner Applications', short: 'Partners', icon: UsersRound },
  { to: '/admin/leads', label: 'Referral Leads', short: 'Leads', icon: UserPlus },
  { to: '/admin/requests', label: 'White-Label Orders', short: 'Orders', icon: ClipboardList },
  { to: '/admin/enquiries', label: 'Website Enquiries', icon: Inbox },
  { to: '/admin/customers', label: 'Customers', icon: Contact },
  { to: '/admin/partner-enquiries', label: 'Partner Enquiries', icon: LifeBuoy },
  { group: 'WhatsApp', to: '/admin/whatsapp', label: 'WhatsApp Wallet', icon: Wallet },
  { to: '/admin/whatsapp-templates', label: 'WhatsApp Templates', icon: MessageSquareText },
  { group: 'Website', to: '/admin/services', label: 'Services', icon: Layers },
  { to: '/admin/articles', label: 'Articles', icon: Newspaper },
  { to: '/admin/content', label: 'Website Content', icon: FileEdit },
  { to: '/admin/images', label: 'Images', icon: Images },
  { group: 'More', to: '/admin/reports', label: 'Reports', icon: BarChart3 },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout() {
  return <DashboardLayout nav={NAV} title="Admin Dashboard" loginPath="/admin/login" headerExtra={<><FollowUpBell /><WalletPill /></>} />;
}
