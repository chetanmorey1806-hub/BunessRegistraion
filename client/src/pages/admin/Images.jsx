import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { ImagePlus, Copy, Trash2, Search, ExternalLink } from 'lucide-react';
import { api, errMsg } from '../../lib/api';
import { useFetch } from '../../lib/useFetch';
import { uploadSiteImage } from '../../components/ListEditor';
import { PageHeader, PageLoader, Spinner, Empty } from '../../components/ui';

const imageUrl = (name) => `${api.defaults.baseURL}/images/${name}`;
const size = (b) => (b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
const date = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

/** All photos uploaded for the public website: upload, copy link, delete. */
export default function Images() {
  const { data, loading, reload } = useFetch('/admin/images', null, []);
  const ref = useRef(null);
  const [busy, setBusy] = useState(0);
  const [term, setTerm] = useState('');
  const [show, setShow] = useState('all');

  const upload = async (e) => {
    const files = [...e.target.files];
    e.target.value = '';
    let ok = 0;
    for (const [i, f] of files.entries()) {
      setBusy(files.length - i);
      try { await uploadSiteImage(f); ok += 1; } catch (err) { toast.error(`${f.name}: ${errMsg(err)}`); }
    }
    setBusy(0);
    if (ok) { toast.success(ok === 1 ? 'Photo uploaded.' : `${ok} photos uploaded.`); reload(); }
  };
  const copy = async (name) => {
    try { await navigator.clipboard.writeText(imageUrl(name)); toast.success('Image link copied. Paste it where an image link is asked.'); }
    catch { toast.error('Could not copy. Open the image and copy its address.'); }
  };
  const remove = async (img) => {
    const inUse = img.used_in.length > 0;
    if (!confirm(inUse
      ? `This photo is used in:\n• ${img.used_in.join('\n• ')}\n\nDeleting it will leave an empty space there. Delete anyway?`
      : 'Delete this photo? This cannot be undone.')) return;
    try { const { data: r } = await api.delete(`/admin/images/${img.name}`, { params: inUse ? { force: 1 } : {} }); toast.success(r.message); reload(); }
    catch (err) { toast.error(errMsg(err)); }
  };

  const list = data.filter((i) => (show === 'all' || (show === 'used' ? i.used_in.length : !i.used_in.length))
    && (!term || `${i.name} ${i.used_in.join(' ')}`.toLowerCase().includes(term.toLowerCase())));

  return (
    <>
      <PageHeader title="Images" subtitle="Photos uploaded for the website: slides, team, reviews and article covers. Upload here, then copy the link or pick the photo in Website Content / Articles."
        actions={<button className="btn-primary whitespace-nowrap" onClick={() => ref.current.click()} disabled={!!busy}>{busy ? <><Spinner /> Uploading {busy}…</> : <><ImagePlus className="h-4 w-4" /> Upload photos</>}</button>} />
      <input ref={ref} type="file" multiple accept=".jpg,.jpeg,.png,.webp" className="hidden" onChange={upload} aria-label="Upload photos" />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="has-icon block flex-1"><Search className="field-icon" aria-hidden="true" /><input className="input" placeholder="Search by name or where it is used…" value={term} onChange={(e) => setTerm(e.target.value)} aria-label="Search images" /></label>
        <div className="tab-row !mb-0" role="tablist" aria-label="Filter">
          {[['all', `All (${data.length})`], ['used', 'In use'], ['unused', 'Not used']].map(([id, label]) => (
            <button key={id} role="tab" aria-selected={show === id} className={`tab-chip ${show === id ? 'is-on' : ''}`} onClick={() => setShow(id)}>{label}</button>
          ))}
        </div>
      </div>

      {loading ? <PageLoader /> : !list.length ? (
        <Empty title={data.length ? 'No photos match' : 'No photos uploaded yet'} text="JPG, PNG or WebP, up to 5 MB each. You can choose several at once." />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
          {list.map((img) => (
            <figure key={img.name} className="card group overflow-hidden p-0">
              <a href={imageUrl(img.name)} target="_blank" rel="noreferrer" className="relative block aspect-[4/3] bg-slate-100">
                <img src={imageUrl(img.name)} alt="" loading="lazy" className="h-full w-full object-cover" />
                <span className="absolute right-2 top-2 rounded-full bg-black/50 p-1.5 text-white opacity-0 transition group-hover:opacity-100"><ExternalLink className="h-3.5 w-3.5" /></span>
              </a>
              <figcaption className="space-y-2 p-3">
                <p className="text-xs text-slate-500">{size(img.size)} · {date(img.uploaded_at)}</p>
                {img.used_in.length
                  ? <p className="line-clamp-2 text-xs font-medium text-emerald-700" title={img.used_in.join('\n')}>In use: {img.used_in.join(', ')}</p>
                  : <p className="text-xs text-slate-400">Not used anywhere</p>}
                <div className="flex gap-1.5">
                  <button className="btn-outline btn-sm flex-1" onClick={() => copy(img.name)}><Copy className="h-3.5 w-3.5" /> Copy link</button>
                  <button className="btn-ghost btn-sm text-red-600" onClick={() => remove(img)} aria-label="Delete photo"><Trash2 className="h-4 w-4" /></button>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </>
  );
}
