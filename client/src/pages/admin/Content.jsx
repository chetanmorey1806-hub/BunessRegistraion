import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { BadgeIndianRupee, CircleHelp, ExternalLink, House, Megaphone, MessageSquareQuote, Phone, Save, UsersRound } from 'lucide-react';
import { api, errMsg } from '../../lib/api';
import { useSite } from '../../context/SiteContext';
import { getList } from '../../lib/siteLists';
import ListEditor from '../../components/ListEditor';
import { PageHeader, PageLoader, Field, Spinner } from '../../components/ui';

const ICON_ITEM = [['icon', 'Icon', 'icon'], ['title', 'Title'], ['text', 'Text']];

// A group has plain `fields`, a repeating `list` (see lib/siteLists.js), or both.
const TABS = [
  { id: 'home', label: 'Home page', icon: House, view: '/', groups: [
    { title: 'Main headline (first slide)', hint: 'Text after " — " in the headline is shown on its own smaller line.', fields: [['hero_title', 'Headline'], ['hero_subtitle', 'Sub-text', 'textarea'], ['hero_rotating', 'Changing words (one per line)', 'textarea']] },
    { title: 'Other slides', list: 'hero_slides', itemName: 'slide', max: 6, item: [['image', 'Background photo', 'image'], ['eyebrow', 'Small label'], ['title', 'Headline'], ['text', 'Text', 'textarea'], ['points', 'Points (one per line)', 'textarea'], ['button', 'Button 1 text'], ['link', 'Button 1 link (e.g. /services)'], ['button2', 'Button 2 text'], ['link2', 'Button 2 link'], ['icon', 'Icon', 'icon']] },
    { title: 'Small floating cards near the form', list: 'hero_cards', itemName: 'card', max: 2, item: ICON_ITEM },
    { title: 'Statistics', fields: [['stat_clients', 'Happy clients'], ['stat_services', 'Services offered'], ['stat_partners', 'Business partners'], ['stat_cities', 'Cities served']] },
    { title: 'Why choose us', list: 'why_us', itemName: 'point', max: 8, item: ICON_ITEM },
    { title: 'How it works', list: 'steps', itemName: 'step', max: 4, item: ICON_ITEM },
  ] },
  { id: 'offer', label: 'Offer & call to action', icon: Megaphone, view: '/', groups: [
    { title: 'Offer banner', hint: 'Leave the headline empty to hide the banner.', fields: [['promo_badge', 'Label'], ['promo_title', 'Headline'], ['promo_highlight', 'Highlighted words after the headline'], ['promo_text', 'Text', 'textarea'], ['promo_price', 'Starting price (e.g. ₹6,999)'], ['promo_button', 'Button text'], ['promo_link', 'Button link']] },
    { title: 'Offer facts', list: 'promo_facts', itemName: 'fact', max: 3, item: ICON_ITEM },
    { title: 'Last banner on the home page', fields: [['cta_title', 'Headline'], ['cta_text', 'Text']] },
  ] },
  { id: 'reviews', label: 'Reviews', icon: MessageSquareQuote, view: '/', groups: [
    { title: 'Client reviews', hint: 'The first reviews here are samples. Use only real reviews, with the client’s permission.', list: 'testimonials', itemName: 'review', item: [['photo', 'Photo', 'image'], ['name', 'Name'], ['role', 'Role / business'], ['text', 'Review', 'textarea']] },
  ] },
  { id: 'about', label: 'About & team', icon: UsersRound, view: '/about', groups: [
    { title: 'About us', fields: [['about_text', 'About us text', 'textarea']] },
    { title: 'Team', hint: 'The first names and photos here are samples. Replace them with your real team.', list: 'team', itemName: 'team member', item: [['photo', 'Photo', 'image'], ['name', 'Name'], ['role', 'Role']] },
  ] },
  { id: 'pricing', label: 'Pricing', icon: BadgeIndianRupee, view: '/pricing', groups: [
    { title: 'Package types', hint: 'Each type is a tab on the Pricing page. "Service" is pre-selected when a customer chooses a package. The note is shown under the packages.', list: 'pricing_groups', itemName: 'package type', max: 8,
      item: (_form, services) => [['title', 'Name (e.g. GST)'], ['service', 'Service', 'select', services.map((s) => s.title)], ['text', 'Note under the packages', 'textarea']] },
    { title: 'Packages', hint: 'Prices are in ₹ without GST. Features: one per line.', list: 'pricing_plans', itemName: 'package', max: 40,
      item: (form) => [['group', 'Package type', 'select', getList(form, 'pricing_groups').map((g) => g.title).filter(Boolean)], ['title', 'Package name (e.g. Basic)'], ['text', 'Short line'], ['price', 'Price (₹)', 'number'], ['period', 'Period (e.g. / year) — optional'], ['points', 'Features (one per line)', 'textarea'], ['popular', 'Highlight as "Most popular"', 'check']] },
  ] },
  { id: 'faq', label: 'FAQ', icon: CircleHelp, view: '/faq', groups: [
    { title: 'Questions & answers', hint: 'Questions with the same topic are shown together. New topic = type a new name.', list: 'faqs', itemName: 'question', max: 100,
      item: [['group', 'Topic (e.g. GST)'], ['title', 'Question'], ['text', 'Answer', 'textarea']] },
  ] },
  { id: 'contact', label: 'Contact & social', icon: Phone, view: '/contact', groups: [
    { title: 'Contact & WhatsApp', fields: [['phone', 'Phone number'], ['whatsapp', 'WhatsApp number (with country code, e.g. 919876543210)'], ['email', 'Email'], ['office_hours', 'Office hours'], ['address', 'Office address', 'textarea'], ['map_query', 'Google Maps location (address or "lat,lng")']] },
    { title: 'Social links', hint: 'Icons without a link are hidden.', fields: [['facebook', 'Facebook URL'], ['instagram', 'Instagram URL'], ['linkedin', 'LinkedIn URL']] },
  ] },
];

export default function Content() {
  const { content, services, loading, reload } = useSite();
  const [form, setForm] = useState(content);
  const [changed, setChanged] = useState({});
  const [tab, setTab] = useState(TABS[0].id);
  const [busy, setBusy] = useState(false);
  const count = Object.keys(changed).length;
  useEffect(() => { setForm(content); setChanged({}); }, [content]);
  useEffect(() => {
    if (!count) return undefined;
    const warn = (e) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [count]);

  const set = (key, value) => { setForm((f) => ({ ...f, [key]: value })); setChanged((c) => ({ ...c, [key]: value })); };
  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    // Only what was edited is sent, so untouched text is never overwritten.
    try { const { data } = await api.put('/admin/content', changed); toast.success(data.message); await reload(); } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  if (loading) return <PageLoader />;
  const active = TABS.find((t) => t.id === tab);

  return (
    <form onSubmit={save}>
      <PageHeader title="Website Content" subtitle="Everything here is shown on the public website. Changes go live when you save."
        actions={<>
          <a href={active.view} target="_blank" rel="noreferrer" className="btn-outline"><ExternalLink className="h-4 w-4" /> View page</a>
          <button className="btn-primary" disabled={busy || !count}>{busy ? <Spinner /> : <Save className="h-4 w-4" />} Save changes</button>
        </>} />
      <div role="tablist" aria-label="Website sections" className="tab-row mb-6">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`tab-chip ${tab === id ? 'is-on' : ''}`}><Icon className="h-4 w-4" /> {label}</button>
        ))}
      </div>
      <div key={tab} className="stagger grid items-start gap-6 xl:grid-cols-2">
        {active.groups.map((g) => (
          <div key={g.title} className="card space-y-4 p-5 sm:p-6">
            <div><h2 className="font-bold">{g.title}</h2>{g.hint && <p className="mt-1 text-xs text-slate-500">{g.hint}</p>}</div>
            {g.fields?.map(([key, label, type]) => (
              <Field key={key} label={label}>
                {type === 'textarea'
                  ? <textarea className="input min-h-24" value={form[key] || ''} onChange={(e) => set(key, e.target.value)} />
                  : <input className="input" value={form[key] || ''} onChange={(e) => set(key, e.target.value)} />}
              </Field>
            ))}
            {g.list && <ListEditor items={getList(form, g.list)} onChange={(items) => set(g.list, JSON.stringify(items))} fields={typeof g.item === 'function' ? g.item(form, services) : g.item} itemName={g.itemName} max={g.max} />}
          </div>
        ))}
      </div>
      {count > 0 && (
        <div className="save-bar">
          <p className="text-sm font-semibold text-white">Unsaved changes</p>
          <button type="button" className="btn btn-sm text-brand-100 hover:bg-white/10" onClick={() => { setForm(content); setChanged({}); }}>Undo</button>
          <button className="btn-accent btn-sm" disabled={busy}>{busy && <Spinner className="h-4 w-4" />} Save</button>
        </div>
      )}
    </form>
  );
}
