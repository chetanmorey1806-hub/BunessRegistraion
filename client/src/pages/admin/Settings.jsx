import { useState } from 'react';
import toast from 'react-hot-toast';
import { api, errMsg } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { PageHeader, Field, Spinner } from '../../components/ui';

export default function Settings() {
  const { user } = useAuth();
  const [pw, setPw] = useState({ current_password: '', new_password: '', confirm: '' });
  const [busy, setBusy] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    if (pw.new_password !== pw.confirm) return toast.error('Passwords do not match.');
    setBusy(true);
    try {
      const { data } = await api.put('/auth/admin/password', { current_password: pw.current_password, new_password: pw.new_password });
      toast.success(data.message);
      setPw({ current_password: '', new_password: '', confirm: '' });
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="Settings" subtitle={`Signed in as ${user.email}`} />
      <form onSubmit={save} className="card max-w-md space-y-4 p-6">
        <h2 className="font-bold">Change admin password</h2>
        <Field label="Current password"><input className="input" type="password" value={pw.current_password} onChange={(e) => setPw({ ...pw, current_password: e.target.value })} required /></Field>
        <Field label="New password"><input className="input" type="password" minLength={6} value={pw.new_password} onChange={(e) => setPw({ ...pw, new_password: e.target.value })} required /></Field>
        <Field label="Confirm new password"><input className="input" type="password" minLength={6} value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} required /></Field>
        <button className="btn-primary" disabled={busy}>{busy && <Spinner />} Update password</button>
      </form>
    </>
  );
}
