import { useState } from 'react';
import toast from 'react-hot-toast';
import { Send } from 'lucide-react';
import { api, errMsg } from '../../lib/api';
import { useFetch } from '../../lib/useFetch';
import { PageHeader, PageLoader, Empty, StatusBadge, Field, Spinner } from '../../components/ui';
import { fmtDateTime } from '../../lib/utils';

export default function Support() {
  const { data, loading, reload } = useFetch('/partner/enquiries', null, []);
  const [form, setForm] = useState({ subject: '', message: '' });
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data: r } = await api.post('/partner/enquiries', form);
      toast.success(r.message);
      setForm({ subject: '', message: '' });
      reload();
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="Support & Enquiries" subtitle="Ask the RegisterNow team about pricing, services, payouts or anything else." />
      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <form onSubmit={submit} className="card h-fit space-y-4 p-6">
          <h2 className="font-bold">New enquiry</h2>
          <Field label="Subject" required><input className="input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required /></Field>
          <Field label="Message" required><textarea className="input min-h-32" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required /></Field>
          <button className="btn-primary w-full" disabled={busy}>{busy ? <Spinner /> : <Send className="h-4 w-4" />} Send</button>
        </form>
        <div className="space-y-4">
          {loading ? <PageLoader /> : data.length ? data.map((e) => (
            <div key={e.id} className="card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold">{e.subject}</h3>
                <StatusBadge status={e.status} />
              </div>
              <p className="mt-1 text-xs text-slate-400">{fmtDateTime(e.created_at)}</p>
              <p className="mt-3 whitespace-pre-line text-sm text-slate-600">{e.message}</p>
              {e.reply && (
                <div className="mt-4 rounded-xl border-l-4 border-brand-500 bg-brand-50 p-4">
                  <p className="text-xs font-semibold text-brand-700">RegisterNow replied · {fmtDateTime(e.replied_at)}</p>
                  <p className="mt-1 whitespace-pre-line text-sm text-slate-700">{e.reply}</p>
                </div>
              )}
            </div>
          )) : <Empty title="No enquiries yet" text="Your questions and our replies will appear here." />}
        </div>
      </div>
    </>
  );
}
