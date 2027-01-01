import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { ArrowDown, ArrowUp, ImagePlus, Plus, Trash2 } from 'lucide-react';
import { api, errMsg } from '../lib/api';
import { LIST_ICONS, listIcon } from '../lib/siteLists';
import { Field, Spinner } from './ui';

/** Uploads one photo for the public website and returns its address. */
export async function uploadSiteImage(file) {
  const fd = new FormData();
  fd.append('image', file);
  const { data } = await api.post('/admin/images', fd);
  return `${api.defaults.baseURL}/images/${data.name}`;
}

/** Photo with preview and upload. The value is the image address. */
export function ImageField({ label, value, onChange }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const pick = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    try {
      onChange(await uploadSiteImage(file));
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  return (
    <div>
      <span className="label">{label}</span>
      <div className="flex items-center gap-3">
        {value ? <img src={value} alt="" className="h-16 w-16 shrink-0 rounded-xl border border-slate-200 object-cover" /> : <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-400"><ImagePlus className="h-5 w-5" /></span>}
        <div>
          <button type="button" className="btn-outline btn-sm" onClick={() => ref.current.click()} disabled={busy}>{busy ? <Spinner className="h-4 w-4" /> : <ImagePlus className="h-4 w-4" />} {value ? 'Change photo' : 'Upload photo'}</button>
          <p className="mt-1 text-xs text-slate-400">JPG, PNG or WebP, up to 5 MB</p>
        </div>
        <input ref={ref} type="file" accept=".jpg,.jpeg,.png,.webp" className="hidden" onChange={pick} aria-label={label} />
      </div>
    </div>
  );
}

function IconField({ label, value, onChange }) {
  return (
    <div>
      <span className="label">{label}</span>
      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={label}>
        {Object.keys(LIST_ICONS).map((name) => {
          const Icon = listIcon(name);
          return <button key={name} type="button" role="radio" aria-checked={value === name} aria-label={name} onClick={() => onChange(name)} className={`rounded-lg p-2 transition ${value === name ? 'scale-110 bg-brand-600 text-white shadow-md' : 'bg-slate-100 text-slate-500 hover:bg-brand-50 hover:text-brand-700'}`}><Icon className="h-4 w-4" /></button>;
        })}
      </div>
    </div>
  );
}

/**
 * Add / edit / reorder / delete repeating items.
 * fields: [key, label, type, options] with type text | textarea | number | image | icon | check | select (options = list of choices).
 */
export default function ListEditor({ items, onChange, fields, itemName = 'item', max = 12 }) {
  const [open, setOpen] = useState(-1);
  const update = (i, key, v) => onChange(items.map((x, j) => (j === i ? { ...x, [key]: v } : x)));
  const move = (i, by) => {
    const next = [...items];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    onChange(next);
    setOpen(open === i ? i + by : open === i + by ? i : open);
  };
  const remove = (i) => {
    if (!confirm(`Delete this ${itemName}?`)) return;
    onChange(items.filter((_, j) => j !== i));
    setOpen(-1);
  };
  const image = fields.find((f) => f[2] === 'image')?.[0];

  return (
    <div className="space-y-2.5">
      {items.map((item, i) => {
        const Icon = listIcon(item.icon);
        return (
          <div key={i} className={`overflow-hidden rounded-xl border transition ${open === i ? 'border-brand-300 shadow-md' : 'border-slate-200'}`}>
            <div className="flex items-center gap-1 p-2">
              <button type="button" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} className="flex min-w-0 flex-1 items-center gap-3 rounded-lg p-1 text-left">
                {image && item[image] ? <img src={item[image]} alt="" className="h-9 w-9 shrink-0 rounded-lg object-cover" /> : <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600"><Icon className="h-4 w-4" /></span>}
                <span className="min-w-0"><span className="block truncate text-sm font-semibold text-slate-900">{item.title || item.name || `New ${itemName}`}</span><span className="block truncate text-xs text-slate-500">{item.role || item.text}</span></span>
              </button>
              <button type="button" className="btn-ghost btn-sm !px-2" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up"><ArrowUp className="h-4 w-4" /></button>
              <button type="button" className="btn-ghost btn-sm !px-2" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Move down"><ArrowDown className="h-4 w-4" /></button>
              <button type="button" className="btn-ghost btn-sm !px-2 text-red-600" onClick={() => remove(i)} aria-label={`Delete ${itemName}`}><Trash2 className="h-4 w-4" /></button>
            </div>
            {open === i && (
              <div className="animate-fade-in space-y-4 border-t border-slate-100 p-4">
                {fields.map(([key, label, type, options]) => {
                  if (type === 'check') return <label key={key} className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" className="h-4 w-4 accent-brand-600" checked={item[key] === true || item[key] === 'yes'} onChange={(e) => update(i, key, e.target.checked)} /> {label}</label>;
                  if (type === 'select') return <Field key={key} label={label}><select className="input" value={item[key] || ''} onChange={(e) => update(i, key, e.target.value)}><option value="">Choose…</option>{(options || []).map((o) => <option key={o}>{o}</option>)}</select></Field>;
                  if (type === 'image') return <ImageField key={key} label={label} value={item[key]} onChange={(v) => update(i, key, v)} />;
                  if (type === 'icon') return <IconField key={key} label={label} value={item[key]} onChange={(v) => update(i, key, v)} />;
                  const props = { className: `input ${type === 'textarea' ? 'min-h-24' : ''}`, value: item[key] ?? '', onChange: (e) => update(i, key, e.target.value) };
                  return <Field key={key} label={label}>{type === 'textarea' ? <textarea {...props} /> : <input {...props} type={type === 'number' ? 'number' : 'text'} min={type === 'number' ? 0 : undefined} />}</Field>;
                })}
              </div>
            )}
          </div>
        );
      })}
      {!items.length && <p className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-sm text-slate-500">No items. This section is hidden on the website.</p>}
      {items.length < max && <button type="button" className="btn-outline btn-sm" onClick={() => { onChange([...items, {}]); setOpen(items.length); }}><Plus className="h-4 w-4" /> Add {itemName}</button>}
    </div>
  );
}
