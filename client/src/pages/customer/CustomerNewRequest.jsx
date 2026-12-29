import { useNavigate, useSearchParams } from 'react-router-dom';
import { ShieldCheck, PhoneCall, Clock3 } from 'lucide-react';
import { useFetch } from '../../lib/useFetch';
import { PageHeader, PageLoader } from '../../components/ui';
import NewRequestForm from './NewRequestForm';

export default function CustomerNewRequest() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { data, loading } = useFetch('/customer/profile');
  if (loading || !data) return <PageLoader />;
  return (
    <>
      <PageHeader title="Request a Service" subtitle="Tell us what you need. An expert will call you to explain the process, documents and fees." />
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="card form-card p-6"><NewRequestForm needPhone={!data.phone} initialService={params.get('service') || ''} initialMessage={params.get('note') || ''} onDone={(r) => navigate(`/account/requests/${r.id}`)} /></div>
        <ul className="card h-fit space-y-4 p-6 text-sm">
          {[[PhoneCall, 'Expert call', 'We call you within a few working hours.'], [ShieldCheck, 'Clear pricing', 'No hidden charges. You approve the fee first.'], [Clock3, 'Live status', 'Follow every step in My Requests.']].map(([Icon, t, d]) => (
            <li key={t} className="flex gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><Icon className="h-4.5 w-4.5" /></span><span><span className="block font-semibold text-slate-900">{t}</span><span className="text-slate-500">{d}</span></span></li>
          ))}
        </ul>
      </div>
    </>
  );
}
