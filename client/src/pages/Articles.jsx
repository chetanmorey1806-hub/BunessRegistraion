import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Newspaper, ArrowRight } from 'lucide-react';
import { api } from '../lib/api';
import { Seo, PageLoader, Empty } from '../components/ui';
import PageHero from '../components/PageHero';
import ArticleCard from '../components/ArticleCard';
import { reveal } from '../components/motion';
import { fallbackArticleList } from '../lib/articleFallback';

export default function Articles() {
  const [params, setParams] = useSearchParams();
  const cat = params.get('category') || 'All';
  const [term, setTerm] = useState(params.get('q') || '');
  const [query, setQuery] = useState(term);
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => { const t = setTimeout(() => setQuery(term.trim()), 300); return () => clearTimeout(t); }, [term]);

  useEffect(() => {
    let alive = true;
    setError(false);
    const params = { category: cat === 'All' ? undefined : cat, q: query || undefined };
    api.get('/articles', { params })
      .then((r) => alive && setData(r.data))
      // No API (e.g. static hosting): use the built-in copy of the articles.
      .catch(() => fallbackArticleList(params).then((d) => alive && setData(d)).catch(() => alive && setError(true)));
    return () => { alive = false; };
  }, [cat, query]);

  const setCat = (c) => setParams(c === 'All' ? {} : { category: c }, { replace: true });
  const list = data?.articles || [];
  const showFeatured = cat === 'All' && !query && list[0]?.is_featured;
  const [featured, rest] = showFeatured ? [list[0], list.slice(1)] : [null, list];
  const total = (data?.categories || []).reduce((s, c) => s + c.n, 0);

  return (
    <>
      <Seo title="Articles & Guides" description="Simple guides on company registration, GST, income tax, compliance and trademarks from the RegisterNow experts." path="/articles" />
      <PageHero eyebrow="Articles" title="Guides & insights for growing businesses" subtitle="Simple, practical articles on registration, taxation and compliance, written by our experts." crumbs={[{ label: 'Articles' }]} image="/images/banner-workspace.jpg" />

      <section className="section bg-soft">
        <div className="container-x">
          <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
              {[{ category: 'All', n: total }, ...(data?.categories || [])].map(({ category: c, n }) => (
                <button key={c} onClick={() => setCat(c)} className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition duration-300 ${cat === c ? 'scale-105 bg-brand-600 text-white shadow-lg shadow-brand-600/25' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:text-brand-700'}`}>
                  {c}<span className={`rounded-full px-1.5 text-[11px] ${cat === c ? 'bg-white/20' : 'bg-slate-100 text-slate-500'}`}>{n}</span>
                </button>
              ))}
            </div>
            <div className="relative w-full lg:w-72">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input className="input pl-9" placeholder="Search articles…" value={term} onChange={(e) => setTerm(e.target.value)} aria-label="Search articles" />
            </div>
          </div>

          {error ? <Empty title="Could not load articles" text="Please check your connection and try again." />
            : !data ? <PageLoader />
            : list.length ? (
              <div key={cat + query} className="space-y-8">
                {featured && <div className="animate-fade-up"><ArticleCard article={featured} featured /></div>}
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {rest.map((a, i) => <div key={a.id} className="animate-fade-up" style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}><ArticleCard article={a} /></div>)}
                </div>
              </div>
            ) : <Empty title="No articles found" text="Try a different category or search term." />}
        </div>
      </section>

      <section className="bg-soft pb-12 md:pb-24">
        <div className="container-x">
          <div {...reveal(0, 'zoom', 'relative isolate flex flex-col items-start gap-5 overflow-hidden rounded-3xl bg-navy px-6 py-10 text-white sm:px-10 md:flex-row md:items-center md:justify-between')}>
            <div className="flex items-start gap-4">
              <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-accent-400 sm:flex"><Newspaper className="h-6 w-6" /></span>
              <div>
                <h2 className="text-xl font-extrabold text-white md:text-2xl">Have a question we haven’t covered?</h2>
                <p className="mt-1 text-brand-100">Ask our experts. The first consultation is free.</p>
              </div>
            </div>
            <Link to="/contact" className="btn-accent group shrink-0">Ask an expert <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
