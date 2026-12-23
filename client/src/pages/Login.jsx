import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { LogIn, ShieldCheck, Handshake } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../lib/api';
import { Seo, Spinner, Field } from '../components/ui';

export default function Login({ role }) {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const isAdmin = role === 'admin';

  if (user?.role === role) return <Navigate to={`/${role}`} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const u = await login(role, form.email, form.password);
      toast.success(`Welcome, ${u.name}!`);
      navigate(`/${role}`);
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const Icon = isAdmin ? ShieldCheck : Handshake;
  return (
    <>
      <Seo title={isAdmin ? 'Admin Login' : 'Partner Login'} />
      <section className="relative isolate flex min-h-[80vh] items-center overflow-hidden bg-brand-950 py-10 md:py-16">
        <img src="/images/login-side.jpg" alt="" className="absolute inset-0 -z-10 h-full w-full animate-kenburns object-cover opacity-40" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-brand-950 via-brand-950/90 to-brand-900/70" />
        <div className="container-x grid max-w-5xl items-center gap-10 lg:grid-cols-2">
          <div className="stagger hidden text-white lg:block">
            <p className="text-sm font-semibold uppercase tracking-widest text-accent-400">{isAdmin ? 'RegisterNow Admin' : 'RegisterNow Partners'}</p>
            <h2 className="mt-3 text-4xl font-extrabold leading-tight text-white">{isAdmin ? 'Manage your website, partners & enquiries' : 'Your business partner portal'}</h2>
            <p className="mt-4 text-brand-100">{isAdmin ? 'Review applications, track leads and orders, and keep your website content up to date.' : 'Submit leads, place white-label orders, track status in real time and see every commission payout.'}</p>
            <ul className="mt-6 space-y-3 text-sm text-brand-100">
              {(isAdmin ? ['Partner approvals', 'Lead & commission tracking', 'Reports & CSV export'] : ['Live lead & order tracking', 'Secure document upload', 'Commission statements']).map((t) => (
                <li key={t} className="flex items-center gap-2"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent-500 text-xs font-bold text-slate-900">✓</span>{t}</li>
              ))}
            </ul>
          </div>
          <form onSubmit={submit} className="card mx-auto w-full max-w-md animate-fade-up space-y-5 p-6 shadow-2xl sm:p-8">
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600"><Icon className="h-7 w-7" /></div>
              <h1 className="text-2xl font-bold">{isAdmin ? 'Admin Dashboard' : 'Partner Portal'}</h1>
              <p className="mt-1 text-sm text-slate-500">{isAdmin ? 'Sign in to manage the website' : 'Sign in to manage your leads and orders'}</p>
            </div>
            <Field label="Email"><input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required autoComplete="email" /></Field>
            <Field label="Password"><input className="input" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required autoComplete="current-password" /></Field>
            <button className="btn-primary w-full py-3" disabled={busy}>{busy ? <Spinner /> : <LogIn className="h-4 w-4" />} Sign in</button>
            {!isAdmin && (
              <p className="text-center text-sm text-slate-500">Not a partner yet? <Link to="/partner/register" className="font-semibold text-brand-600">Apply now</Link></p>
            )}
          </form>
        </div>
      </section>
    </>
  );
}
