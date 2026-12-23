import { LayoutDashboard, UsersRound, UserPlus, ClipboardList, Inbox, LifeBuoy, Layers, FileEdit, BarChart3, Settings } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';

const NAV = [
  { to: '/admin', label: 'Overview', short: 'Home', icon: LayoutDashboard, end: true },
  { to: '/admin/partners', label: 'Partner Applications', short: 'Partners', icon: UsersRound },
  { to: '/admin/leads', label: 'Referral Leads', short: 'Leads', icon: UserPlus },
  { to: '/admin/requests', label: 'White-Label Orders', short: 'Orders', icon: ClipboardList },
  { to: '/admin/enquiries', label: 'Website Enquiries', icon: Inbox },
  { to: '/admin/partner-enquiries', label: 'Partner Enquiries', icon: LifeBuoy },
  { to: '/admin/services', label: 'Services', icon: Layers },
  { to: '/admin/content', label: 'Website Content', icon: FileEdit },
  { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout() {
  return <DashboardLayout nav={NAV} title="Admin Dashboard" loginPath="/admin/login" />;
}
