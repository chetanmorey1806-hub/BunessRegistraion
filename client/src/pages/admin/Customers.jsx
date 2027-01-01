import { useState } from 'react';
import toast from 'react-hot-toast';
import { Download } from 'lucide-react';
import { api, errMsg } from '../../lib/api';
import { useFetch } from '../../lib/useFetch';
import { PageHeader, PageLoader, Empty, StatCard } from '../../components/ui';
import Filters from '../../components/Filters';
import WhatsAppSend from '../../components/WhatsAppSend';
import { fmtDate, fmtDateTime, downloadCSV } from '../../lib/utils';
import { UsersRound, UserPlus, ClipboardList } from 'lucide-react';
import { HistoryButton } from '../../components/FollowUps';

export default function Customers() {
  const [search, setSearch] = useState('');
  const { data, loading, reload } = useFetch('/admin/customers', { search }, []);

  const toggle = async (c) => {
    if (c.is_active && !confirm(`Disable ${c.name}'s account? They will not be able to log in.`)) return;
    try { const { data: r } = await api.patch(`/admin/customers/${c.id}`, { is_active: !c.is_active }); toast.success(r.message); reload(); } catch (err) { toast.error(errMsg(err)); }
  };
  const monthAgo = Date.now() - 30 * 864e5;
  const recent = data.filter((c) => new Date(String(c.created_at).replace(' ', 'T')).getTime() > monthAgo).length;

  return (
    <>
      <PageHeader title="Customers" subtitle="People who created an account on the website." actions={
        <button className="btn-outline" onClick={() => downloadCSV('customers.csv', data, [['name', 'Name'], ['email', 'Email'], ['phone', 'Phone'], ['city', 'City'], ['signup_method', 'Signed up with'], ['requests', 'Requests'], ['created_at', 'Joined'], ['last_login_at', 'Last login']])}><Download className="h-4 w-4" /> Export CSV</button>
      } />
      <div className="stagger mb-6 grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3">
        <StatCard icon={UsersRound} label="Total customers" value={data.length} />
        <StatCard icon={UserPlus} label="Joined in last 30 days" value={recent} tone="green" />
        <StatCard icon={ClipboardList} label="Service requests" value={data.reduce((s, c) => s + c.requests, 0)} tone="violet" />
      </div>
      <Filters search={search} onSearch={setSearch} />
      {loading ? <PageLoader /> : data.length ? (
        <div className="table-wrap"><table className="table">
          <thead><tr><th>Customer</th><th>Phone</th><th>City</th><th>Requests</th><th>Joined</th><th>Last login</th><th>Account</th><th /></tr></thead>
          <tbody>{data.map((c) => (
            <tr key={c.id}>
              <td>
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">{c.name[0]?.toUpperCase()}</div>
                  <div className="min-w-0"><p className="font-medium text-slate-900">{c.name}</p><p className="truncate text-xs text-slate-400">{c.email}{c.signup_method === 'google' ? ' · Google' : ''}</p></div>
                </div>
              </td>
              <td>{c.phone || '—'}</td>
              <td>{c.city || '—'}</td>
              <td>{c.requests}</td>
              <td className="whitespace-nowrap">{fmtDate(c.created_at)}</td>
              <td className="whitespace-nowrap">{c.last_login_at ? fmtDateTime(c.last_login_at) : '—'}</td>
              <td><button onClick={() => toggle(c)} className={`badge cursor-pointer ${c.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`} title="Click to change">{c.is_active ? 'Active' : 'Disabled'}</button></td>
              <td className="whitespace-nowrap text-right"><HistoryButton type="customer" id={c.id} label={c.name} />{c.phone && <WhatsAppSend to={c.phone} name={c.name} partyType="customer" partyId={c.id} purpose="general" />}</td>
            </tr>
          ))}</tbody>
        </table></div>
      ) : <Empty title="No customers yet" text={search ? 'No customer matches your search.' : 'Customers appear here when they create an account on the website.'} />}
    </>
  );
}
