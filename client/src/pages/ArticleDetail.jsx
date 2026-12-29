import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CalendarDays, Clock, Eye, ArrowLeft, Share2, MessageCircle, ListChecks, PhoneCall } from 'lucide-react';
import { api } from '../lib/api';
import { useSite, whatsappLink } from '../context/SiteContext';
import { Seo, PageLoader } from '../components/ui';
import ArticleCard from '../components/ArticleCard';
import EnquiryForm from '../components/EnquiryForm';
import NotFound from './NotFound';
import { fallbackArticle } from '../lib/articleFallback';
import { ArticleBody, articleDate, articleImage, categoryTone, headingId, parseArticle, plainText } from '../lib/articles';

export default function ArticleDetail() {
  const { slug } = useParams();
  const { content } = useSite();
  const [state, setState] = useState({ loading: true });

  useEffect(() => {
    let alive = true;
    setState({ loading: true });
    api.get(`/articles/${slug}`)
      .then((r) => alive && setState({ ...r.data, loading: false }))
      .catch(async (e) => {
        // A real "not found" from our API carries a JSON message; a static host's 404 does not.
        if (e?.response?.status === 404 && e.response.data?.message) { if (alive) setState({ loading: false, missing: true }); return; }
        // No API (e.g. static hosting): use the built-in copy of the articles.
        const d = await fallbackArticle(slug).catch(() => null);
        if (alive) setState(d ? { ...d, loading: false } : { loading: false, missing: true });
      });
    return () => { alive = false; };
  }, [slug]);

  const a = state.article;
  const toc = useMemo(() => (a ? parseArticle(a.content).filter((b) => b.type === 'h2').map((b) => plainText(b.text)) : []), [a]);

  if (state.loading) return <PageLoader />;
  if (state.missing) return <NotFound />;
  if (state.error) return <div className="container-x py-24 text-center text-slate-500">Could not load this article. Please try again.</div>;

  const url = typeof window !== 'undefined' ? window.location.href : '';
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: a.title, url });
      else { await navigator.clipboard.writeText(url); toast.success('Link copied!'); }
    } catch { /* user cancelled */ }
  };

  return (
    <>
      <Seo title={a.title} description={a.excerpt} path={`/articles/${a.slug}`} />
      <section className="relative isolate overflow-hidden bg-brand-950 text-white">
        <img src={articleImage(a)} alt="" className="absolute inset-0 -z-10 h-full w-full animate-kenburns object-cover opacity-50" fetchpriority="high" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-950 via-brand-950/85 to-brand-950/40" />
        <div className="container-x stagger relative max-w-4xl py-14 md:py-24">
          <Link to="/articles" className="mb-6 inline-flex items-center gap-1.5 text-sm text-brand-200 hover:text-white"><ArrowLeft className="h-4 w-4" /> All articles</Link>
          <div><Link to={`/articles?category=${encodeURIComponent(a.category)}`} className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ring-1 ${categoryTone(a.category)}`}>{a.category}</Link></div>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight text-white md:text-5xl">{a.title}</h1>
          {a.excerpt && <p className="mt-4 max-w-3xl text-base text-brand-100 md:text-lg">{a.excerpt}</p>}
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-brand-200">
            <span className="flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-500 text-xs font-bold text-slate-900">{a.author?.[0] || 'R'}</span>{a.author}</span>
            <span className="flex items-center gap-1.5"><CalendarDays className="h-4 w-4" />{articleDate(a.published_at)}</span>
            <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" />{a.read_minutes} min read</span>
            <span className="flex items-center gap-1.5"><Eye className="h-4 w-4" />{a.views} views</span>
          </div>
        </div>
      </section>

      <section className="section bg-soft">
        <div className="container-x grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
          <article className="card animate-fade-up p-6 sm:p-10">
            <ArticleBody content={a.content} />
            <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-6">
              <span className="text-sm font-semibold text-slate-700">Share this article:</span>
              <button onClick={share} className="btn-outline btn-sm"><Share2 className="h-4 w-4" /> Share</button>
              <a href={whatsappLink('', `${a.title}\n${url}`)} target="_blank" rel="noreferrer" className="btn btn-sm bg-[#25D366] text-white hover:bg-[#1fb757]"><MessageCircle className="h-4 w-4" /> WhatsApp</a>
            </div>
          </article>

          <aside className="space-y-6 lg:sticky lg:top-28 lg:h-fit">
            {toc.length > 1 && (
              <div className="card p-5">
                <h2 className="mb-3 flex items-center gap-2 font-bold"><ListChecks className="h-5 w-5 text-brand-600" /> In this article</h2>
                <ol className="space-y-1.5 text-sm">
                  {toc.map((t, i) => (
                    <li key={t}><a href={`#${headingId(t)}`} className="flex gap-2 rounded-lg px-2 py-1 text-slate-600 hover:bg-brand-50 hover:text-brand-700"><span className="font-semibold text-brand-500">{i + 1}.</span>{t}</a></li>
                  ))}
                </ol>
              </div>
            )}
            <div className="card overflow-hidden">
              <div className="bg-navy px-5 py-4 text-white">
                <h2 className="flex items-center gap-2 font-bold text-white"><PhoneCall className="h-5 w-5 text-accent-400" /> Talk to an expert</h2>
                <p className="mt-1 text-sm text-brand-100">Get free advice on {a.category.toLowerCase()}.</p>
              </div>
              <div className="p-5"><EnquiryForm compact source="contact" /></div>
            </div>
            {content.whatsapp && (
              <a href={whatsappLink(content.whatsapp, `Hi, I read "${a.title}" and have a question.`)} target="_blank" rel="noreferrer" className="btn w-full bg-[#25D366] py-3 text-white hover:bg-[#1fb757]"><MessageCircle className="h-4 w-4" /> Ask on WhatsApp</a>
            )}
          </aside>
        </div>

        {state.related?.length > 0 && (
          <div className="container-x mt-16">
            <h2 className="mb-6 text-2xl font-extrabold">You may also like</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {state.related.map((r) => <ArticleCard key={r.id} article={r} />)}
            </div>
          </div>
        )}
      </section>
    </>
  );
}
