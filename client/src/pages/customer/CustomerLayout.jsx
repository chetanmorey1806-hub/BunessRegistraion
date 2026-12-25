import { LayoutDashboard, ClipboardList, UserCog, FilePlus2 } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';

const NAV = [
  { to: '/account', label: 'Dashboard', short: 'Home', icon: LayoutDashboard, end: true },
  { to: '/account/new', label: 'Request a Service', short: 'New', icon: FilePlus2 },
  { to: '/account/requests', label: 'My Requests', short: 'Requests', icon: ClipboardList },
  { to: '/account/profile', label: 'My Profile', short: 'Profile', icon: UserCog },
];

export default function CustomerLayout() {
  return <DashboardLayout nav={NAV} title="My Account" loginPath="/customer/login" />;
}
