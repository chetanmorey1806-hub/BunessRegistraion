import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, ExternalLink, Star, Eye, Bold, Heading2, List, Link2, ImagePlus } from 'lucide-react';
import { api, errMsg } from '../../lib/api';
import { useFetch } from '../../lib/useFetch';
import { PageHeader, PageLoader, Modal, Field, Spinner, Empty } from '../../components/ui';
import Filters from '../../components/Filters';
import { uploadSiteImage } from '../../components/ListEditor';
import { ARTICLE_CATEGORIES, ArticleBody, articleDate, articleImage, categoryTone } from '../../lib/articles';

const IMAGES = ['banner-startup', 'slide-tax', 'banner-analytics', 'banner-workspace', 'banner-professional', 'cat-compliance', 'cat-licenses', 'banner-city', 'slide-registration', 'slide-experts', 'consultation', 'office', 'about-team', 'services-hero', 'gallery-1', 'gallery-2', 'gallery-3'].map((n) => `/images/${n}.jpg`);

const toLocalInput = (d) => (d ? String(d).replace(' ', 'T').slice(0, 16) : '');
const nowLocal = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); };
const EMPTY = { title: '', slug: '', category: ARTICLE_CATEGORIES[0], cover_image: IMAGES[0], author: 'Team RegisterNow', excerpt: '', content: '', published_at: '', is_published: true, is_featured: false };

function ArticleForm({ article, onClose, onSaved }) {
  const [form, setForm] = useState(() => (article.id
    ? { ...EMPTY, ...article, excerpt: article.excerpt || '', cover_image: article.cover_image || '', published_at: toLocalInput(article.published_at), is_published: !!article.is_published, is_featured: !!article.is_featured }
    : { ...EMPTY, published_at: nowLocal() }));
  const [tab, setTab] = useState('write');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const [coverBusy, setCoverBusy] = useState(false);
  const uploadCover = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setCoverBusy(true);
    try { const url = await uploadSiteImage(file); setForm((f) => ({ ...f, cover_image: url })); } catch (err) { toast.error(errMsg(err)); } finally { setCoverBusy(false); }
  };
  const words = form.content.trim() ? form.content.trim().split(/\s+/).length : 0;

  // Toolbar: wrap the selection or insert a line prefix in the textarea
  const insert = (kind) => {
    const ta = document.getElementById('article-content');
    const { selectionStart: a, selectionEnd: b, value } = ta;
    const sel = value.slice(a, b);
    let text; let caret;
    if (kind === 'bold') { text = `**${sel || 'bold text'}**`; caret = a + text.length; }
    else if (kind === 'h2') { text = `\n\n## ${sel || 'Heading'}\n\n`; caret = a + text.length; }
    else if (kind === 'list') { text = `\n\n${(sel || 'First point\nSecond point').split('\n').map((l) => `- ${l}`).join('\n')}\n\n`; caret = a + text.length; }
    else { text = `[${sel || 'link text'}](/services)`; caret = a + text.length; }
    const next = value.slice(0, a) + text + value.slice(b);
    setForm((f) => ({ ...f, content: next.replace(/\n{3,}/g, '\n\n') }));
    requestAnimationFrame(() => { ta.focus(); ta.setSelectionRange(Math.min(caret, next.length), Math.min(caret, next.length)); });
  };

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = article.id ? await api.put(`/admin/articles/${article.id}`, form) : await api.post('/admin/articles', form);
      toast.success(res.data.message);
      onSaved();
      onClose();
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <Modal open onClose={onClose} title={article.id ? 'Edit article' : 'Write a new article'} size="max-w-5xl">
      <form onSubmit={save} className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-4">
          <Field label="Title" required><input className="input text-base font-semibold" value={form.title} onChange={set('title')} required maxLength={200} placeholder="e.g. 5 things to know before registering a company" /></Field>
          <Field label="Short summary (shown on cards and in Google)"><textarea className="input min-h-16" maxLength={400} value={form.excerpt} onChange={set('excerpt')} /></Field>
          <div>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex rounded-xl bg-slate-100 p-1 text-sm font-semibold">
                {['write', 'preview'].map((t) => <button type="button" key={t} onClick={() => setTab(t)} className={`rounded-lg px-3 py-1 capitalize transition ${tab === t ? 'bg-white text-brand-700 shadow' : 'text-slate-500'}`}>{t}</button>)}
              </div>
              {tab === 'write' && (
                <div className="flex gap-1">
                  {[['bold', Bold, 'Bold'], ['h2', Heading2, 'Heading'], ['list', List, 'Bullet list'], ['link', Link2, 'Link']].map(([k, Icon, t]) => (
                    <button type="button" key={k} onClick={() => insert(k)} title={t} aria-label={t} className="rounded-lg p-2 text-slate-500 ring-1 ring-slate-200 hover:bg-brand-50 hover:text-brand-700"><Icon className="h-4 w-4" /></button>
                  ))}
                </div>
              )}
            </div>
            {tab === 'write' ? (
              <textarea id="article-content" className="input min-h-[22rem] font-mono text-sm leading-relaxed" value={form.content} onChange={set('content')} required placeholder={'Write your article here.\n\nLeave an empty line between paragraphs.\n\n## A heading\n\n- A bullet point\n- Another point\n\nUse **bold** for important words.'} />
            ) : (
              <div className="max-h-[28rem] min-h-[22rem] overflow-y-auto rounded-xl border border-slate-200 bg-white p-5">
                {form.content.trim() ? <ArticleBody content={form.content} /> : <p className="text-sm text-slate-400">Nothing to preview yet.</p>}
              </div>
            )}
            <p className="mt-1.5 text-xs text-slate-400">{words} words · about {Math.max(1, Math.round(words / 200))} min read · empty line = new paragraph, ## = heading, - = bullet, **bold**</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <p className="mb-1.5 text-sm font-medium text-slate-700">Cover image</p>
            <img src={form.cover_image || '/images/banner-city.jpg'} alt="" className="aspect-[16/9] w-full rounded-xl object-cover ring-1 ring-slate-200" />
            <div className="mt-2 grid grid-cols-6 gap-1.5">
              {IMAGES.slice(0, 12).map((src) => (
                <button type="button" key={src} onClick={() => setForm({ ...form, cover_image: src })} className={`overflow-hidden rounded-md ring-2 transition ${form.cover_image === src ? 'ring-brand-600' : 'ring-transparent hover:ring-brand-200'}`} aria-label="Use this image">
                  <img src={src} alt="" className="aspect-square w-full object-cover" loading="lazy" />
                </button>
              ))}
            </div>
            <div className="mt-2 flex gap-2">
              <label className={`btn-outline btn-sm shrink-0 cursor-pointer ${coverBusy ? 'pointer-events-none opacity-60' : ''}`}>
                {coverBusy ? <Spinner className="h-4 w-4" /> : <ImagePlus className="h-4 w-4" />} Upload
                <input type="file" accept=".jpg,.jpeg,.png,.webp" className="hidden" onChange={uploadCover} />
              </label>
              <input className="input text-xs" value={form.cover_image} onChange={set('cover_image')} placeholder="or paste an image link" aria-label="Cover image link" />
            </div>
          </div>
          <Field label="Category">
            <input className="input" list="article-cats" value={form.category} onChange={set('category')} required />
            <datalist id="article-cats">{ARTICLE_CATEGORIES.map((c) => <option key={c} value={c} />)}</datalist>
          </Field>
          <Field label="URL slug"><input className="input" value={form.slug} onChange={set('slug')} placeholder="made from the title" /></Field>
          <Field label="Author"><input className="input" value={form.author} onChange={set('author')} /></Field>
          <Field label="Publish date"><input className="input" type="datetime-local" value={form.published_at} onChange={set('published_at')} /></Field>
          <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" className="h-4 w-4 accent-brand-600" checked={form.is_published} onChange={set('is_published')} /> Published (visible on website)</label>
          <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" className="h-4 w-4 accent-brand-600" checked={form.is_featured} onChange={set('is_featured')} /> Featured (shown big at the top)</label>
          <div className="flex gap-2 pt-2">
            <button type="button" className="btn-outline flex-1" onClick={onClose}>Cancel</button>
            <button className="btn-primary flex-1" disabled={busy}>{busy && <Spinner />} {form.is_published ? 'Publish' : 'Save draft'}</button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

export default function Articles() {
  const { data, loading, reload } = useFetch('/admin/articles', null, []);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  const list = useMemo(() => data.filter((a) =>
    (!search || `${a.title} ${a.category}`.toLowerCase().includes(search.toLowerCase())) &&
    (!status || (status === 'published' ? a.is_published : !a.is_published)),
  ), [data, search, status]);

  const patch = async (a, body, msg) => {
    try { await api.put(`/admin/articles/${a.id}`, body); toast.success(msg); reload(); } catch (err) { toast.error(errMsg(err)); }
  };
  const remove = async (a) => {
    if (!confirm(`Delete the article "${a.title}"? This cannot be undone.`)) return;
    try { await api.delete(`/admin/articles/${a.id}`); toast.success('Article deleted.'); reload(); } catch (err) { toast.error(errMsg(err)); }
  };
  const views = data.reduce((s, a) => s + a.views, 0);
  const future = (a) => new Date(String(a.published_at).replace(' ', 'T')) > new Date();

  return (
    <>
      <PageHeader
        title="Articles"
        subtitle={`${data.filter((a) => a.is_published).length} published · ${data.filter((a) => !a.is_published).length} draft(s) · ${views.toLocaleString('en-IN')} total views`}
        actions={<button onClick={() => setEditing({})} className="btn-primary"><Plus className="h-4 w-4" /> Write article</button>}
      />
      <Filters onSearch={setSearch} selects={[{ label: 'Status', value: status, onChange: setStatus, options: ['published', 'draft'] }]} />
      {loading ? <PageLoader /> : list.length ? (
        <div className="table-wrap"><table className="table">
          <thead><tr><th>Article</th><th>Category</th><th>Published</th><th>Views</th><th>Status</th><th /></tr></thead>
          <tbody>{list.map((a) => (
            <tr key={a.id}>
              <td>
                <div className="flex items-center gap-3">
                  <img src={articleImage(a)} alt="" className="h-11 w-16 shrink-0 rounded-lg object-cover" />
                  <div className="min-w-0">
                    <p className="line-clamp-2 font-medium text-slate-900">{a.is_featured ? <Star className="mr-1 inline h-3.5 w-3.5 fill-accent-500 text-accent-500" /> : null}{a.title}</p>
                    <p className="truncate text-xs text-slate-400">/articles/{a.slug}</p>
                  </div>
                </div>
              </td>
              <td><span className={`badge whitespace-nowrap ring-1 ${categoryTone(a.category)}`}>{a.category}</span></td>
              <td className="whitespace-nowrap">{articleDate(a.published_at)}{a.is_published && future(a) ? <span className="block text-xs text-amber-600">Scheduled</span> : null}</td>
              <td><span className="flex items-center gap-1"><Eye className="h-3.5 w-3.5 text-slate-400" />{a.views}</span></td>
              <td>
                <button onClick={() => patch(a, { is_published: !a.is_published }, a.is_published ? 'Moved to drafts.' : 'Article published.')} className={`badge cursor-pointer ${a.is_published ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`} title="Click to change">
                  {a.is_published ? 'Published' : 'Draft'}
                </button>
              </td>
              <td className="whitespace-nowrap text-right">
                <button onClick={() => patch(a, { is_featured: !a.is_featured }, a.is_featured ? 'Removed from featured.' : 'Marked as featured.')} className={`btn-ghost btn-sm ${a.is_featured ? 'text-accent-600' : ''}`} title={a.is_featured ? 'Unfeature' : 'Feature'}><Star className={`h-4 w-4 ${a.is_featured ? 'fill-accent-500' : ''}`} /></button>
                {a.is_published ? <a href={`/articles/${a.slug}`} target="_blank" rel="noreferrer" className="btn-ghost btn-sm" title="View"><ExternalLink className="h-4 w-4" /></a> : null}
                <button onClick={() => setEditing(a)} className="btn-ghost btn-sm" title="Edit"><Pencil className="h-4 w-4" /></button>
                <button onClick={() => remove(a)} className="btn-ghost btn-sm text-red-600" title="Delete"><Trash2 className="h-4 w-4" /></button>
              </td>
            </tr>
          ))}</tbody>
        </table></div>
      ) : <Empty title="No articles" text={data.length ? 'No article matches your filters.' : 'Write your first article to share tips with your visitors.'} action={!data.length && <button onClick={() => setEditing({})} className="btn-primary"><Plus className="h-4 w-4" /> Write article</button>} />}
      {editing && <ArticleForm article={editing} onClose={() => setEditing(null)} onSaved={reload} />}
    </>
  );
}
