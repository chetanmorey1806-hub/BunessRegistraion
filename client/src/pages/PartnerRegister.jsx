import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CheckCircle2, Handshake, Layers, Building, User, Mail, Phone, Briefcase, Building2, MapPin, Map as MapIcon, CreditCard, Receipt, Home, Lock, Check, Send } from 'lucide-react';
import { api, errMsg } from '../lib/api';
import { Seo, Spinner, Field, PasswordInput, SuccessTick } from '../components/ui';
import { PasswordStrength } from './CustomerRegister';
import PageHero from '../components/PageHero';

const STATES = ['Andhra Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Odisha', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Other'];

export default function PartnerRegister() {
  const [params] = useSearchParams();
  const [type, setType] = useState(['whitelabel', 'coworking'].includes(params.get('type')) ? params.get('type') : 'referral');
  const needsCompany = type !== 'referral';
  const [form, setForm] = useState({ name: params.get('name') || '', email: params.get('email') || '', phone: '', company: '', profession: '', city: '', state: '', address: '', gst_number: '', pan_number: '', experience_years: '', message: '', password: '', confirm: '' });
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) return toast.error('Passwords do not match.');
    if (!agree) return toast.error('Please accept the partner terms.');
    setBusy(true);
    try {
      const { confirm, ...payload } = form;
      await api.post('/partners/register', { ...payload, type });
      setDone(true);
      window.scrollTo(0, 0);
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Seo title="Partner Registration" description="Apply to become a RegisterNow Referral or White-Label partner." path="/partner/register" />
      <PageHero eyebrow="Partner Registration" title="Apply to become a RegisterNow partner" subtitle="Choose your partnership model and tell us a little about yourself." crumbs={[{ label: 'Partner Registration' }]} image="/images/slide-partners.jpg" />

      <section className="section bg-soft">
        <div className="container-x grid max-w-6xl gap-8 lg:grid-cols-[1fr_320px]">
          <div className="min-w-0">
          {done ? (
            <div className="card form-card animate-fade-up p-8 text-center sm:p-10">
              <SuccessTick className="h-20 w-20" />
              <h2 className="mt-4 text-2xl font-bold">Application submitted!</h2>
              <p className="mx-auto mt-2 max-w-md text-slate-500">Thank you for applying. Our partnership team will review your application within 1–2 working days. You’ll get an email once your account is approved.</p>
              <div className="mt-6 flex justify-center gap-3"><Link to="/" className="btn-outline">Back to home</Link><Link to="/partner/login" className="btn-primary">Partner login</Link></div>
            </div>
          ) : (
            <form onSubmit={submit} className="card form-card animate-fade-up space-y-8 p-5 sm:p-6 md:p-10">
              <div>
                <h2 className="step-title mb-5 text-lg font-bold"><span className="step-num">1</span>Choose partnership type</h2>
                <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
                  {[
                    { v: 'coworking', icon: Building, t: 'Co-Working Space Partner', d: 'Be the exclusive business-services partner for your members.' },
                    { v: 'referral', icon: Handshake, t: 'Referral Partner', d: 'Refer clients and earn commission on conversions.' },
                    { v: 'whitelabel', icon: Layers, t: 'White-Label Partner', d: 'Offer our services to your clients under your own brand.' },
                  ].map(({ v, icon: Icon, t, d }) => (
                    <button type="button" key={v} onClick={() => setType(v)}
                      className={`field-in relative flex gap-4 rounded-2xl border-2 p-4 text-left transition duration-300 sm:flex-col sm:gap-3 sm:p-5 ${type === v ? 'border-brand-600 bg-brand-50 shadow-lg shadow-brand-600/10' : 'border-slate-200 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md'}`}>
                      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition duration-300 ${type === v ? 'scale-110 bg-brand-600 text-white shadow-lg shadow-brand-600/30' : 'bg-slate-100 text-slate-400'}`}><Icon className="h-6 w-6" /></span>
                      <span className="pr-6"><span className="block font-bold text-slate-900">{t}</span><span className="text-sm text-slate-500">{d}</span></span>
                      <span className={`absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full transition duration-300 ${type === v ? 'scale-100 bg-brand-600 text-white' : 'scale-0'}`}><Check className="h-4 w-4" /></span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="step-title mb-5 text-lg font-bold"><span className="step-num">2</span>Your details</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Full name" required icon={User}><input className="input" value={form.name} onChange={set('name')} required /></Field>
                  <Field label="Email" required icon={Mail}><input className="input" type="email" value={form.email} onChange={set('email')} required /></Field>
                  <Field label="Mobile number" required icon={Phone}><input className="input" type="tel" value={form.phone} onChange={set('phone')} required /></Field>
                  <Field label="Profession" icon={Briefcase}>
                    <select className="input" value={form.profession} onChange={set('profession')}>
                      <option value="">Select</option>
                      {['Co-Working Space Operator', 'Chartered Accountant', 'Company Secretary', 'Tax Consultant', 'Advocate', 'Business Consultant', 'Agent / DSA', 'Other'].map((p) => <option key={p}>{p}</option>)}
                    </select>
                  </Field>
                  <Field label={type === 'coworking' ? 'Co-working space name' : 'Firm / company name'} required={needsCompany} icon={Building2}><input className="input" value={form.company} onChange={set('company')} required={needsCompany} /></Field>
                  <Field label="Years of experience"><input className="input" type="number" min="0" max="60" value={form.experience_years} onChange={set('experience_years')} /></Field>
                  <Field label="City" required icon={MapPin}><input className="input" value={form.city} onChange={set('city')} required /></Field>
                  <Field label="State" icon={MapIcon}>
                    <select className="input" value={form.state} onChange={set('state')}>
                      <option value="">Select state</option>
                      {STATES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </Field>
                  <Field label="PAN number" icon={CreditCard}><input className="input uppercase" value={form.pan_number} onChange={set('pan_number')} maxLength={10} /></Field>
                  <Field label="GST number (optional)" icon={Receipt}><input className="input uppercase" value={form.gst_number} onChange={set('gst_number')} maxLength={15} /></Field>
                  <Field label="Office address" className="sm:col-span-2" icon={Home}><input className="input" value={form.address} onChange={set('address')} /></Field>
                  <Field label="Tell us about your practice / client base" className="sm:col-span-2"><textarea className="input min-h-24" value={form.message} onChange={set('message')} /></Field>
                </div>
              </div>

              <div>
                <h2 className="step-title mb-5 text-lg font-bold"><span className="step-num">3</span>Create portal password</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Password" required icon={Lock} hint={<PasswordStrength value={form.password} />}><PasswordInput minLength={6} value={form.password} onChange={set('password')} required autoComplete="new-password" placeholder="At least 6 characters" /></Field>
                  <Field label="Confirm password" required icon={Lock} hint={form.confirm && (form.confirm === form.password ? <span className="font-semibold text-emerald-600">✓ Passwords match</span> : <span className="font-semibold text-red-500">Passwords do not match yet</span>)}><PasswordInput minLength={6} value={form.confirm} onChange={set('confirm')} required autoComplete="new-password" placeholder="Type it again" /></Field>
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-600 ring-1 ring-slate-200">
                <input type="checkbox" className="mt-0.5" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
                <span>I confirm the information above is correct and agree to RegisterNow’s <Link to="/terms-and-conditions" target="_blank" className="font-semibold text-brand-600 hover:underline">Terms & Conditions</Link> and <Link to="/privacy-policy" target="_blank" className="font-semibold text-brand-600 hover:underline">Privacy Policy</Link>.</span>
              </label>

              <button className="btn-primary group w-full py-3.5 text-base" disabled={busy}>{busy ? <Spinner /> : <Send className="h-4 w-4 transition group-hover:translate-x-1" />} {busy ? 'Submitting…' : 'Submit application'}</button>
              <p className="text-center text-sm text-slate-500">Already a partner? <Link to="/partner/login" className="font-semibold text-brand-600">Log in</Link></p>
            </form>
          )}
          </div>
          <aside className="hidden lg:block">
            <div className="sticky top-28 overflow-hidden rounded-3xl bg-navy text-white shadow-xl">
              <div className="img-zoom h-72"><img src="/images/register-side.jpg" alt="RegisterNow partner" className="h-full w-full object-cover" loading="lazy" /></div>
              <div className="space-y-4 p-6">
                <h3 className="text-lg font-bold text-white">Why partners love us</h3>
                {['Free to join — no targets', 'Approval in 1–2 working days', 'Dedicated partner manager', 'Payouts every month'].map((t) => (
                  <p key={t} className="flex items-center gap-2 text-sm text-brand-100"><CheckCircle2 className="h-4 w-4 shrink-0 text-accent-400" />{t}</p>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
