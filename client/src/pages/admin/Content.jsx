import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { api, errMsg } from '../../lib/api';
import { useSite } from '../../context/SiteContext';
import { PageHeader, Field, Spinner } from '../../components/ui';

const GROUPS = [
  { title: 'Home page hero', fields: [['hero_title', 'Hero headline'], ['hero_subtitle', 'Hero sub-text', 'textarea']] },
  { title: 'About', fields: [['about_text', 'About us text', 'textarea']] },
  { title: 'Statistics', fields: [['stat_clients', 'Happy clients'], ['stat_services', 'Services offered'], ['stat_partners', 'Business partners'], ['stat_cities', 'Cities served']] },
  { title: 'Contact & WhatsApp', fields: [['phone', 'Phone number'], ['whatsapp', 'WhatsApp number (with country code, e.g. 919876543210)'], ['email', 'Email'], ['office_hours', 'Office hours'], ['address', 'Office address', 'textarea'], ['map_query', 'Google Maps location (address or "lat,lng")']] },
  { title: 'Social links', fields: [['facebook', 'Facebook URL'], ['instagram', 'Instagram URL'], ['linkedin', 'LinkedIn URL']] },
];

export default function Content() {
  const { content, reload } = useSite();
  const [form, setForm] = useState(content);
  const [busy, setBusy] = useState(false);
  useEffect(() => { setForm(content); }, [content]);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try { const { data } = await api.put('/admin/content', form); toast.success(data.message); reload(); } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <form onSubmit={save}>
      <PageHeader title="Website Content" subtitle="Edit text, contact details and statistics shown on the public website."
        actions={<button className="btn-primary" disabled={busy}>{busy && <Spinner />} Save changes</button>} />
      <div className="grid gap-6 xl:grid-cols-2">
        {GROUPS.map((g) => (
          <div key={g.title} className="card space-y-4 p-6">
            <h2 className="font-bold">{g.title}</h2>
            {g.fields.map(([key, label, type]) => (
              <Field key={key} label={label}>
                {type === 'textarea'
                  ? <textarea className="input min-h-24" value={form[key] || ''} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
                  : <input className="input" value={form[key] || ''} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />}
              </Field>
            ))}
          </div>
        ))}
      </div>
    </form>
  );
}
