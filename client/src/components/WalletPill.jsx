import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Wallet } from 'lucide-react';
import { api } from '../lib/api';
import { WALLET_CHANGED } from '../lib/whatsapp';

/** WhatsApp wallet balance in the admin header — ₹0.20 is taken for each message. */
export default function WalletPill() {
  const [balance, setBalance] = useState(null);
  const [bump, setBump] = useState(0);

  const load = useCallback(() => {
    api.get('/admin/whatsapp/wallet').then((r) => { setBalance(r.data.balance); setBump((b) => b + 1); }).catch(() => {});
  }, []);

  useEffect(() => {
    load();
    const every = setInterval(load, 60000);
    window.addEventListener(WALLET_CHANGED, load);
    return () => { clearInterval(every); window.removeEventListener(WALLET_CHANGED, load); };
  }, [load]);

  const low = balance !== null && balance < 100;
  return (
    <Link
      to="/admin/whatsapp"
      title="WhatsApp Wallet — ₹0.20 is taken for each WhatsApp message. Click to see every message sent."
      className={`group flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-bold transition hover:-translate-y-0.5 hover:shadow-md sm:px-3 sm:text-sm ${low ? 'border-red-200 bg-red-50 text-red-600' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`}
    >
      <Wallet className="h-4 w-4 transition group-hover:rotate-[-10deg]" />
      <span key={bump} className="animate-fade-in tabular-nums">
        {balance === null ? 'Wallet' : `₹${Number(balance).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
      </span>
    </Link>
  );
}
