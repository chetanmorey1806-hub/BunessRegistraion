import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Printer, CheckCircle2 } from 'lucide-react';
import { useFetch } from '../../lib/useFetch';
import { useSite } from '../../context/SiteContext';
import { PageLoader, Empty } from '../../components/ui';
import { inr, fmtDateTime } from '../../lib/utils';

/** Printable payment receipt ("Print / Save as PDF"). */
export default function Receipt() {
  const { id } = useParams();
  const { content } = useSite();
  const { data: p, loading } = useFetch(`/customer/payments/${id}`);
  if (loading && !p) return <PageLoader />;
  if (!p) return <Empty title="Receipt not found" />;
  const rows = [
    ['Receipt no.', p.receipt_no], ['Paid on', fmtDateTime(p.paid_at)], ['Service', p.service || `Request #${p.enquiry_id}`],
    ['Request', `#${p.enquiry_id}`], ['Paid by', p.customer_name], ['Email', p.customer_email], ['Phone', p.customer_phone],
    ['Payment method', 'Online (Razorpay)'], ['Transaction ID', p.gateway_payment_id],
  ].filter(([, v]) => v);
  return (
    <>
      <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link to={`/account/requests/${p.enquiry_id}`} className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-brand-600"><ArrowLeft className="h-4 w-4" /> Back to request</Link>
        <button className="btn-primary" onClick={() => window.print()}><Printer className="h-4 w-4" /> Print / Save as PDF</button>
      </div>
      <article className="receipt card mx-auto max-w-2xl overflow-hidden">
        <header className="flex items-center justify-between gap-4 bg-gradient-to-r from-brand-700 to-violet-600 p-6 text-white">
          <img src="/images/logo-light.png" alt="RegisterNow" className="h-10 w-auto" />
          <div className="text-right"><p className="text-xs uppercase tracking-widest text-brand-100">Payment receipt</p><p className="text-lg font-bold">{p.receipt_no}</p></div>
        </header>
        <div className="space-y-6 p-6 sm:p-8">
          <div className="flex items-center gap-3 rounded-2xl bg-emerald-50 p-4">
            <CheckCircle2 className="h-8 w-8 text-emerald-600" />
            <div><p className="text-sm text-slate-600">Amount received</p><p className="text-2xl font-extrabold text-slate-900">{inr(p.amount)}</p></div>
          </div>
          <dl className="divide-y divide-slate-100 text-sm">
            {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-4 py-2.5"><dt className="text-slate-500">{k}</dt><dd className="text-right font-medium text-slate-900">{v}</dd></div>)}
          </dl>
          <footer className="border-t border-slate-100 pt-4 text-xs leading-relaxed text-slate-500">
            <p className="font-semibold text-slate-700">RegisterNow</p>
            <p>{content.address}</p>
            <p>{content.phone} · {content.email}</p>
            <p className="mt-2">This is a computer-generated receipt for a payment received online and does not need a signature. A tax invoice, where applicable, is shared separately.</p>
          </footer>
        </div>
      </article>
    </>
  );
}
