import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CheckCircle2, Handshake, Layers } from 'lucide-react';
import { api, errMsg } from '../lib/api';
import { Seo, Spinner, Field } from '../components/ui';
import PageHero from '../components/PageHero';

const STATES = ['Andhra Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Odisha', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Other'];

export default function PartnerRegister() {
  const [params] = useSearchParams();
  const [type, setType] = useState(params.get('type') === 'whitelabel' ? 'whitelabel' : 'referral');
  const [form, setForm] = useState({ name: '', email: '', phone: '', company: '', profession: '', city: '', state: '', address: '', gst_number: '', pan_number: '', experience_years: '', message: '', password: '', confirm: '' });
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

      <section className="section bg-slate-50">
        <div className="container-x grid max-w-6xl gap-8 lg:grid-cols-[1fr_320px]">
          <div className="min-w-0">
          {done ? (
            <div className="card p-10 text-center">
              <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-500" />
              <h2 className="mt-4 text-2xl font-bold">Application submitted!</h2>
              <p className="mx-auto mt-2 max-w-md text-slate-500">Thank you for applying. Our partnership team will review your application within 1–2 working days. You’ll get an email once your account is approved.</p>
              <div className="mt-6 flex justify-center gap-3"><Link to="/" className="btn-outline">Back to home</Link><Link to="/partner/login" className="btn-primary">Partner login</Link></div>
            </div>
          ) : (
            <form onSubmit={submit} className="card space-y-8 p-6 md:p-10">
              <div>
                <h2 className="mb-4 text-lg font-bold">1. Choose partnership type</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {[
                    { v: 'referral', icon: Handshake, t: 'Referral Partner', d: 'Refer clients and earn commission on conversions.' },
                    { v: 'whitelabel', icon: Layers, t: 'White-Label Partner', d: 'Offer our services to your clients under your own brand.' },
                  ].map(({ v, icon: Icon, t, d }) => (
                    <button type="button" key={v} onClick={() => setType(v)}
                      className={`flex gap-4 rounded-2xl border-2 p-5 text-left transition ${type === v ? 'border-brand-600 bg-brand-50' : 'border-slate-200 hover:border-slate-300'}`}>
                      <Icon className={`h-8 w-8 shrink-0 ${type === v ? 'text-brand-600' : 'text-slate-400'}`} />
                      <span><span className="block font-bold text-slate-900">{t}</span><span className="text-sm text-slate-500">{d}</span></span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="mb-4 text-lg font-bold">2. Your details</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Full name" required><input className="input" value={form.name} onChange={set('name')} required /></Field>
                  <Field label="Email" required><input className="input" type="email" value={form.email} onChange={set('email')} required /></Field>
                  <Field label="Mobile number" required><input className="input" type="tel" value={form.phone} onChange={set('phone')} required /></Field>
                  <Field label="Profession">
                    <select className="input" value={form.profession} onChange={set('profession')}>
                      <option value="">Select</option>
                      {['Chartered Accountant', 'Company Secretary', 'Tax Consultant', 'Advocate', 'Business Consultant', 'Agent / DSA', 'Other'].map((p) => <option key={p}>{p}</option>)}
                    </select>
                  </Field>
                  <Field label="Firm / company name" required={type === 'whitelabel'}><input className="input" value={form.company} onChange={set('company')} required={type === 'whitelabel'} /></Field>
                  <Field label="Years of experience"><input className="input" type="number" min="0" max="60" value={form.experience_years} onChange={set('experience_years')} /></Field>
                  <Field label="City" required><input className="input" value={form.city} onChange={set('city')} required /></Field>
                  <Field label="State">
                    <select className="input" value={form.state} onChange={set('state')}>
                      <option value="">Select state</option>
                      {STATES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </Field>
                  <Field label="PAN number"><input className="input uppercase" value={form.pan_number} onChange={set('pan_number')} maxLength={10} /></Field>
                  <Field label="GST number (optional)"><input className="input uppercase" value={form.gst_number} onChange={set('gst_number')} maxLength={15} /></Field>
                  <Field label="Office address" className="sm:col-span-2"><input className="input" value={form.address} onChange={set('address')} /></Field>
                  <Field label="Tell us about your practice / client base" className="sm:col-span-2"><textarea className="input min-h-24" value={form.message} onChange={set('message')} /></Field>
                </div>
              </div>

              <div>
                <h2 className="mb-4 text-lg font-bold">3. Create portal password</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Password" required><input className="input" type="password" minLength={6} value={form.password} onChange={set('password')} required autoComplete="new-password" /></Field>
                  <Field label="Confirm password" required><input className="input" type="password" minLength={6} value={form.confirm} onChange={set('confirm')} required autoComplete="new-password" /></Field>
                </div>
              </div>

              <label className="flex items-start gap-3 text-sm text-slate-600">
                <input type="checkbox" className="mt-1 h-4 w-4 accent-brand-600" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
                I confirm the information above is correct and agree to RegisterNow’s partner terms and privacy policy.
              </label>

              <button className="btn-primary w-full py-3 text-base" disabled={busy}>{busy && <Spinner />} Submit application</button>
              <p className="text-center text-sm text-slate-500">Already a partner? <Link to="/partner/login" className="font-semibold text-brand-600">Log in</Link></p>
            </form>
          )}
          </div>
          <aside className="hidden lg:block">
            <div className="sticky top-28 overflow-hidden rounded-3xl bg-brand-950 text-white shadow-xl">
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
