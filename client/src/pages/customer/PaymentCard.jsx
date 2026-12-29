import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CreditCard, ReceiptText, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { api, errMsg } from '../../lib/api';
import { Spinner } from '../../components/ui';
import { inr, fmtDate } from '../../lib/utils';

let checkoutScript;
/** Loads Razorpay Checkout once, only when a customer actually pays. */
const loadCheckout = () => {
  if (window.Razorpay) return Promise.resolve();
  checkoutScript ||= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = resolve;
    s.onerror = () => { checkoutScript = null; reject(new Error('Could not load the payment window. Please check your internet and try again.')); };
    document.body.appendChild(s);
  });
  return checkoutScript;
};

/** Amount due, "Pay now" (Razorpay) and receipts for one request. */
export default function PaymentCard({ request: r, onPaid }) {
  const [busy, setBusy] = useState(false);
  const paidList = (r.payments || []).filter((p) => p.status === 'paid');
  if (r.amount_due == null && !paidList.length) return null;

  const pay = async () => {
    setBusy(true);
    try {
      await loadCheckout();
      const { data: o } = await api.post(`/customer/requests/${r.id}/pay`);
      const rzp = new window.Razorpay({
        key: o.key, order_id: o.order_id, amount: o.amount, currency: o.currency,
        name: 'RegisterNow', description: o.description, image: '/images/logo-mark.png',
        prefill: { name: o.name, email: o.email, contact: o.phone },
        theme: { color: '#5a3fdc' },
        handler: async (resp) => {
          try {
            const { data } = await api.post('/customer/payments/verify', resp);
            toast.success(data.message);
            onPaid();
          } catch (err) { toast.error(errMsg(err)); }
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      rzp.on('payment.failed', (resp) => toast.error(resp.error?.description || 'Payment failed. Please try again.'));
      rzp.open();
    } catch (err) {
      toast.error(errMsg(err));
      setBusy(false);
    }
  };

  return (
    <div className="card space-y-4 p-6">
      <h2 className="flex items-center gap-2 font-bold"><CreditCard className="h-5 w-5 text-brand-600" /> Payment</h2>
      <dl className="grid grid-cols-3 gap-2 text-center text-sm">
        <div className="rounded-xl bg-slate-50 p-3"><dt className="text-xs text-slate-500">Fee</dt><dd className="mt-1 font-bold text-slate-900">{r.amount_due != null ? inr(r.amount_due) : '—'}</dd></div>
        <div className="rounded-xl bg-emerald-50 p-3"><dt className="text-xs text-slate-500">Paid</dt><dd className="mt-1 font-bold text-emerald-700">{inr(r.paid)}</dd></div>
        <div className="rounded-xl bg-brand-50 p-3"><dt className="text-xs text-slate-500">Balance</dt><dd className="mt-1 font-bold text-brand-700">{inr(r.balance)}</dd></div>
      </dl>
      {r.balance > 0 && r.status !== 'closed' && (r.online_payment ? (
        <>
          <button className="btn-accent w-full py-3" onClick={pay} disabled={busy}>{busy ? <Spinner /> : <CreditCard className="h-4 w-4" />} Pay {inr(r.balance)} online</button>
          <p className="flex gap-2 text-xs text-slate-500"><ShieldCheck className="h-4 w-4 shrink-0 text-emerald-500" /> Secure payment by Razorpay: UPI, cards, net banking and wallets.</p>
        </>
      ) : <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Online payment will be available soon. Our expert will share payment details with you.</p>)}
      {r.balance === 0 && r.amount_due != null && <p className="flex items-center gap-2 text-sm font-semibold text-emerald-700"><CheckCircle2 className="h-5 w-5" /> Fully paid. Thank you!</p>}
      {paidList.length > 0 && (
        <ul className="divide-y divide-slate-100 text-sm">
          {paidList.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-3 py-2.5">
              <span><b className="text-slate-900">{inr(p.amount)}</b> <span className="text-xs text-slate-500">· {fmtDate(p.paid_at)}</span></span>
              <Link to={`/account/receipts/${p.id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"><ReceiptText className="h-4 w-4" /> {p.receipt_no}</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
