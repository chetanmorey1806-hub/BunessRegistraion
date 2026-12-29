import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, FileCheck2, ShieldCheck } from 'lucide-react';
import { api, errMsg } from '../../lib/api';
import { useFetch } from '../../lib/useFetch';
import { useSite } from '../../context/SiteContext';
import { PageLoader, Empty } from '../../components/ui';
import { DocumentList, UploadBox } from '../../components/Documents';
import { fmtDateTime } from '../../lib/utils';
import { Tracker, statusLabel, statusTone } from './shared';
import PaymentCard from './PaymentCard';

export default function CustomerRequestDetail() {
  const { id } = useParams();
  const { services } = useSite();
  const { data: r, loading, reload } = useFetch(`/customer/requests/${id}`);
  const back = <Link to="/account/requests" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-brand-600"><ArrowLeft className="h-4 w-4" /> My requests</Link>;
  if (loading && !r) return <PageLoader />;
  if (!r) return <>{back}<Empty title="Request not found" /></>;

  const open = r.status !== 'closed';
  const needed = services.find((s) => s.title === r.service)?.documents || [];
  const remove = async (d) => {
    if (!confirm(`Delete "${d.original_name}"?`)) return;
    try { const { data } = await api.delete(`/customer/documents/${d.id}`); toast.success(data.message); reload(); } catch (err) { toast.error(errMsg(err)); }
  };

  return (
    <>
      {back}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold">{r.service || 'General enquiry'}</h1>
        <span className={`badge ${statusTone(r.status)}`}>{statusLabel(r.status)}</span>
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
        <div className="space-y-6">
          <div className="card space-y-5 p-6">
            <p className="text-sm text-slate-500">Request #{r.id} · {fmtDateTime(r.created_at)}</p>
            <Tracker status={r.status} />
            {r.message && <p className="whitespace-pre-line rounded-xl bg-slate-50 p-4 text-sm text-slate-600">{r.message}</p>}
          </div>
          <PaymentCard request={r} onPaid={reload} />
          {needed.length > 0 && (
            <div className="card p-6">
              <h2 className="font-bold">Documents usually needed</h2>
              <p className="mt-1 text-sm text-slate-500">Our expert will confirm the exact list for your case.</p>
              <ul className="mt-4 grid gap-2.5 text-sm sm:grid-cols-2">
                {needed.map((d) => <li key={d} className="flex gap-2"><FileCheck2 className="h-4.5 w-4.5 shrink-0 text-brand-600" />{d}</li>)}
              </ul>
            </div>
          )}
        </div>
        <div className="card h-fit space-y-4 p-6">
          <h2 className="font-bold">Documents</h2>
          {open && <UploadBox url={`/customer/requests/${r.id}/documents`} onDone={reload} label="Upload your documents" />}
          {open && <p className="flex gap-2 text-xs text-slate-500"><ShieldCheck className="h-4 w-4 shrink-0 text-emerald-500" /> Only you and the RegisterNow team can open these files. Never upload an OTP, PIN or password.</p>}
          <DocumentList docs={r.documents} downloadBase="/customer/documents" uploader="Uploaded by you" onDelete={open ? remove : undefined} />
        </div>
      </div>
    </>
  );
}
