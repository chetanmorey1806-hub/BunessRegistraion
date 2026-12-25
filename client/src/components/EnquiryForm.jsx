import { useState } from 'react';
import toast from 'react-hot-toast';
import { Send, User, Phone, Mail, Layers, MessageSquareText, ShieldCheck, RotateCcw } from 'lucide-react';
import { api, errMsg } from '../lib/api';
import ServiceOptions from './ServiceOptions';
import { Spinner, InputIcon, SuccessTick } from './ui';

export default function EnquiryForm({ source = 'contact', defaultService = '', compact = false, title, hideService = false, submitLabel = 'Get Free Consultation', messagePlaceholder = 'How can we help you?' }) {
  const empty = { name: '', phone: '', email: '', service: defaultService, message: '' };
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(null);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.post('/enquiries', { ...form, source });
      toast.success(data.message);
      setSent({ name: form.name.split(' ')[0], message: data.message });
      setForm({ ...empty, service: defaultService });
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <div className="animate-fade-in space-y-4 py-6 text-center">
        {title && <h3 className="text-xl font-bold">{title}</h3>}
        <SuccessTick />
        <div>
          <p className="text-lg font-bold text-slate-900">Thank you{sent.name ? `, ${sent.name}` : ''}!</p>
          <p className="mx-auto mt-1 max-w-xs text-sm text-slate-500">{sent.message}</p>
        </div>
        <button type="button" onClick={() => setSent(null)} className="btn-ghost btn-sm mx-auto text-brand-600"><RotateCcw className="h-4 w-4" /> Send another enquiry</button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      {title && <h3 className="field-in text-xl font-bold">{title}</h3>}
      <div className={`grid gap-3.5 sm:gap-4 ${compact ? '' : 'sm:grid-cols-2'}`}>
        <InputIcon icon={User} className="field-in"><input className="input" placeholder="Full name *" value={form.name} onChange={set('name')} required autoComplete="name" aria-label="Full name" /></InputIcon>
        <InputIcon icon={Phone} className="field-in"><input className="input" placeholder="Mobile number *" type="tel" inputMode="tel" value={form.phone} onChange={set('phone')} required pattern="[0-9+][0-9 \-]{7,18}" title="Please enter a valid mobile number" autoComplete="tel" aria-label="Mobile number" /></InputIcon>
        <InputIcon icon={Mail} className={`field-in ${hideService && !compact ? 'sm:col-span-2' : ''}`}><input className="input" placeholder="Email address" type="email" value={form.email} onChange={set('email')} autoComplete="email" aria-label="Email" /></InputIcon>
        {!hideService && <InputIcon icon={Layers} className="field-in">
          <select className="input" value={form.service} onChange={set('service')} aria-label="Service">
            <option value="">Select a service</option>
            <ServiceOptions />
            <option value="Other">Other / Not sure</option>
          </select>
        </InputIcon>}
      </div>
      {!compact && (
        <InputIcon icon={MessageSquareText} top className="field-in"><textarea className="input min-h-28" placeholder={messagePlaceholder} value={form.message} onChange={set('message')} aria-label="Message" /></InputIcon>
      )}
      <button className="btn-primary field-in group w-full py-3" disabled={busy}>
        {busy ? <Spinner /> : <Send className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-1" />} {busy ? 'Sending…' : submitLabel}
      </button>
      <p className="field-in flex items-center justify-center gap-1.5 text-xs text-slate-400"><ShieldCheck className="h-3.5 w-3.5 text-emerald-500" /> We respect your privacy. No spam, ever.</p>
    </form>
  );
}
