import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { KeyRound, Lock } from 'lucide-react';
import { api, errMsg } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { Field, PasswordInput, Spinner } from '../components/ui';
import AuthCard from '../components/AuthCard';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const role = ['customer', 'partner', 'admin'].includes(params.get('role')) ? params.get('role') : 'customer';
  const [token] = useState(() => window.location.hash.slice(1));
  const [form, setForm] = useState({ password: '', confirm: '' });
  const [error, setError] = useState(token ? '' : 'This reset link is not complete. Please request a new one.');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) { setError('Both passwords must be the same.'); return; }
    setBusy(true);
    setError('');
    try {
      const { data } = await api.post('/auth/reset-password', { role, token, new_password: form.password });
      logout();
      toast.success(data.message);
      navigate(`/${role}/login`, { replace: true });
    } catch (err) { setError(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <AuthCard icon={KeyRound} title="Set a new password" subtitle={`For your RegisterNow ${role} account`}>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-center text-sm font-medium text-red-700">{error}</p>}
      {token && (
        <form onSubmit={submit} className="space-y-5">
          <Field label="New password" icon={Lock}><PasswordInput minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required autoComplete="new-password" placeholder="At least 6 characters" /></Field>
          <Field label="Confirm password" icon={Lock}><PasswordInput minLength={6} value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} required autoComplete="new-password" placeholder="Type it again" /></Field>
          <button className="btn-primary w-full py-3" disabled={busy}>{busy && <Spinner />} Change password</button>
        </form>
      )}
      <Link to={`/${role}/forgot-password`} className="block text-center text-sm font-semibold text-brand-600 hover:underline">Request a new link</Link>
    </AuthCard>
  );
}
