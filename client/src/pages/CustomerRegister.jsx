import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { safeNext } from '../lib/utils';
import toast from 'react-hot-toast';
import { UserPlus, CheckCircle2, User, Phone, MapPin, Mail, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../lib/api';
import { Seo, Spinner, Field, PasswordInput } from '../components/ui';
import GoogleSignIn from '../components/GoogleSignIn';

const PERKS = ['Request any service in a click', 'Track the status of every request', 'Free consultation with an expert', 'All your details saved, no repeat forms'];

export function PasswordStrength({ value }) {
  if (!value) return null;
  const score = [value.length >= 6, value.length >= 10, /[A-Z]/.test(value) && /[a-z]/.test(value), /\d/.test(value) && /[^A-Za-z0-9]/.test(value)].filter(Boolean).length;
  const [label, color] = [['Too short', 'bg-red-500'], ['Weak', 'bg-orange-500'], ['Fair', 'bg-amber-500'], ['Good', 'bg-lime-500'], ['Strong', 'bg-emerald-500']][value.length < 6 ? 0 : score];
  return (
    <span className="flex items-center gap-2">
      <span className="flex flex-1 gap-1">{[1, 2, 3, 4].map((i) => <span key={i} className={`h-1 flex-1 rounded-full transition-all duration-500 ${i <= (value.length < 6 ? 1 : score) ? color : 'bg-slate-200'}`} />)}</span>
      <span className="w-14 text-right font-semibold notranslate" translate="no">{label}</span>
    </span>
  );
}

export default function CustomerRegister() {
  const { user, register, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', city: '', password: '' });
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const [params] = useSearchParams();
  const next = safeNext(params.get('next'), 'customer') || '/account';
  if (user?.role === 'customer') return <Navigate to={next} replace />;

  const done = (u) => { toast.success(`Welcome, ${u.name}!`); navigate(next); };

  const submit = async (e) => {
    e.preventDefault();
    if (!agree) return toast.error('Please accept the terms to continue.');
    setBusy(true);
    try { done(await register(form)); } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  const google = async (credential) => {
    setBusy(true);
    try { done(await loginWithGoogle('customer', credential)); } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <>
      <Seo title="Create Account" description="Create a free RegisterNow account to request services and track their status online." path="/customer/register" />
      <section className="relative isolate flex min-h-[80vh] items-center overflow-hidden bg-navy py-10 md:py-16">
        <img src="/images/register-side.jpg" alt="" className="absolute inset-0 -z-10 h-full w-full animate-kenburns object-cover opacity-40" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-brand-950 via-brand-950/90 to-brand-900/70" />
        <div className="container-x grid max-w-5xl items-center gap-10 lg:grid-cols-2">
          <div className="stagger hidden text-white lg:block">
            <p className="text-sm font-semibold uppercase tracking-widest text-accent-400">Free customer account</p>
            <h2 className="mt-3 text-4xl font-extrabold leading-tight text-white">Start your business journey with RegisterNow</h2>
            <p className="mt-4 text-brand-100">One account for all your registrations, tax filings and compliance work.</p>
            <ul className="mt-6 space-y-3 text-sm text-brand-100">
              {PERKS.map((t) => <li key={t} className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-accent-400" />{t}</li>)}
            </ul>
          </div>
          <form onSubmit={submit} className="card form-card mx-auto w-full max-w-md animate-fade-up space-y-4 p-6 shadow-2xl sm:p-8">
            <div className="text-center">
              <div className="animate-pop-in mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-400 to-accent-600 text-slate-900 shadow-lg shadow-accent-500/30"><UserPlus className="h-7 w-7" /></div>
              <h1 className="text-2xl font-bold">Create your account</h1>
              <p className="mt-1 text-sm text-slate-500">It takes less than a minute</p>
            </div>
            <GoogleSignIn onCredential={google} text="signup_with" divider="or with email" dividerBelow />
            <Field label="Full name" required icon={User}><input className="input" value={form.name} onChange={set('name')} required autoComplete="name" placeholder="Your full name" /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Mobile number" required icon={Phone}><input className="input" type="tel" inputMode="tel" value={form.phone} onChange={set('phone')} required autoComplete="tel" placeholder="98765 43210" /></Field>
              <Field label="City" icon={MapPin}><input className="input" value={form.city} onChange={set('city')} autoComplete="address-level2" placeholder="e.g. Pune" /></Field>
            </div>
            <Field label="Email" required icon={Mail}><input className="input" type="email" value={form.email} onChange={set('email')} required autoComplete="email" placeholder="you@example.com" /></Field>
            <Field label="Password" required icon={Lock} hint={<PasswordStrength value={form.password} />}>
              <PasswordInput minLength={6} value={form.password} onChange={set('password')} required autoComplete="new-password" placeholder="At least 6 characters" />
            </Field>
            <label className="field-in flex cursor-pointer items-start gap-2.5 text-sm text-slate-600"><input type="checkbox" className="mt-0.5" checked={agree} onChange={(e) => setAgree(e.target.checked)} /> I agree to be contacted by RegisterNow about my requests.</label>
            <button className="btn-primary field-in w-full py-3" disabled={busy}>{busy ? <Spinner /> : <UserPlus className="h-4 w-4" />} Create account</button>
            <p className="text-center text-xs text-slate-500">By creating an account, you agree to our <Link to="/terms-and-conditions" target="_blank" className="font-semibold text-brand-600 hover:underline">Terms & Conditions</Link> and <Link to="/privacy-policy" target="_blank" className="font-semibold text-brand-600 hover:underline">Privacy Policy</Link>.</p>
            <p className="text-center text-sm text-slate-500">Already have an account? <Link to="/customer/login" className="font-semibold text-brand-600">Log in</Link></p>
          </form>
        </div>
      </section>
    </>
  );
}
