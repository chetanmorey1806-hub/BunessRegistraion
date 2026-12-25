import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { MessageCircle, Wallet, AlertTriangle, ExternalLink, CheckCheck } from 'lucide-react';
import { api, errMsg } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useSite } from '../context/SiteContext';
import { Modal, Field, Spinner } from './ui';
import { PURPOSE_LABELS, fillTemplate, blanksIn, walletChanged, inr2 } from '../lib/whatsapp';

/** WhatsApp-style text: *bold*, _italic_, ~strike~ and line breaks. */
function WaText({ text }) {
  const parts = String(text).split(/(\*[^*\n]+\*|_[^_\n]+_|~[^~\n]+~)/g);
  return parts.map((p, i) => {
    if (/^\*[^*]+\*$/.test(p)) return <strong key={i}>{p.slice(1, -1)}</strong>;
    if (/^_[^_]+_$/.test(p)) return <em key={i}>{p.slice(1, -1)}</em>;
    if (/^~[^~]+~$/.test(p)) return <s key={i}>{p.slice(1, -1)}</s>;
    return <span key={i}>{p}</span>;
  });
}

/**
 * The send dialog. Every message is saved (to whom, name, date & time, what for)
 * and ₹0.20 is taken from the WhatsApp wallet; then WhatsApp opens with the text ready.
 */
export function WhatsAppSendModal({ to, name, partyType = 'other', partyId, purpose = 'general', refNo, vars = {}, onClose, onSent }) {
  const { user } = useAuth();
  const { content } = useSite();
  const [templates, setTemplates] = useState(null);
  const [templateId, setTemplateId] = useState('');
  const [number, setNumber] = useState(to || '');
  const [person, setPerson] = useState(name || '');
  const [text, setText] = useState('');
  const [wallet, setWallet] = useState(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(null);

  const allVars = useMemo(() => ({
    admin_name: user?.name, company_phone: content?.phone,
    login_link: `${window.location.origin}/partner/login`, website: window.location.origin,
    ...vars, name: person,
  }), [user, content, vars, person]);

  useEffect(() => {
    api.get('/admin/whatsapp/templates', { params: { active: 1 } }).then((r) => {
      setTemplates(r.data);
      const t = r.data.find((x) => x.purpose === purpose) || r.data.find((x) => x.purpose === 'general') || r.data[0];
      if (t) setTemplateId(String(t.id));
    }).catch((err) => { toast.error(errMsg(err)); setTemplates([]); });
    api.get('/admin/whatsapp/wallet').then((r) => setWallet(r.data)).catch(() => {});
  }, [purpose]);

  const template = templates?.find((t) => String(t.id) === String(templateId));
  // Refill the message from the template (and the name typed above) until the admin edits it by hand.
  const [edited, setEdited] = useState(false);
  useEffect(() => { if (template && !edited) setText(fillTemplate(template.body, allVars)); }, [template, allVars]); // eslint-disable-line react-hooks/exhaustive-deps
  const pickTemplate = (id) => { setEdited(false); setTemplateId(id); };

  const blanks = blanksIn(text);
  const price = wallet?.price ?? 0.2;
  const low = wallet && wallet.balance < price;
  const canSend = number.trim() && text.trim() && !blanks.length && !low && !busy;

  const send = async () => {
    // Open the tab first (inside the click) so the browser does not block it as a pop-up.
    const win = window.open('about:blank', '_blank');
    setBusy(true);
    try {
      const { data } = await api.post('/admin/whatsapp/send', {
        to: number, name: person, party_type: partyType, party_id: partyId, ref_no: refNo,
        purpose: template?.purpose || purpose, template_id: template?.id, message: text,
      });
      if (win) { win.opener = null; win.location.href = data.link; }
      setSent(data);
      walletChanged();
      onSent?.(data);
      toast.success(`Sent to ${person || 'customer'} — ${inr2(data.cost)} taken. Balance ${inr2(data.balance)}`);
      if (win) onClose();
    } catch (err) {
      win?.close();
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open onClose={onClose} title={<span className="flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#25D366] text-white"><MessageCircle className="h-4 w-4" /></span>Send WhatsApp</span>} size="max-w-2xl">
      {sent ? (
        <div className="py-4 text-center">
          <CheckCheck className="mx-auto h-12 w-12 text-[#25D366]" />
          <p className="mt-3 font-semibold text-slate-900">Message saved — {inr2(sent.cost)} taken from the wallet.</p>
          <p className="text-sm text-slate-500">Your browser blocked the new tab. Open WhatsApp here:</p>
          <a href={sent.link} target="_blank" rel="noreferrer" className="btn mt-4 bg-[#25D366] text-white hover:bg-[#1ebe5a]" onClick={onClose}><ExternalLink className="h-4 w-4" /> Open WhatsApp</a>
        </div>
      ) : templates === null ? (
        <div className="flex justify-center py-10"><Spinner className="h-6 w-6 text-brand-600" /></div>
      ) : (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Name" required><input className="input" value={person} onChange={(e) => setPerson(e.target.value)} placeholder="Customer name" /></Field>
            <Field label="WhatsApp number" required><input className="input" value={number} onChange={(e) => setNumber(e.target.value)} placeholder="98765 43210" inputMode="tel" /></Field>
          </div>
          <Field label="Template">
            <select className="input" value={templateId} onChange={(e) => pickTemplate(e.target.value)}>
              {templates.map((t) => { const l = PURPOSE_LABELS[t.purpose] || t.purpose; return <option key={t.id} value={t.id}>{t.name === l ? t.name : `${t.name} — ${l}`}</option>; })}
            </select>
          </Field>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Message (you can edit it)">
              <textarea className="input min-h-56 font-mono text-[13px] leading-relaxed" value={text} onChange={(e) => { setEdited(true); setText(e.target.value); }} />
            </Field>
            <div>
              <span className="label">Preview</span>
              <div className="wa-chat min-h-56 rounded-xl p-3">
                <div className="animate-fade-up relative ml-auto max-w-[92%] whitespace-pre-wrap break-words rounded-xl rounded-tr-sm bg-[#d9fdd3] px-3 py-2 text-[13px] leading-relaxed text-slate-800 shadow-sm">
                  <WaText text={text || ' '} />
                  <span className="mt-1 flex items-center justify-end gap-1 text-[10px] text-slate-500">{new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })} <CheckCheck className="h-3.5 w-3.5 text-sky-500" /></span>
                </div>
              </div>
            </div>
          </div>
          {blanks.length > 0 && (
            <p className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-800"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> Please fill in: {blanks.join(', ')}</p>
          )}
          <div className={`flex flex-col gap-3 rounded-xl p-3 sm:flex-row sm:items-center sm:justify-between ${low ? 'bg-red-50 text-red-700' : 'bg-slate-50 text-slate-600'}`}>
            <p className="flex items-center gap-2 text-sm"><Wallet className="h-4 w-4" />
              {wallet ? (low ? `Wallet balance ${inr2(wallet.balance)} — please recharge to send.` : <>{inr2(price)} will be taken · Balance <b className="text-slate-900">{inr2(wallet.balance)}</b></>) : 'Checking wallet…'}
            </p>
            <button className="btn bg-[#25D366] text-white shadow-lg shadow-green-500/25 hover:bg-[#1ebe5a]" disabled={!canSend} onClick={send}>
              {busy ? <Spinner /> : <MessageCircle className="h-4 w-4" />} Send on WhatsApp
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}

/** Small green WhatsApp icon button that opens the send dialog. */
export default function WhatsAppSend({ className = 'btn-ghost btn-sm text-green-600', label, ...props }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={className} title="Send WhatsApp (₹0.20)" onClick={() => setOpen(true)}>
        <MessageCircle className="h-4 w-4" />{label && <span>{label}</span>}
      </button>
      {open && <WhatsAppSendModal {...props} onClose={() => setOpen(false)} />}
    </>
  );
}
