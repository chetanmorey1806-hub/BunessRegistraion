import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MessageSquareText } from 'lucide-react';
import { useFetch } from '../../lib/useFetch';
import { PageLoader, StatusBadge } from '../../components/ui';
import { DocumentList, UploadBox } from '../../components/Documents';
import OrderTimeline from '../../components/OrderTimeline';
import { fmtDateTime, inr } from '../../lib/utils';

export default function RequestDetail() {
  const { id } = useParams();
  const { data: r, loading, reload } = useFetch(`/partner/requests/${id}`);
  if (loading && !r) return <PageLoader />;
  if (!r) return null;

  return (
    <>
      <Link to="/partner/requests" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-brand-600"><ArrowLeft className="h-4 w-4" /> All orders</Link>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold">{r.order_no}</h1>
        <StatusBadge status={r.status} />
        {r.priority === 'urgent' && <StatusBadge status="urgent" />}
      </div>

      <div className="card mb-6 p-6"><OrderTimeline status={r.status} /></div>

      {r.status === 'documents_pending' && (
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">Our team is waiting for documents for this order. Please upload them below.</div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <div className="card p-6">
            <h2 className="mb-4 font-bold">Order details</h2>
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              <div><dt className="text-slate-500">Service</dt><dd className="font-semibold text-slate-900">{r.service}</dd></div>
              <div><dt className="text-slate-500">Client</dt><dd className="font-semibold text-slate-900">{r.client_name || '—'} {r.business_name && <span className="font-normal text-slate-500">({r.business_name})</span>}</dd></div>
              <div><dt className="text-slate-500">Placed on</dt><dd>{fmtDateTime(r.created_at)}</dd></div>
              <div><dt className="text-slate-500">Last updated</dt><dd>{fmtDateTime(r.updated_at)}</dd></div>
              {r.quoted_price && <div><dt className="text-slate-500">Partner price</dt><dd className="font-semibold">{inr(r.quoted_price)}</dd></div>}
            </dl>
            {r.details && <div className="mt-5 rounded-xl bg-slate-50 p-4 text-sm whitespace-pre-line">{r.details}</div>}
          </div>
          {r.admin_notes && (
            <div className="card border-brand-200 bg-brand-50 p-6">
              <h2 className="mb-2 flex items-center gap-2 font-bold"><MessageSquareText className="h-5 w-5 text-brand-600" /> Note from RegisterNow</h2>
              <p className="whitespace-pre-line text-sm text-slate-700">{r.admin_notes}</p>
            </div>
          )}
        </div>
        <div className="card space-y-4 p-6">
          <h2 className="font-bold">Documents</h2>
          {!['completed', 'cancelled'].includes(r.status) && <UploadBox url={`/partner/requests/${r.id}/documents`} onDone={reload} />}
          <DocumentList docs={r.documents} downloadBase="/partner/documents" />
        </div>
      </div>
    </>
  );
}
