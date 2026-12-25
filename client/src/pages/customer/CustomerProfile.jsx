import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { api, errMsg } from '../../lib/api';
import { useFetch } from '../../lib/useFetch';
import { PageHeader, PageLoader, Field, Spinner, PasswordInput } from '../../components/ui';
import { fmtDate } from '../../lib/utils';
import { useAuth } from '../../context/AuthContext';

export default function CustomerProfile() {
  const { data, setData, loading } = useFetch('/customer/profile');
  const { updateUser } = useAuth();
  const [form, setForm] = useState(null);
  const [pw, setPw] = useState({ current_password: '', new_password: '' });
  const [busy, setBusy] = useState('');

  useEffect(() => { if (data) setForm({ name: data.name || '', phone: data.phone || '', city: data.city || '' }); }, [data]);
  if (loading || !form) return <PageLoader />;
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setBusy('profile');
    try {
      const { data: r } = await api.put('/customer/profile', form);
      toast.success(r.message);
      setData(r.profile);
      updateUser({ name: r.profile.name });
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(''); }
  };
  const changePw = async (e) => {
    e.preventDefault();
    setBusy('pw');
    try {
      const { data: r } = await api.put('/customer/password', pw);
      toast.success(r.message);
      setPw({ current_password: '', new_password: '' });
      setData({ ...data, has_password: true });
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(''); }
  };

  return (
    <>
      <PageHeader title="My Profile" subtitle={`${data.email} · Member since ${fmtDate(data.created_at)}${data.signup_method === 'google' ? ' · Signed up with Google' : ''}`} />
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <form onSubmit={save} className="card space-y-4 p-6">
          <h2 className="font-bold">Your details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" required><input className="input" value={form.name} onChange={set('name')} required /></Field>
            <Field label="Mobile number"><input className="input" type="tel" value={form.phone} onChange={set('phone')} /></Field>
            <Field label="Email"><input className="input bg-slate-50" value={data.email} disabled /></Field>
            <Field label="City"><input className="input" value={form.city} onChange={set('city')} /></Field>
          </div>
          <button className="btn-primary" disabled={busy === 'profile'}>{busy === 'profile' && <Spinner />} Save changes</button>
        </form>
        <form onSubmit={changePw} className="card h-fit space-y-4 p-6">
          <h2 className="font-bold">{data.has_password ? 'Change password' : 'Set a password'}</h2>
          {!data.has_password && <p className="text-sm text-slate-500">You signed up with Google. Set a password to also log in with your email.</p>}
          {data.has_password && <Field label="Current password"><PasswordInput value={pw.current_password} onChange={(e) => setPw({ ...pw, current_password: e.target.value })} required autoComplete="current-password" /></Field>}
          <Field label="New password"><PasswordInput minLength={6} value={pw.new_password} onChange={(e) => setPw({ ...pw, new_password: e.target.value })} required autoComplete="new-password" /></Field>
          <button className="btn-outline w-full" disabled={busy === 'pw'}>{busy === 'pw' && <Spinner />} {data.has_password ? 'Update password' : 'Set password'}</button>
        </form>
      </div>
    </>
  );
}
