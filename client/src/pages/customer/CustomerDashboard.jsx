import { Link } from 'react-router-dom';
import { ClipboardList, Clock3, CheckCircle2, FilePlus2, ArrowRight, Newspaper, PhoneCall } from 'lucide-react';
import { useFetch } from '../../lib/useFetch';
import { useAuth } from '../../context/AuthContext';
import { useSite, whatsappLink } from '../../context/SiteContext';
import { PageLoader, StatCard, Empty } from '../../components/ui';
import { RequestCard } from './shared';

export default function CustomerDashboard() {
  const { user } = useAuth();
  const { content } = useSite();
  const { data, loading } = useFetch('/customer/requests', null, []);
  if (loading) return <PageLoader />;
  const open = data.filter((r) => r.status !== 'closed').length;
  const working = data.filter((r) => r.status === 'converted').length;
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="space-y-6">
      <div className="relative isolate overflow-hidden rounded-3xl bg-navy p-6 text-white sm:p-8">
        <img src="/images/banner-city.jpg" alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-20" />
        <p className="text-sm text-brand-200">{greet},</p>
        <h1 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">{user?.name} 👋</h1>
        <p className="mt-2 max-w-xl text-brand-100">Request a service and follow its progress here. Our experts usually call within a few working hours.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link to="/account/new" className="btn-accent"><FilePlus2 className="h-4 w-4" /> Request a service</Link>
          <a href={`tel:${content.phone}`} className="btn bg-white/10 text-white hover:bg-white/20"><PhoneCall className="h-4 w-4" /> Call us</a>
        </div>
      </div>

      <div className="stagger grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3">
        <StatCard icon={ClipboardList} label="Total requests" value={data.length} />
        <StatCard icon={Clock3} label="Open" value={open} tone="amber" />
        <StatCard icon={CheckCircle2} label="Work in progress" value={working} tone="green" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-bold">Recent requests</h2>
            {data.length > 3 && <Link to="/account/requests" className="flex items-center gap-1 text-sm font-semibold text-brand-600">View all <ArrowRight className="h-4 w-4" /></Link>}
          </div>
          {data.length ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">{data.slice(0, 4).map((r) => <RequestCard key={r.id} r={r} />)}</div>
          ) : (
            <Empty title="No requests yet" text="Tell us what you need and an expert will call you." action={<Link to="/account/new" className="btn-primary"><FilePlus2 className="h-4 w-4" /> Request a service</Link>} />
          )}
        </div>
        <div className="space-y-4">
          <a href={whatsappLink(content.whatsapp, `Hi, I am ${user?.name} (${user?.email}). I need help with my request.`)} target="_blank" rel="noreferrer" className="card card-hover flex items-center gap-4 p-5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#25D366] text-white">💬</span>
            <span><span className="block font-bold text-slate-900">Chat on WhatsApp</span><span className="text-sm text-slate-500">Quick answers from our team</span></span>
          </a>
          <Link to="/articles" className="card card-hover flex items-center gap-4 p-5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><Newspaper className="h-5 w-5" /></span>
            <span><span className="block font-bold text-slate-900">Read our guides</span><span className="text-sm text-slate-500">GST, ITR, company registration…</span></span>
          </Link>
        </div>
      </div>
    </div>
  );
}
