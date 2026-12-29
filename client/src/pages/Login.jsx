import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { safeNext } from '../lib/utils';
import toast from 'react-hot-toast';
import { LogIn, ShieldCheck, Handshake, UserRound, Mail, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../lib/api';
import { Seo, Spinner, Field, PasswordInput } from '../components/ui';
import GoogleSignIn from '../components/GoogleSignIn';

const TEXT = {
  admin: {
    icon: ShieldCheck, seo: 'Admin Login', eyebrow: 'RegisterNow Admin', title: 'Admin Dashboard', subtitle: 'Sign in to manage the website',
    side: 'Manage your website, partners & enquiries', sideText: 'Review applications, track leads and orders, and keep your website content up to date.',
    points: ['Partner approvals', 'Lead & commission tracking', 'Reports & CSV export'],
  },
  partner: {
    icon: Handshake, seo: 'Partner Login', eyebrow: 'RegisterNow Partners', title: 'Partner Portal', subtitle: 'Sign in to manage your leads and orders',
    side: 'Your business partner portal', sideText: 'Submit leads, place white-label orders, track status in real time and see every commission payout.',
    points: ['Live lead & order tracking', 'Secure document upload', 'Commission statements'],
  },
  customer: {
    icon: UserRound, seo: 'Customer Login', eyebrow: 'RegisterNow Customers', title: 'Customer Login', subtitle: 'Sign in to track your service requests',
    side: 'All your registrations in one place', sideText: 'Request a service, see its status any time and talk to your expert, without repeated calls.',
    points: ['Request any service in a click', 'Live status of every request', 'Free expert consultation'],
  },
};

export default function Login({ role }) {
  const { user, login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const isAdmin = role === 'admin';
  const isCustomer = role === 'customer';
  const [params] = useSearchParams();
  const next = safeNext(params.get('next'), role);
  const home = next || (isCustomer ? '/account' : `/${role}`);
  const T = TEXT[role];

  if (user?.role === role) return <Navigate to={home} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const u = await login(role, form.email, form.password);
      toast.success(`Welcome, ${u.name}!`);
      navigate(home);
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const google = async (credential) => {
    setBusy(true);
    try {
      const u = await loginWithGoogle(role, credential);
      toast.success(`Welcome, ${u.name}!`);
      navigate(home);
    } catch (err) {
      const d = err?.response?.data;
      if (!isAdmin && d?.notRegistered) {
        toast(d.message, { icon: '📝', duration: 5000 });
        navigate(`/partner/register?${new URLSearchParams({ email: d.email, name: d.name || '' })}`);
      } else {
        toast.error(errMsg(err));
      }
    } finally {
      setBusy(false);
    }
  };

  const Icon = T.icon;
  return (
    <>
      <Seo title={T.seo} />
      <section className="relative isolate flex min-h-[80vh] items-center overflow-hidden bg-navy py-10 md:py-16">
        <img src="/images/login-side.jpg" alt="" className="absolute inset-0 -z-10 h-full w-full animate-kenburns object-cover opacity-40" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-brand-950 via-brand-950/90 to-brand-900/70" />
        <div className="container-x grid max-w-5xl items-center gap-10 lg:grid-cols-2">
          <div className="stagger hidden text-white lg:block">
            <p className="text-sm font-semibold uppercase tracking-widest text-accent-400">{T.eyebrow}</p>
            <h2 className="mt-3 text-4xl font-extrabold leading-tight text-white">{T.side}</h2>
            <p className="mt-4 text-brand-100">{T.sideText}</p>
            <ul className="mt-6 space-y-3 text-sm text-brand-100">
              {T.points.map((t) => (
                <li key={t} className="flex items-center gap-2"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent-500 text-xs font-bold text-slate-900">✓</span>{t}</li>
              ))}
            </ul>
          </div>
          <form onSubmit={submit} className="card form-card mx-auto w-full max-w-md animate-fade-up space-y-5 p-6 shadow-2xl sm:p-8">
            <div className="text-center">
              <div className="animate-pop-in mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-600/30"><Icon className="h-7 w-7" /></div>
              <h1 className="text-2xl font-bold">{T.title}</h1>
              <p className="mt-1 text-sm text-slate-500">{T.subtitle}</p>
            </div>
            <Field label="Email" icon={Mail}><input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required autoComplete="email" placeholder="you@example.com" /></Field>
            <Field label="Password" icon={Lock}><PasswordInput value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required autoComplete="current-password" placeholder="Your password" /></Field>
            <p className="!mt-2 text-right text-sm"><Link to={`/${role}/forgot-password`} className="font-semibold text-brand-600 hover:underline">Forgot password?</Link></p>
            <button className="btn-primary field-in w-full py-3" disabled={busy}>{busy ? <Spinner /> : <LogIn className="h-4 w-4" />} Sign in</button>
            <GoogleSignIn onCredential={google} text={isCustomer ? 'continue_with' : 'signin_with'} />
            {role === 'partner' && (
              <p className="text-center text-sm text-slate-500">Not a partner yet? <Link to="/partner/register" className="font-semibold text-brand-600">Apply now</Link></p>
            )}
            {isCustomer && (
              <div className="space-y-2 text-center text-sm text-slate-500">
                <p>New to RegisterNow? <Link to={next ? `/customer/register?next=${encodeURIComponent(next)}` : '/customer/register'} className="font-semibold text-brand-600">Create an account</Link></p>
                <p className="text-xs">Are you a partner? <Link to="/partner/login" className="font-semibold text-slate-600 hover:text-brand-600">Partner login</Link></p>
              </div>
            )}
          </form>
        </div>
      </section>
    </>
  );
}
