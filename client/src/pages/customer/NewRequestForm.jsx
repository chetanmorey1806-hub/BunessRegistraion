import { useState } from 'react';
import toast from 'react-hot-toast';
import { Send, Layers, Phone, MessageSquareText } from 'lucide-react';
import { api, errMsg } from '../../lib/api';
import { useSite } from '../../context/SiteContext';
import { Field, Spinner } from '../../components/ui';

export default function NewRequestForm({ needPhone, onDone, initialService = '' }) {
  const { services } = useSite();
  const [form, setForm] = useState({ service: initialService, message: '', phone: '' });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.post('/customer/requests', form);
      toast.success(data.message);
      setForm({ service: '', message: '', phone: '' });
      onDone?.();
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Which service do you need?" required icon={Layers}>
        <select className="input" value={form.service} onChange={set('service')} required>
          <option value="">Choose a service…</option>
          {services.map((s) => <option key={s.slug}>{s.title}</option>)}
          <option>Other / not sure</option>
        </select>
      </Field>
      {needPhone && <Field label="Mobile number" required icon={Phone}><input className="input" type="tel" value={form.phone} onChange={set('phone')} required placeholder="So our expert can call you" /></Field>}
      <Field label="Tell us a little more"><textarea className="input min-h-24" value={form.message} onChange={set('message')} placeholder="e.g. I want to start a bakery in Pune with my brother." /></Field>
      <button className="btn-primary field-in w-full sm:w-auto" disabled={busy}>{busy ? <Spinner /> : <Send className="h-4 w-4" />} Send request</button>
    </form>
  );
}
