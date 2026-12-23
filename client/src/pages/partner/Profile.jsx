import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { api, errMsg } from '../../lib/api';
import { useFetch } from '../../lib/useFetch';
import { PageHeader, PageLoader, Field, Spinner, StatusBadge } from '../../components/ui';

const FIELDS = ['name', 'phone', 'company', 'profession', 'city', 'state', 'address', 'gst_number', 'pan_number', 'bank_name', 'account_number', 'ifsc', 'upi_id'];

export default function Profile() {
  const { data, loading } = useFetch('/partner/profile');
  const [form, setForm] = useState(null);
  const [pw, setPw] = useState({ current_password: '', new_password: '' });
  const [busy, setBusy] = useState('');

  useEffect(() => { if (data) setForm(Object.fromEntries(FIELDS.map((k) => [k, data[k] || '']))); }, [data]);
  if (loading || !form) return <PageLoader />;
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setBusy('profile');
    try { const { data: r } = await api.put('/partner/profile', form); toast.success(r.message); } catch (err) { toast.error(errMsg(err)); } finally { setBusy(''); }
  };
  const changePw = async (e) => {
    e.preventDefault();
    setBusy('pw');
    try { const { data: r } = await api.put('/partner/password', pw); toast.success(r.message); setPw({ current_password: '', new_password: '' }); } catch (err) { toast.error(errMsg(err)); } finally { setBusy(''); }
  };

  return (
    <>
      <PageHeader title="Profile & Bank Details" subtitle={<span className="flex items-center gap-2">{data.email} · <StatusBadge status={data.type} /> {data.type === 'referral' && <>· Commission {data.commission_rate}%</>}</span>} />
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <form onSubmit={save} className="card space-y-6 p-6">
          <div>
            <h2 className="mb-4 font-bold">Personal & business details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name" required><input className="input" value={form.name} onChange={set('name')} required /></Field>
              <Field label="Phone" required><input className="input" value={form.phone} onChange={set('phone')} required /></Field>
              <Field label="Firm / company"><input className="input" value={form.company} onChange={set('company')} /></Field>
              <Field label="Profession"><input className="input" value={form.profession} onChange={set('profession')} /></Field>
              <Field label="City"><input className="input" value={form.city} onChange={set('city')} /></Field>
              <Field label="State"><input className="input" value={form.state} onChange={set('state')} /></Field>
              <Field label="PAN"><input className="input uppercase" value={form.pan_number} onChange={set('pan_number')} /></Field>
              <Field label="GSTIN"><input className="input uppercase" value={form.gst_number} onChange={set('gst_number')} /></Field>
              <Field label="Address" className="sm:col-span-2"><input className="input" value={form.address} onChange={set('address')} /></Field>
            </div>
          </div>
          <div>
            <h2 className="mb-1 font-bold">Payout details</h2>
            <p className="mb-4 text-sm text-slate-500">Used for commission payouts.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Bank name"><input className="input" value={form.bank_name} onChange={set('bank_name')} /></Field>
              <Field label="Account number"><input className="input" value={form.account_number} onChange={set('account_number')} /></Field>
              <Field label="IFSC"><input className="input uppercase" value={form.ifsc} onChange={set('ifsc')} /></Field>
              <Field label="UPI ID"><input className="input" value={form.upi_id} onChange={set('upi_id')} /></Field>
            </div>
          </div>
          <button className="btn-primary" disabled={busy === 'profile'}>{busy === 'profile' && <Spinner />} Save changes</button>
        </form>
        <form onSubmit={changePw} className="card h-fit space-y-4 p-6">
          <h2 className="font-bold">Change password</h2>
          <Field label="Current password"><input className="input" type="password" value={pw.current_password} onChange={(e) => setPw({ ...pw, current_password: e.target.value })} required /></Field>
          <Field label="New password"><input className="input" type="password" minLength={6} value={pw.new_password} onChange={(e) => setPw({ ...pw, new_password: e.target.value })} required /></Field>
          <button className="btn-outline w-full" disabled={busy === 'pw'}>{busy === 'pw' && <Spinner />} Update password</button>
        </form>
      </div>
    </>
  );
}
