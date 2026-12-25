import { Link } from 'react-router-dom';

export const ARTICLE_CATEGORIES = ['Business Registration', 'Taxation', 'Compliance', 'Licenses & IP', 'General'];

export const CATEGORY_TONES = {
  'Business Registration': 'bg-brand-50 text-brand-700 ring-brand-100',
  Taxation: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
  Compliance: 'bg-violet-50 text-violet-700 ring-violet-100',
  'Licenses & IP': 'bg-amber-50 text-amber-700 ring-amber-100',
};
export const categoryTone = (c) => CATEGORY_TONES[c] || 'bg-slate-100 text-slate-700 ring-slate-200';

export const articleDate = (d) =>
  d ? new Date(String(d).replace(' ', 'T')).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

export const articleImage = (a) => a?.cover_image || '/images/banner-city.jpg';

/** Inline formatting: **bold** and [text](link). Builds React elements, never raw HTML. */
function inline(text, keyBase = '') {
  const out = [];
  const re = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let m;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1]) out.push(<strong key={`${keyBase}b${i++}`} className="font-semibold text-slate-900">{m[1]}</strong>);
    else {
      const href = m[3];
      if (href.startsWith('/')) out.push(<Link key={`${keyBase}l${i++}`} to={href} className="font-semibold text-brand-600 underline-offset-2 hover:underline">{m[2]}</Link>);
      else if (/^https?:\/\//i.test(href)) out.push(<a key={`${keyBase}l${i++}`} href={href} target="_blank" rel="noopener noreferrer nofollow" className="font-semibold text-brand-600 underline-offset-2 hover:underline">{m[2]}</a>);
      else out.push(m[2]);
    }
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** Splits article text into blocks: "## Heading", "### Sub", "- list", "1. list", "> quote", paragraphs. */
export function parseArticle(text = '') {
  return String(text).replace(/\r/g, '').split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean).map((b) => {
    const lines = b.split('\n').map((l) => l.trim());
    if (b.startsWith('### ')) return { type: 'h3', text: b.slice(4) };
    if (b.startsWith('## ')) return { type: 'h2', text: b.slice(3) };
    if (lines.every((l) => /^[-*] /.test(l))) return { type: 'ul', items: lines.map((l) => l.slice(2)) };
    if (lines.every((l) => /^\d+[.)] /.test(l))) return { type: 'ol', items: lines.map((l) => l.replace(/^\d+[.)] /, '')) };
    if (lines.every((l) => l.startsWith('>'))) return { type: 'quote', text: lines.map((l) => l.replace(/^>\s?/, '')).join(' ') };
    return { type: 'p', text: lines.join(' ') };
  });
}

export const headingId = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function ArticleBody({ content }) {
  return (
    <div className="article-body">
      {parseArticle(content).map((b, i) => {
        const k = `k${i}`;
        switch (b.type) {
          case 'h2': return <h2 key={k} id={headingId(b.text)}>{inline(b.text, k)}</h2>;
          case 'h3': return <h3 key={k}>{inline(b.text, k)}</h3>;
          case 'ul': return <ul key={k}>{b.items.map((it, j) => <li key={j}>{inline(it, `${k}-${j}`)}</li>)}</ul>;
          case 'ol': return <ol key={k}>{b.items.map((it, j) => <li key={j}>{inline(it, `${k}-${j}`)}</li>)}</ol>;
          case 'quote': return <blockquote key={k}>{inline(b.text, k)}</blockquote>;
          default: return <p key={k}>{inline(b.text, k)}</p>;
        }
      })}
    </div>
  );
}

export const plainText = (t = '') => String(t).replace(/\*\*(.+?)\*\*/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
