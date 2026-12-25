import { LayoutDashboard, UserPlus, Wallet, Users, ClipboardList, LifeBuoy, UserCog } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../context/AuthContext';

export default function PartnerLayout() {
  const { user } = useAuth();
  const nav = [
    { to: '/partner', label: 'Dashboard', short: 'Home', icon: LayoutDashboard, end: true },
    ...(user?.type === 'referral'
      ? [
          { to: '/partner/leads', label: 'My Referral Leads', short: 'Leads', icon: UserPlus },
          { to: '/partner/commissions', label: 'Commissions', short: 'Earnings', icon: Wallet },
        ]
      : [
          { to: '/partner/requests', label: 'Service Orders', short: 'Orders', icon: ClipboardList },
          { to: '/partner/clients', label: 'My Clients', short: 'Clients', icon: Users },
        ]),
    { to: '/partner/support', label: 'Support & Enquiries', short: 'Support', icon: LifeBuoy },
    { to: '/partner/profile', label: 'Profile & Bank', icon: UserCog },
  ];
  return <DashboardLayout nav={nav} title={user?.program === 'coworking' ? 'Co-Working Partner Portal' : user?.type === 'referral' ? 'Referral Partner Portal' : 'White-Label Partner Portal'} loginPath="/partner/login" />;
}
