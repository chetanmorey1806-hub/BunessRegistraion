import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Wallet, RotateCw, Plus, MessageCircle, Send, CalendarDays, CalendarRange, Users, TrendingDown, PiggyBank,
  ChevronLeft, ChevronRight, Search, AlertTriangle, CheckCheck, ArrowDownLeft, ArrowUpRight, Download,
} from 'lucide-react';
import { api, errMsg } from '../../lib/api';
import { PageHeader, PageLoader, Empty, Modal, Field, Spinner } from '../../components/ui';
import { WhatsAppSendModal } from '../../components/WhatsAppSend';
import { CountUp } from '../../components/motion';
import { downloadCSV } from '../../lib/utils';
import { PURPOSES, PURPOSE_LABELS, PURPOSE_COLORS, WALLET_CHANGED, walletChanged, fmtPhone, fmtWhen, inr2 } from '../../lib/whatsapp';

const PARTY_LABELS = { enquiry: 'Website enquiry', partner: 'Partner', lead: 'Referral lead', wl_order: 'White-label order', partner_enquiry: 'Partner support', other: 'Direct' };

function When({ v }) {
  const w = fmtWhen(v);
  return typeof w === 'string' ? w : (
    <span className="whitespace-nowrap"><span className="block font-medium text-slate-800">{w.date}</span><span className="text-xs text-slate-500">{w.time}</span></span>
  );
}

function RechargeModal({ onClose, onDone }) {
  const [amount, setAmount] = useState('30000');
  const [note, setNote] = useState('Wallet recharge');
  const [busy, setBusy] = useState(false);
  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.post('/admin/whatsapp/wallet/recharge', { amount: Number(amount), note });
      toast.success(`${data.message} New balance ${inr2(data.balance)}`);
      walletChanged(); onDone(); onClose();
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  const n = Number(amount) || 0;
  return (
    <Modal open onClose={onClose} title="Add money to WhatsApp wallet">
      <form onSubmit={save} className="space-y-4">
        <Field label="Amount (₹)" required>
          <input className="input text-lg font-bold" type="number" min="1" max="1000000" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} required />
        </Field>
        <div className="flex flex-wrap gap-2">
          {[1000, 5000, 10000, 30000].map((v) => (
            <button type="button" key={v} onClick={() => setAmount(String(v))} className={`rounded-full border px-3 py-1.5 text-sm font-semibold transition ${n === v ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-brand-300'}`}>₹{v.toLocaleString('en-IN')}</button>
          ))}
        </div>
        <Field label="Note"><input className="input" value={note} onChange={(e) => setNote(e.target.value)} maxLength={255} /></Field>
        <p className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">That is about <b>{Math.floor(n / 0.2).toLocaleString('en-IN')}</b> WhatsApp messages at ₹0.20 each.</p>
        <div className="flex justify-end"><button className="btn-primary" disabled={busy || n < 1}>{busy && <Spinner />} Add {inr2(n)}</button></div>
      </form>
    </Modal>
  );
}

function MessageModal({ m, onClose }) {
  const w = fmtWhen(m.created_at);
  return (
    <Modal open onClose={onClose} title={`Message to ${m.party_name || fmtPhone(m.to_number)}`} size="max-w-xl">
      <dl className="mb-4 grid grid-cols-2 gap-3 text-sm">
        {[['Sent to', m.party_name || '—'], ['WhatsApp number', fmtPhone(m.to_number)], ['Date', w.date], ['Time', w.time],
          ['Purpose', PURPOSE_LABELS[m.purpose] || m.purpose], ['Related to', `${PARTY_LABELS[m.party_type] || 'Direct'}${m.ref_no ? ` · ${m.ref_no}` : ''}`],
          ['Sent by', m.sent_by_name || '—'], ['Cost', inr2(m.cost)]].map(([k, v]) => (
          <div key={k} className="rounded-xl bg-slate-50 p-3"><dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">{k}</dt><dd className="mt-0.5 font-medium text-slate-800">{v}</dd></div>
        ))}
      </dl>
      <div className="wa-chat rounded-xl p-3">
        <div className="ml-auto max-w-[92%] whitespace-pre-wrap break-words rounded-xl rounded-tr-sm bg-[#d9fdd3] px-3 py-2 text-[13px] leading-relaxed text-slate-800 shadow-sm">
          {m.message}
          <span className="mt-1 flex items-center justify-end gap-1 text-[10px] text-slate-500">{w.time} <CheckCheck className="h-3.5 w-3.5 text-sky-500" /></span>
        </div>
      </div>
    </Modal>
  );
}

function Pager({ page, limit, total, onPage }) {
  const pages = Math.max(1, Math.ceil(total / limit));
  return (
    <div className="mt-4 flex items-center justify-between gap-3 text-sm text-slate-500">
      <span>{total ? `${(page - 1) * limit + 1}–${Math.min(page * limit, total)} of ${total.toLocaleString('en-IN')}` : '0'}</span>
      <div className="flex items-center gap-2">
        <button className="btn-outline btn-sm" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Previous page"><ChevronLeft className="h-4 w-4" /></button>
        <span className="font-semibold text-slate-700">{page} / {pages}</span>
        <button className="btn-outline btn-sm" disabled={page >= pages} onClick={() => onPage(page + 1)} aria-label="Next page"><ChevronRight className="h-4 w-4" /></button>
      </div>
    </div>
  );
}

export default function WhatsAppWallet() {
  const [sum, setSum] = useState(null);
  const [tab, setTab] = useState('messages');
  const [msgs, setMsgs] = useState({ rows: [], total: 0, spent: 0 });
  const [txns, setTxns] = useState({ rows: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [tpage, setTpage] = useState(1);
  const [term, setTerm] = useState('');
  const [f, setF] = useState({ search: '', purpose: '', from: '', to: '' });
  const [viewing, setViewing] = useState(null);
  const [recharge, setRecharge] = useState(false);
  const [composer, setComposer] = useState(false);
  const limit = 25;

  useEffect(() => { const t = setTimeout(() => setF((x) => ({ ...x, search: term })), 350); return () => clearTimeout(t); }, [term]);
  useEffect(() => { setPage(1); }, [f]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(f).filter(([, v]) => v));
      const [s, m, t] = await Promise.all([
        api.get('/admin/whatsapp/wallet'),
        api.get('/admin/whatsapp/messages', { params: { ...params, page, limit } }),
        api.get('/admin/whatsapp/wallet/txns', { params: { page: tpage, limit } }),
      ]);
      setSum(s.data); setMsgs(m.data); setTxns(t.data);
    } catch (err) { toast.error(errMsg(err)); } finally { setLoading(false); }
  }, [f, page, tpage]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { window.addEventListener(WALLET_CHANGED, load); return () => window.removeEventListener(WALLET_CHANGED, load); }, [load]);

  const exportCsv = async () => {
    try {
      const params = Object.fromEntries(Object.entries(f).filter(([, v]) => v));
      const { data } = await api.get('/admin/whatsapp/messages', { params: { ...params, page: 1, limit: 500 } });
      downloadCSV('whatsapp-messages.csv', data.rows.map((r) => ({ ...r, purpose: PURPOSE_LABELS[r.purpose] || r.purpose, to_number: `+${r.to_number}` })), [
        { label: 'Date & time', key: 'created_at' }, { label: 'Name', key: 'party_name' }, { label: 'WhatsApp number', key: 'to_number' },
        { label: 'Purpose', key: 'purpose' }, { label: 'Reference', key: 'ref_no' }, { label: 'Message', key: 'message' },
        { label: 'Sent by', key: 'sent_by_name' }, { label: 'Cost (₹)', key: 'cost' },
      ]);
    } catch (err) { toast.error(errMsg(err)); }
  };

  if (!sum && loading) return <PageLoader />;
  const low = sum && sum.balance < 100;
  const usedPct = sum && sum.credited ? Math.min(100, (sum.spent / sum.credited) * 100) : 0;
  const left = sum ? Math.floor(sum.balance / (sum.price || 0.2)) : 0;
  const filtered = f.search || f.purpose || f.from || f.to;

  return (
    <>
      <PageHeader
        title="WhatsApp Wallet"
        subtitle={`Every WhatsApp message sent from the admin panel — ${inr2(sum?.price ?? 0.2)} is taken from the wallet for each one.`}
        actions={<>
          <button className="btn-outline" onClick={load} disabled={loading}><RotateCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh</button>
          <button className="btn-outline" onClick={() => setRecharge(true)}><Plus className="h-4 w-4" /> Add money</button>
          <button className="btn bg-[#25D366] text-white shadow-lg shadow-green-500/25 hover:bg-[#1ebe5a]" onClick={() => setComposer(true)}><Send className="h-4 w-4" /> New message</button>
        </>}
      />

      {/* Balance */}
      <div className="grid gap-4 lg:grid-cols-[1.3fr_2fr]">
        <div className={`gold-line animate-fade-up relative overflow-hidden rounded-3xl p-6 text-white shadow-xl ${low ? 'bg-gradient-to-br from-red-700 to-red-900' : 'bg-navy'}`}>
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
          <div className="relative flex items-center justify-between">
            <p className="flex items-center gap-2 text-sm font-semibold text-brand-100"><Wallet className="h-4 w-4" /> Wallet balance</p>
            <span className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold">{inr2(sum.price)} / message</span>
          </div>
          <p className="relative mt-3 text-4xl font-extrabold tracking-tight tabular-nums sm:text-5xl">₹<CountUp value={sum.balance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} /></p>
          <p className="relative mt-1 text-sm text-brand-100">≈ <b className="text-white">{left.toLocaleString('en-IN')}</b> messages left</p>
          <div className="relative mt-5 h-2 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-gradient-to-r from-accent-400 to-emerald-400 transition-all duration-1000" style={{ width: `${100 - usedPct}%` }} /></div>
          <div className="relative mt-2 flex justify-between text-xs text-brand-100"><span>Spent {inr2(sum.spent)}</span><span>Added {inr2(sum.credited)}</span></div>
        </div>

        <div className="stagger grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[
            { icon: PiggyBank, label: 'Added to wallet', value: inr2(sum.credited), tone: 'bg-emerald-50 text-emerald-600' },
            { icon: TrendingDown, label: 'Spent', value: inr2(sum.spent), tone: 'bg-red-50 text-red-600' },
            { icon: MessageCircle, label: 'Messages sent', value: sum.messages.toLocaleString('en-IN'), tone: 'bg-green-50 text-green-600' },
            { icon: CalendarDays, label: 'Today', value: sum.today.toLocaleString('en-IN'), tone: 'bg-sky-50 text-sky-600' },
            { icon: CalendarRange, label: 'This month', value: sum.month.toLocaleString('en-IN'), tone: 'bg-violet-50 text-violet-600' },
            { icon: Users, label: 'Numbers reached', value: sum.numbers.toLocaleString('en-IN'), tone: 'bg-amber-50 text-amber-600' },
          ].map((c) => (
            <div key={c.label} className="card card-hover p-4">
              <div className={`mb-3 inline-flex rounded-xl p-2.5 ${c.tone}`}><c.icon className="h-4.5 w-4.5" /></div>
              <p className="text-xs font-medium text-slate-500">{c.label}</p>
              <p className="mt-0.5 truncate text-lg font-extrabold text-slate-900 sm:text-xl">{c.value}</p>
            </div>
          ))}
        </div>
      </div>

      {low && (
        <p className="mt-4 flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
          <AlertTriangle className="h-5 w-5 shrink-0" /> The wallet is running low. When it can't pay {inr2(sum.price)}, WhatsApp messages cannot be sent until it is recharged.
          <button className="btn-danger btn-sm ml-auto shrink-0" onClick={() => setRecharge(true)}>Recharge</button>
        </p>
      )}

      {/* Sent for */}
      {sum.by_purpose.length > 0 && (
        <div className="card mt-4 p-4">
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">Sent for</p>
          <div className="flex flex-wrap gap-2">
            {sum.by_purpose.map((p) => (
              <button key={p.purpose} onClick={() => { setTab('messages'); setF((x) => ({ ...x, purpose: x.purpose === p.purpose ? '' : p.purpose })); }}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition hover:-translate-y-0.5 ${PURPOSE_COLORS[p.purpose] || PURPOSE_COLORS.general} ${f.purpose === p.purpose ? 'ring-2 ring-brand-500 ring-offset-1' : ''}`}>
                {PURPOSE_LABELS[p.purpose] || p.purpose} · {p.count} · {inr2(p.spent)}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="mt-6 flex gap-1 rounded-2xl bg-white p-1 shadow-sm ring-1 ring-slate-200 sm:inline-flex">
        {[['messages', `Messages sent (${msgs.total.toLocaleString('en-IN')})`], ['wallet', 'Wallet history']].map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className={`flex-1 rounded-xl px-4 py-2 text-sm font-semibold transition ${tab === k ? 'bg-brand-600 text-white shadow' : 'text-slate-600 hover:bg-slate-50'}`}>{l}</button>
        ))}
      </div>

      {tab === 'messages' ? (
        <div className="mt-4">
          <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_0.8fr_0.8fr_auto]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input className="input pl-9" placeholder="Search name, number, message…" value={term} onChange={(e) => setTerm(e.target.value)} aria-label="Search messages" />
            </div>
            <select className="input" value={f.purpose} onChange={(e) => setF({ ...f, purpose: e.target.value })} aria-label="Purpose">
              <option value="">Purpose: All</option>
              {PURPOSES.map((p) => <option key={p} value={p}>{PURPOSE_LABELS[p]}</option>)}
            </select>
            <input className="input" type="date" value={f.from} onChange={(e) => setF({ ...f, from: e.target.value })} aria-label="From date" title="From date" />
            <input className="input" type="date" value={f.to} onChange={(e) => setF({ ...f, to: e.target.value })} aria-label="To date" title="To date" />
            <button className="btn-outline" onClick={exportCsv} disabled={!msgs.total}><Download className="h-4 w-4" /> CSV</button>
          </div>
          {filtered && <p className="mb-3 text-sm text-slate-500">{msgs.total.toLocaleString('en-IN')} messages match · {inr2(msgs.spent)} spent on them · <button className="font-semibold text-brand-700 hover:underline" onClick={() => { setTerm(''); setF({ search: '', purpose: '', from: '', to: '' }); }}>Clear filters</button></p>}

          {msgs.rows.length ? (
            <>
              <div className="table-wrap"><table className="table">
                <thead><tr><th>Sent to</th><th>Date &amp; time</th><th>Purpose</th><th>Message</th><th>Sent by</th><th className="text-right">Cost</th></tr></thead>
                <tbody>{msgs.rows.map((m) => (
                  <tr key={m.id} className="cursor-pointer" onClick={() => setViewing(m)}>
                    <td>
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#25D366] to-emerald-600 text-sm font-bold text-white shadow">{(m.party_name || '#')[0].toUpperCase()}</span>
                        <span className="min-w-0"><span className="block font-semibold text-slate-900">{m.party_name || 'Unknown'}</span><span className="text-xs text-slate-500">{fmtPhone(m.to_number)}</span></span>
                      </div>
                    </td>
                    <td><When v={m.created_at} /></td>
                    <td>
                      <span className={`badge normal-case ${PURPOSE_COLORS[m.purpose] || PURPOSE_COLORS.general}`}>{PURPOSE_LABELS[m.purpose] || m.purpose}</span>
                      {m.ref_no && <span className="mt-1 block text-xs text-slate-400">{m.ref_no}</span>}
                    </td>
                    <td className="max-w-xs"><p className="line-clamp-2 text-slate-600">{m.message}</p></td>
                    <td className="whitespace-nowrap text-sm">{m.sent_by_name || '—'}</td>
                    <td className="whitespace-nowrap text-right font-semibold text-red-600">−{inr2(m.cost)}</td>
                  </tr>
                ))}</tbody>
              </table></div>
              <Pager page={page} limit={limit} total={msgs.total} onPage={setPage} />
            </>
          ) : <Empty title={filtered ? 'No messages match' : 'No WhatsApp messages yet'} text="Use the green WhatsApp button on enquiries, partners, leads and orders — or “New message” above." />}
        </div>
      ) : (
        <div className="mt-4">
          {txns.rows.length ? (
            <>
              <div className="table-wrap"><table className="table">
                <thead><tr><th>Entry</th><th>Date &amp; time</th><th>Details</th><th>By</th><th className="text-right">Amount</th></tr></thead>
                <tbody>{txns.rows.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <span className={`inline-flex items-center gap-2 font-semibold ${t.kind === 'credit' ? 'text-emerald-700' : 'text-red-600'}`}>
                        <span className={`flex h-8 w-8 items-center justify-center rounded-full ${t.kind === 'credit' ? 'bg-emerald-50' : 'bg-red-50'}`}>{t.kind === 'credit' ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}</span>
                        {t.kind === 'credit' ? 'Money added' : 'Message sent'}
                      </span>
                    </td>
                    <td><When v={t.created_at} /></td>
                    <td className="max-w-sm text-slate-600">{t.note || '—'}</td>
                    <td className="whitespace-nowrap">{t.created_by_name || (t.kind === 'credit' ? 'System' : '—')}</td>
                    <td className={`whitespace-nowrap text-right font-bold ${t.kind === 'credit' ? 'text-emerald-700' : 'text-red-600'}`}>{t.kind === 'credit' ? '+' : '−'}{inr2(t.amount)}</td>
                  </tr>
                ))}</tbody>
              </table></div>
              <Pager page={tpage} limit={limit} total={txns.total} onPage={setTpage} />
            </>
          ) : <Empty title="No wallet entries yet" />}
        </div>
      )}

      {viewing && <MessageModal m={viewing} onClose={() => setViewing(null)} />}
      {recharge && <RechargeModal onClose={() => setRecharge(false)} onDone={load} />}
      {composer && <WhatsAppSendModal purpose="general" partyType="other" onClose={() => setComposer(false)} />}
    </>
  );
}
