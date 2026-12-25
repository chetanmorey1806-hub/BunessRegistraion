import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, KeyRound, Mail, Send } from 'lucide-react';
import { api, errMsg } from '../lib/api';
import { Field, Spinner, SuccessTick } from '../components/ui';
import AuthCard from '../components/AuthCard';

export default function ForgotPassword({ role }) {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try { setSent((await api.post('/auth/forgot-password', { role, email })).data.message); } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <AuthCard icon={KeyRound} title="Forgot password?" subtitle={sent ? '' : `Enter the email of your ${role} account. We will send you a link to set a new password.`}>
      {sent ? (
        <div className="space-y-4 text-center">
          <SuccessTick />
          <p className="text-sm text-slate-600">{sent}</p>
          <p className="text-xs text-slate-500">Can’t find it? Check your spam folder.</p>
          <button type="button" onClick={() => setSent('')} className="text-sm font-semibold text-brand-600 hover:underline">Try another email</button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          <Field label="Email" icon={Mail}><input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" placeholder="you@example.com" /></Field>
          <button className="btn-primary w-full py-3" disabled={busy}>{busy ? <Spinner /> : <Send className="h-4 w-4" />} Send reset link</button>
        </form>
      )}
      <Link to={`/${role}/login`} className="flex items-center justify-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-brand-600"><ArrowLeft className="h-4 w-4" /> Back to login</Link>
    </AuthCard>
  );
}
