import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Search, MessageCircleQuestion } from 'lucide-react';
import { Seo } from '../components/ui';
import PageHero from '../components/PageHero';
import { reveal } from '../components/motion';
import { getList } from '../lib/siteLists';
import { useSite, whatsappLink } from '../context/SiteContext';
import { T } from '../lib/i18n';

export default function Faq() {
  const { content } = useSite();
  // Topics in the order they first appear in Admin → Website Content → FAQ.
  const FAQ_GROUPS = useMemo(() => {
    const map = new Map();
    getList(content, 'faqs').filter((f) => f.title && f.text).forEach((f) => {
      const label = f.group || 'General';
      if (!map.has(label)) map.set(label, { id: `t${map.size}`, label, items: [] });
      map.get(label).items.push({ q: f.title, a: f.text });
    });
    return [...map.values()];
  }, [content]);
  const [tab, setTab] = useState('all');
  const [term, setTerm] = useState('');
  const [open, setOpen] = useState(null);
  const groups = useMemo(() => {
    const t = term.trim().toLowerCase();
    return FAQ_GROUPS.filter((g) => tab === 'all' || g.id === tab)
      .map((g) => ({ ...g, items: g.items.filter((f) => !t || `${f.q} ${f.a}`.toLowerCase().includes(t)) }))
      .filter((g) => g.items.length);
  }, [tab, term, FAQ_GROUPS]);
  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: FAQ_GROUPS.flatMap((g) => g.items).map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };

  return (
    <>
      <Seo title="FAQ" description="Answers to common questions on company registration, GST, income tax, payments and documents." path="/faq" jsonLd={jsonLd} />
      <PageHero eyebrow="FAQ" title="Frequently asked questions" subtitle="Quick answers on company registration, GST, income tax and how RegisterNow works." crumbs={[{ label: 'FAQ' }]} image="/images/consultation.jpg" />

      <section className="section">
        <div className="container-x max-w-4xl">
          <div className="mb-8 space-y-4">
            <label className="has-icon block">
              <Search className="field-icon" aria-hidden="true" />
              <input className="input" placeholder="Search questions…" value={term} onChange={(e) => setTerm(e.target.value)} aria-label="Search questions" />
            </label>
            <div className="tab-row !mb-0" role="tablist" aria-label="Topics">
              {[{ id: 'all', label: 'All' }, ...FAQ_GROUPS].map((g) => (
                <button key={g.id} role="tab" aria-selected={tab === g.id} onClick={() => setTab(g.id)} className={`tab-chip ${tab === g.id ? 'is-on' : ''}`}>{g.label}</button>
              ))}
            </div>
          </div>

          {groups.length ? groups.map((g) => (
            <div key={g.id} className="mb-10">
              <h2 className="mb-4 text-xl font-extrabold">{g.label}</h2>
              <div className="space-y-3">
                {g.items.map((f, i) => {
                  const key = `${g.id}-${i}`; const isOpen = open === key;
                  return (
                    // Keep the reveal wrapper's className fixed: changing it would drop the "is-visible" class.
                    <div key={key} {...reveal(Math.min(i, 4) * 60)}><div className={`card overflow-hidden transition ${isOpen ? 'border-brand-300 shadow-md' : ''}`}>
                      <button className="flex w-full items-center justify-between gap-4 p-5 text-left font-semibold text-slate-900" onClick={() => setOpen(isOpen ? null : key)} aria-expanded={isOpen}>
                        {f.q} <ChevronDown className={`h-5 w-5 shrink-0 text-brand-600 transition duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                      </button>
                      <div className={`grid transition-all duration-300 ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                        <p className="overflow-hidden px-5 text-sm leading-relaxed text-slate-600"><span className="block pb-5">{f.a}</span></p>
                      </div>
                    </div></div>
                  );
                })}
              </div>
            </div>
          )) : <p className="py-10 text-center text-slate-500">No questions match “{term}”.</p>}

          <div {...reveal(0, undefined, 'mt-6 flex flex-col items-center gap-4 rounded-3xl bg-gradient-to-br from-brand-700 to-violet-600 p-8 text-center text-white sm:flex-row sm:text-left')}>
            <MessageCircleQuestion className="h-10 w-10 shrink-0 text-accent-400" />
            <div className="flex-1"><h2 className="text-lg font-bold text-white"><T>Still have a question?</T></h2><p className="text-sm text-brand-100">Our experts reply within minutes during office hours.</p></div>
            <div className="flex flex-wrap justify-center gap-2">
              <a href={whatsappLink(content.whatsapp)} target="_blank" rel="noreferrer" className="btn-accent">WhatsApp us</a>
              <Link to="/contact" className="btn border border-white/30 text-white hover:bg-white/10">Contact</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
