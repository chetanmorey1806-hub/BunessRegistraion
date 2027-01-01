import { useState } from 'react';
import toast from 'react-hot-toast';
import { api, errMsg } from '../../lib/api';
import { useFetch } from '../../lib/useFetch';
import { PageHeader, PageLoader, Empty, StatusBadge, Spinner } from '../../components/ui';
import Filters from '../../components/Filters';
import WhatsAppSend from '../../components/WhatsAppSend';
import { fmtDateTime } from '../../lib/utils';
import { HistoryButton } from '../../components/FollowUps';

function EnquiryCard({ e, onSaved }) {
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState(false);
  const update = async (payload) => {
    setBusy(true);
    try { await api.patch(`/admin/partner-enquiries/${e.id}`, payload); toast.success('Saved.'); setReply(''); onSaved(); } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  return (
    <div className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold">{e.subject}</h3>
          <p className="text-xs text-slate-500">{e.partner_name} · {e.partner_email} · {fmtDateTime(e.created_at)}</p>
        </div>
        <div className="flex items-center gap-2"><StatusBadge status={e.partner_type} /><StatusBadge status={e.status} />
          <HistoryButton type="partner_enquiry" id={e.id} label={e.subject} className="btn-outline btn-sm" />
          <WhatsAppSend className="btn-outline btn-sm text-green-700" label="WhatsApp" to={e.partner_phone} name={e.partner_name} partyType="partner_enquiry" partyId={e.id}
            refNo={`Ticket #${e.id}`} purpose="support_reply" vars={{ subject: e.subject, reply: e.reply || reply || 'Please check the partner portal for details.' }} /></div>
      </div>
      <p className="mt-3 whitespace-pre-line text-sm text-slate-600">{e.message}</p>
      {e.reply && (
        <div className="mt-4 rounded-xl border-l-4 border-brand-500 bg-brand-50 p-4 text-sm">
          <p className="text-xs font-semibold text-brand-700">Your reply · {fmtDateTime(e.replied_at)}</p>
          <p className="mt-1 whitespace-pre-line text-slate-700">{e.reply}</p>
        </div>
      )}
      {e.status !== 'closed' && (
        <div className="mt-4 space-y-2">
          <textarea className="input min-h-20" placeholder={e.reply ? 'Send another reply (replaces previous)…' : 'Write a reply — the partner will be emailed…'} value={reply} onChange={(ev) => setReply(ev.target.value)} />
          <div className="flex flex-wrap gap-2">
            <button className="btn-primary btn-sm" disabled={!reply.trim() || busy} onClick={() => update({ reply })}>{busy && <Spinner className="h-4 w-4" />} Send reply</button>
            <button className="btn-outline btn-sm" disabled={busy} onClick={() => update({ status: 'closed' })}>Close enquiry</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function PartnerEnquiries() {
  const [filters, setFilters] = useState({ status: '' });
  const { data, loading, reload } = useFetch('/admin/partner-enquiries', filters, []);
  return (
    <>
      <PageHeader title="Partner Enquiries" subtitle="Questions and support requests from partners." />
      <Filters selects={[{ label: 'Status', value: filters.status, options: ['open', 'answered', 'closed'], onChange: (status) => setFilters({ status }) }]} />
      {loading ? <PageLoader /> : data.length ? (
        <div className="space-y-4">{data.map((e) => <EnquiryCard key={e.id} e={e} onSaved={reload} />)}</div>
      ) : <Empty title="No partner enquiries" />}
    </>
  );
}
