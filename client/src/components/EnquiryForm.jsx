import { useState } from 'react';
import toast from 'react-hot-toast';
import { Send } from 'lucide-react';
import { api, errMsg } from '../lib/api';
import { useSite } from '../context/SiteContext';
import { Spinner } from './ui';

export default function EnquiryForm({ source = 'contact', defaultService = '', compact = false, title }) {
  const { services } = useSite();
  const empty = { name: '', phone: '', email: '', service: defaultService, message: '' };
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.post('/enquiries', { ...form, source });
      toast.success(data.message);
      setForm({ ...empty, service: defaultService });
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      {title && <h3 className="text-xl font-bold">{title}</h3>}
      <div className={`grid gap-4 ${compact ? '' : 'sm:grid-cols-2'}`}>
        <input className="input" placeholder="Full name *" value={form.name} onChange={set('name')} required aria-label="Full name" />
        <input className="input" placeholder="Mobile number *" type="tel" value={form.phone} onChange={set('phone')} required aria-label="Mobile number" />
        <input className="input" placeholder="Email address" type="email" value={form.email} onChange={set('email')} aria-label="Email" />
        <select className="input" value={form.service} onChange={set('service')} aria-label="Service">
          <option value="">Select a service</option>
          {services.map((s) => <option key={s.slug} value={s.title}>{s.title}</option>)}
          <option value="Other">Other / Not sure</option>
        </select>
      </div>
      {!compact && <textarea className="input min-h-28" placeholder="How can we help you?" value={form.message} onChange={set('message')} aria-label="Message" />}
      <button className="btn-primary w-full" disabled={busy}>
        {busy ? <Spinner /> : <Send className="h-4 w-4" />} Get Free Consultation
      </button>
      <p className="text-center text-xs text-slate-400">We respect your privacy. No spam, ever.</p>
    </form>
  );
}
